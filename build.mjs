import { mkdir, readFile, readdir, writeFile, copyFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const assets = ['index.html', 'materials.html', 'lesson-timeline.html', 'lesson-plans.js', 'class-plan.js', 'class.html', 'back-to-class.js', 'first-time.html', 'first-time.js', 'moments.html', 'prep.html', 'start.html', 'record.html', 'certificate.html', 'review.html', 'review.js', 'review-play.js', 'recheck.js', 'review-codes.js', 'take-home.html', 'worksheet.html', 'worksheets.js', 'specimen.html', 'cards.html', 'insect-observation.html', 'insect-observation.pdf', 'styles.css', 'lessons.js', 'slide-art.js', 'sample.js', 'hub.css', 'hub.js', 'library.js', 'app.js', 'schools.css'];
const builds = [
  { name: 'snail', course: 'c01', image: 'snail/p02' },
  { name: 'mosquito', course: 'c02', image: 'mosq/p02' },
];
// 頁面用 WebP，慢網路也開得快。PNG 給 LINE 分享預覽和以前的連結。
const covers = Array.from({ length: 8 }, (_, index) =>
  'course-' + String(index + 1).padStart(2, '0')).flatMap(name => [name + '.webp', name + '.png']);
const illustrations = ['a01', 'a02', 'a03', 'a04', 'a05', 'a06', 'a09', 'a10', 'preview-sheet', 'preview-time', 'preview-play', 'preview-card', 'preview-work', 'preview-cert'].map(id => id + '.webp');
const imageNames = [...covers, ...illustrations, ...builds.map(model => model.name + '-finished.jpg')];

// Only these files are ever published. Fail if an old or manually added file
// would otherwise ride along in the static hosting directory.
async function checkDirectory(directory, allowed) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isSymbolicLink() || !allowed.includes(entry.name))
      throw new Error('Unexpected public file: ' + join(directory, entry.name));
  }
}

await mkdir(join(output, 'images'), { recursive: true });
await rm(join(output,'sample.css'), {force:true});
await checkDirectory(output, [...assets, 'schools.html', 'images', 'insect-shelf', ...builds.map(model => model.name + '.html')]);
await checkDirectory(join(output, 'images'), imageNames);

for (const asset of assets) await copyFile(join(root, asset), join(output, asset));
await buildInsectShelf();
await buildSchoolCatalog();
await stampVersions();
for (const file of covers) {
  await copyFile(join(root, 'covers', file), join(output, 'images', file));
}
for (const file of illustrations) {
  await copyFile(join(root, 'illustrations', file), join(output, 'images', file));
}
const workshopTemplate = await readFile(join(root, 'brick-workshop.html'), 'utf8');
const workshopStyle = await readFile(join(root, 'brick-workshop.css'), 'utf8');
const [geometry, guide, renderer, controls] = await Promise.all(
  ['brick-geometry.js', 'brick-guide.js', 'brick-orbit.js', 'brick-workshop.js'].map(file => readFile(join(root, file), 'utf8'))
);
const workshopScripts = [geometry, guide, renderer, controls].join('\n');
const guidesAndModels = {window:{}};
runInNewContext(geometry + '\n' + guide, guidesAndModels);
for (const model of builds) {
  const filename = model.name + '.html';
  const kitDirectory = join(root, 'kits', model.name);
  const kit = JSON.parse(await readFile(join(kitDirectory, 'model.json'), 'utf8'));
  if (kit.id !== model.name) throw new Error('Unexpected kit id: ' + kit.id);
  const photoDirectory = join(kitDirectory, 'photos');
  const photos = {};
  const photoEntries = await readdir(photoDirectory, { withFileTypes: true });
  for (const entry of photoEntries.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    if (!entry.isFile() || !/^(?:final|p\d+|part-\d+)\.jpg$/.test(entry.name)) {
      throw new Error('Unexpected kit photograph: ' + entry.name);
    }
    const jpeg = await readFile(join(photoDirectory, entry.name));
    if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error('Invalid JPEG: ' + entry.name);
    const key = kit.dir + '/' + entry.name.slice(0, -4);
    photos[key] = 'data:image/jpeg;base64,' + jpeg.toString('base64');
  }
  const cover = photos[model.image];
  if (!cover) throw new Error('Missing cover: ' + model.image);
  await copyFile(join(photoDirectory, model.image.split('/')[1] + '.jpg'),
    join(output, 'images', model.name + '-finished.jpg'));
  const imageFields = Object.entries(photos).map(([key, data]) => JSON.stringify(key) + ': ' + JSON.stringify(data));
  const embedded = '<script id="workspace-brick-images" type="application/json">{' + imageFields.join(', ') + '}</script>';
  const pieces = guidesAndModels.window.BrickGeometry[kit.id].parts;
  const steps = guidesAndModels.window.BRICK_GUIDES[kit.id].steps;
  const ids = new Set(pieces.map(part => part.id));
  if (steps.length !== kit.steps.length || ids.size !== kit.partCount || ids.size !== pieces.length)
    throw new Error('Assembly guide and original kit counts differ: ' + kit.id);
  kit.steps.forEach((step, i) => {
    const frame = steps[i];
    const visibleIds = [...step.take, ...step.use, ...frame.focusParts, ...frame.stagedParts, ...frame.groups.flat()];
    if (!photos[step.img] || visibleIds.some(id => !ids.has(id) || !photos[kit.dir + '/part-' + String(id).padStart(2, '0')]))
      throw new Error('Missing piece or photograph in ' + kit.id + ' step ' + (i + 1));
  });
  const data = JSON.stringify(kit).replace(/</g, '\\u003c');
  // Embed pictures, geometry and controls so each saved HTML works away from the network.
  const page = workshopTemplate.replace('{{TITLE}}', kit.title).replace('{{KIT}}', kit.id)
    .replace('/* WORKSHOP_CSS */', () => workshopStyle)
    .replace('<!-- WORKSHOP_DATA -->', () => embedded + '\n<script id="brick-model" type="application/json">' + data + '</script>')
    .replace('/* WORKSHOP_JS */', () => workshopScripts);
  await writeFile(join(output, filename), page);
}
console.log('Teacher site built in ' + output);

async function buildInsectShelf() {
  const kits = ['bee', 'butterfly', 'dragonfly', 'grasshopper', 'ladybug', 'mantis', 'mosquito', 'rhino', 'scorpion', 'snail', 'spider'];
  const manuals = ['manual-1.jpg', 'manual-2.jpg'];
  const mosquitoPhotos = Array.from({ length: 11 }, (_, i) => 'p-' + String(i + 2).padStart(2, '0') + '.jpg');
  const shelf = 'insect-shelf';

  async function copyDirectory(relative, files, subdirs = []) {
    const source = join(root, shelf, relative);
    const target = join(output, shelf, relative);
    const allowed = [...files, ...subdirs];
    await mkdir(target, { recursive: true });
    await checkDirectory(source, allowed);
    await checkDirectory(target, allowed);
    for (const file of files) await copyFile(join(source, file), join(target, file));
  }

  await copyDirectory('', ['index.html'], ['craft', 'vendor']);
  await copyDirectory('vendor', ['three-r160.min.js', 'three.LICENSE.txt']);
  await copyDirectory('craft', [], kits);
  for (const kit of kits) {
    await copyDirectory(join('craft', kit), kit === 'mosquito' ? [...manuals, ...mosquitoPhotos] : manuals);
  }
}

async function buildSchoolCatalog() {
  // Read the same classroom data used by the offline teacher site and its projections.
  const browser = { window: {} };
  for (const file of ['lessons.js', 'review.js']) runInNewContext(await readFile(join(root, file), 'utf8'), browser);
  const { lessons, builds: activities } = browser.window.TEACHER_DATA;
  const cards = lessons.map(lesson => {
    const titles = lesson.bricks.map(id => {
      const activity = activities.find(item => item.id === id);
      if (!activity) throw new Error('Unknown activity in ' + lesson.id + ': ' + id);
      return escapeHtml(activity.title);
    });
    return `<li><details class="school-course">
      <summary><span class="course-number">第 ${lesson.no} 堂</span>
        <span class="course-text"><strong>${escapeHtml(lesson.title)}</strong><span>${escapeHtml(lesson.summary)}</span></span>
      </summary>
      <dl><dt>學習目標</dt><dd>${escapeHtml(lesson.goal)}</dd>
        <dt>實作構想</dt><dd>${titles.join(' 或 ')}</dd>
        <dt>回家聊聊</dt><dd>${escapeHtml(browser.window.DETECTIVE[lesson.id].parent[1])}</dd></dl>
    </details></li>`;
  });
  const template = await readFile(join(root, 'schools.template.html'), 'utf8');
  const marker = '<!-- SCHOOL_COURSES -->';
  if (!template.includes(marker)) throw new Error('School course list missing in template');
  await writeFile(join(output, 'schools.html'), template.replace(marker, () => cards.join('\n')));
}

// Append a content hash to stylesheet and script URLs so a new deploy never
// mixes a fresh page with stale cached CSS or JavaScript.
async function stampVersions() {
  const hash = createHash('sha1');
  for (const asset of assets) hash.update(await readFile(join(output, asset)));
  const version = hash.digest('hex').slice(0, 10);
  const local = assets.filter(name => /\.(css|js)$/.test(name)).map(name => name.replace('.', '\\.'));
  const pattern = new RegExp('((?:href|src)=")(' + local.join('|') + ')(")', 'g');
  for (const page of ['lesson-timeline.html', 'class.html', 'materials.html', 'schools.html', 'first-time.html', 'moments.html', 'prep.html', 'start.html', 'record.html', 'certificate.html', 'review.html', 'take-home.html', 'worksheet.html', 'specimen.html', 'cards.html']) {
    const file = join(output, page);
    await writeFile(file, (await readFile(file, 'utf8')).replace(pattern, '$1$2?v=' + version + '$3'));
  }
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}
