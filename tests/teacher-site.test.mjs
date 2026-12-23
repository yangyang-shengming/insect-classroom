import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const mount = '/insect-classroom/';
const dist = resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf'
};

// Mount like GitHub Pages so a link accidentally rooted at "/" fails the test.
function serveBuild() {
  return createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = resolve(dist, path.slice(mount.length) || 'index.html');
      if (!path.startsWith(mount) || !file.startsWith(dist + sep)) {
        res.writeHead(404).end();
        return;
      }
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
}

test('teacher home, lesson links, projection, 3D assembly and teaching timeline', { timeout: 90_000 }, async t => {
  const server = serveBuild();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const home = origin + mount;

  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    return route.abort(); // Classroom materials also need to work without external fonts or CDNs.
  });
  await page.addInitScript(() => {
    localStorage.setItem('insectshelf-tour-v1', '1');
    window.kitDraws = 0;
    for (const context of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
      if (!context) continue;
      const draw = context.prototype.drawElements;
      context.prototype.drawElements = function (...args) {
        if (this.canvas.closest('#k3v')) window.kitDraws++;
        return draw.apply(this, args);
      };
    }
  });

  await page.goto(home);
  assert.equal(await page.locator('h1').innerText(), '備課昆蟲架');
  assert.equal(await page.locator('.lesson-links a[href="review.html"]').innerText(), '給孩子玩：蟲蟲偵探');
  const choices = page.locator('#lessonChips button[data-l]');
  assert.equal(await choices.count(), 8);
  for (let number = 1; number <= 8; number++) {
    const id = String(number).padStart(2, '0');
    await page.locator('#lessonChips [data-l="' + id + '"]').click();
    const links = await page.locator('#lessonInfo .lesson-actions a').evaluateAll(items => items.map(a => a.href));
    const material = home + 'materials.html#';
    assert.deepEqual(links, [
      home + 'class.html#c' + id,
      home + 'first-time.html#c' + id,
      material + (number === 1 ? 'c01/reference' : 'c' + id),
      material + (number === 1 ? 'c01/knowledge' : 'knowledge/c' + id) + '/project/1',
      home + 'review.html#c' + id,
      home + 'worksheet.html#c' + id,
      home + 'take-home.html#c' + id
    ]);
  }
  await page.getByRole('link', { name: '投影知識簡報' }).click();
  await page.locator('.project').waitFor();
  assert.match(await page.locator('.project').innerText(), /隱身高手/);

  await page.goto(home + 'insect-shelf/index.html#workshop');
  await page.waitForURL(home + 'index.html#workshop');
  assert.equal(await page.locator('.kit').count(), 11, '只列出有組裝步驟的手作');
  // 每個手作標的堂次，要和那一堂教案的手作一致。
  const crafts = await page.locator('.kit').evaluateAll(kits => kits.map(kit => [kit.querySelector('.lbl').textContent, kit.querySelector('.stat').textContent]));
  const { readFileSync } = await import('node:fs');
  const plans = {};
  new Function('window', readFileSync(new URL('../lessons.js', import.meta.url), 'utf8'))(plans);
  for (const [craft, tag] of crafts) {
    const used = plans.TEACHER_DATA.lessons.filter(lesson => lesson.flow.includes('動手做：' + craft)).map(lesson => '第 ' + lesson.no + ' 堂');
    assert.deepEqual([tag], used.length ? used : ['加做'], craft);
  }
  assert.doesNotMatch(await page.content(), /新撰草稿|教學待補|請審閱|待確認|Claude|Drive/);
  await page.locator('[data-kit="mosquito"]').click();
  assert.match(await page.locator('#kSheet .khead').innerText(), /22 個零件/);
  await page.locator('#kStart').click();
  await page.waitForFunction(() => window.kitDraws > 0);
  await page.locator('#kNext').click();
  assert.ok(await page.locator('#kCap .kpart').count() > 0);

  await t.test('all 24 class profiles finish the project before knowledge and observation', async () => {
    await page.goto(home);
    await page.getByRole('navigation', { name: '備課教材' })
      .getByRole('link', { name: '帶課時間表', exact: true }).click();
    const groups = page.locator('.choices fieldset');
    const optionCounts = await groups.evaluateAll(items =>
      items.map(group => group.querySelectorAll('input[type="radio"]').length)
    );
    assert.deepEqual(optionCounts, [2, 4, 3]);
    const phases = ['opening', 'build', 'knowledge', 'observe', 'closing'];

    for (const duration of [60, 90]) {
      await groups.nth(0).getByText(duration + ' 分鐘', { exact: true }).click();
      for (const grade of ['低年級', '中年級', '高年級', '混齡']) {
        await groups.nth(1).getByText(grade, { exact: true }).click();
        for (const size of ['未滿 5 人', '5–14 人', '15 人以上']) {
          await groups.nth(2).getByText(size, { exact: true }).click();
          const profile = [duration + ' 分鐘', grade, size];
          const title = await page.locator('#plan-title').innerText();
          assert.ok(profile.every(option => title.includes(option)), title);
          const rows = await page.locator('.row').evaluateAll(items => items.map(row => ({
            phase: row.dataset.phase,
            range: row.querySelector('.time').textContent.match(/\d+/g).map(Number),
            minutes: Number.parseInt(row.querySelector('.minutes').textContent, 10)
          })));
          assert.deepEqual(rows.map(row => row.phase), phases, title);
          assert.ok(rows[0].minutes >= 5 && rows[0].minutes <= 10, title);
          let elapsed = 0;
          for (const row of rows) {
            assert.ok(row.minutes > 0, title);
            assert.deepEqual(row.range, [elapsed, elapsed + row.minutes], title);
            elapsed += row.minutes;
          }
          assert.equal(elapsed, duration, title);
        }
      }
    }
  });
  await t.test('the school page shows what each class includes and every preview opens', async () => {
    await page.goto(home + 'schools.html');
    const kit = page.locator('.school-kit li');
    assert.equal(await kit.count(), 6);
    assert.equal(await page.locator('.school-course dt', { hasText: '回家聊聊' }).count(), 8);
    for (const picture of await kit.locator('img').all()) {
      await picture.scrollIntoViewIfNeeded();
      await page.waitForFunction(image => image.complete && image.naturalWidth === 720, await picture.elementHandle());
    }
    for (const link of await kit.locator('a').evaluateAll(items => items.map(item => item.href))) {
      const response = await page.goto(link);
      assert.ok(!response || response.ok(), link);
      assert.match(await page.locator('main').innerText(), /\S/, link);
    }
  });
  await t.test('the school page tells the length, the grades and the real order of one class', async () => {
    await page.goto(home + 'schools.html');
    assert.match(await page.locator('.school-facts').innerText(), /國小一到六年級[\s\S]*60 或 90 分鐘/);
    const minutes = (await page.locator('.school-hour b').allInnerTexts()).map(text => parseInt(text));
    await page.goto(home + 'class.html');
    const plan = await page.evaluate(() => [60, 90].map(duration => window.CLASS_PLAN.minutesFor({ level: 'middle', group: 'medium', duration })));
    assert.deepEqual(minutes, plan[0]);
    assert.ok(plan[1][1] > plan[0][1] && plan[1][3] > plan[0][3], '90 分鐘的動手和觀察都拉長');
    await page.goto(home + 'schools.html');
    assert.deepEqual(await page.locator('.sample-steps h3').allInnerTexts(), ['拼出蝸牛的模樣', '追一片落葉的去向', '看鼠婦怎麼走']);
    assert.match(await page.locator('.school-record caption').innerText(), /示範/);
    const cans = await page.locator('.school-record thead th').allInnerTexts();
    await page.goto(home + 'record.html');
    assert.deepEqual(await page.evaluate(() => Object.values(window.LESSON_PLANS).slice(0, 3).map(plan => plan.can)), cans);
  });
  await t.test('the school page prints all eight lessons on two pages', async () => {
    await page.goto(home + 'schools.html');
    await page.evaluate(() => { document.querySelector('.school-course').open = true; dispatchEvent(new Event('beforeprint')); });
    assert.equal(await page.locator('.school-course[open]').count(), 8);
    await page.evaluate(() => dispatchEvent(new Event('afterprint')));
    assert.equal(await page.locator('.school-course[open]').count(), 1);
    const pdf = await page.pdf({ preferCSSPageSize: true });
    assert.ok((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length === 2);
  });
  await t.test('every knowledge slide is illustrated and fits a classroom screen', async () => {
    await page.setViewportSize({ width: 1024, height: 576 });
    for (let number = 1; number <= 8; number++) {
      const id = 'c0' + number, first = number === 1 ? 1 : 2, total = number === 1 ? 5 : 6;
      for (let slide = first; slide <= 5; slide++) {
        await page.goto(home + 'materials.html#' + (number === 1 ? 'c01/knowledge' : 'knowledge/' + id) + '/project/' + slide);
        await page.locator('.slide-count', { hasText: slide + ' / ' + total }).waitFor();
        const shown = await page.evaluate(({ key, index }) => {
          const art = window.SLIDE_ART[key][index], svg = document.querySelector('.slide-art svg');
          return { titled: document.querySelector('.slide-page h1').textContent === art.title, labelled: svg?.getAttribute('aria-label') === art.alt,
            clean: !/undefined|NaN/.test(svg?.innerHTML ?? 'undefined'), act: document.querySelector('.slide-act')?.textContent.includes(art.act),
            fits: document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth };
        }, { key: id, index: slide - first });
        assert.deepEqual(shown, { titled: true, labelled: true, clean: true, act: true, fits: true }, id + ' slide ' + slide);
        await page.setViewportSize({ width: 360, height: 740 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360, id + ' slide ' + slide + ' on a phone');
        await page.setViewportSize({ width: 1024, height: 576 });
      }
    }
    await page.setViewportSize({ width: 1280, height: 720 });
  });
  await t.test('all eight timelines carry their own lesson and open the right materials', async () => {
    const levels = ['low', 'middle', 'high', 'mixed'];
    for (let number = 1; number <= 8; number++) {
      const id = 'c0' + number;
      await page.goto(home + 'lesson-timeline.html#' + id);
      await page.locator('#lesson-name', { hasText: '第 ' + number + ' 堂' }).waitFor();
      const plan = await page.evaluate(key => window.LESSON_PLANS[key], id);
      for (const level of levels) {
        await page.locator('[name="grade"][value="' + level + '"]').check({ force: true });
        const text = await page.locator('.rows').innerText();
        assert.ok(text.includes(plan.know) && text.includes(plan[level]) && text.includes(plan.look), id + ' ' + level);
        assert.doesNotMatch(text, /undefined/);
      }
      assert.equal(await page.locator('[data-phase="observe"] .activity-link', { hasText: '印學習單' }).getAttribute('href'), './worksheet.html#' + id);
      const slides = await page.locator('[data-phase="knowledge"] .activity-link').getAttribute('href');
      await page.goto(home + slides);
      await page.locator('.project-stage').waitFor();
    }
  });
  await t.test('every lesson has a complete first-time sheet that fits one printed page', async () => {
    const pdfPages = async () => ((await page.pdf({ format: 'A4', preferCSSPageSize: true })).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    for (let number = 1; number <= 8; number++) {
      await page.goto(home + 'first-time.html#c0' + number);
      await page.locator('#tabs [aria-current]', { hasText: String(number) }).waitFor();
      assert.equal(await page.locator('.ft-know li').count(), 3);
      assert.equal(await page.locator('.ft-ask dt').count(), 3);
      assert.match(await page.locator('.ft-ask').innerText(), /可以摸嗎.*隔著盒子看/);
      assert.doesNotMatch(await page.locator('#sheet').innerText(), /undefined/);
      assert.equal(await pdfPages(), 1, 'lesson ' + number);
    }
    // 「先考考自己」蓋住三題和容易講錯的那句，一題一題打開；印出來答案一定都在。
    const seen = page.locator('.hide:visible');
    await page.getByRole('button', { name: '先考考自己' }).click();
    assert.equal(await seen.count(), 0);
    await page.locator('.ft-peek:visible').first().click();
    assert.equal(await seen.count(), 1);
    await page.emulateMedia({ media: 'print' });
    assert.equal(await seen.count(), 4);
    await page.emulateMedia({ media: null });
    await page.getByRole('button', { name: '顯示全部答案' }).click();
    assert.equal(await seen.count(), 4);
    await page.goto(home + 'materials.html#c03');
    await page.locator('a[href="first-time.html#c03"]').click();
    assert.match(await page.locator('h1').innerText(), /社會性昆蟲/);
  });
  await t.test('timeline and lesson page open the craft of that lesson', async () => {
    for (const number of [1, 2, 3, 4, 5, 7, 8]) {
      const id = 'c0' + number;
      await page.goto(home + 'lesson-timeline.html#' + id);
      const link = page.locator('[data-phase="build"] .activity-link'), name = (await link.innerText()).replace(/^開|的組裝圖解$/g, '');
      assert.equal(await link.getAttribute('href'), './index.html#workshop/' + id);
      await page.goto(home + 'index.html#workshop/' + id);
      await page.locator('#kitModal.open #kName', { hasText: name }).waitFor({ timeout: 5000 });
      assert.equal(await page.locator('.chant').innerText(), await page.evaluate(async key => { const code = await (await fetch('lessons.js')).text(), box = {}; new Function('window', code)(box); return box.TEACHER_DATA.builds.find(kit => kit.lesson === key).chant; }, id), '時間表和工坊的口訣要一樣');
      if (number > 2) {
        await page.goto(home + 'materials.html#' + id);
        assert.ok(await page.locator('a[href="./index.html#workshop/' + id + '"]').count() > 0, id);
      }
    }
  });
  await t.test('picture cards print on two sides, with each answer behind its own picture', async () => {
    await page.goto(home + 'cards.html');
    const names = id => page.locator(id + ' h3').allInnerTexts();
    const fronts = await names('#fronts'), backs = await names('#backs');
    assert.equal(fronts.length, 8);
    for (let row = 0; row < 8; row += 2) assert.deepEqual(backs.slice(row, row + 2).reverse(), fronts.slice(row, row + 2));
    assert.equal(await page.locator('#fronts img').evaluateAll(images => images.filter(image => image.naturalWidth > 0).length), 8);
    assert.ok(await page.locator('.ac-card').evaluateAll(cards => cards.every(card => card.scrollHeight <= card.clientHeight + 1)));
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
    assert.equal(pdf.match(/\/Type\s*\/Page[^s]/g).length, 2);
  });
  await t.test('lesson page follows the class order and shares the cheat sheet bring list', async () => {
    for (let number = 1; number <= 8; number++) {
      const id = 'c0' + number;
      await page.goto(home + 'first-time.html#' + id);
      const bring = await page.locator('.ft-bring li').allInnerTexts();
      await page.goto(home + 'materials.html#' + id + (number === 1 ? '/reference' : ''));
      await page.locator('#s-pack').waitFor();
      assert.deepEqual(await page.locator('.lesson-section').evaluateAll(all => all.map(one => one.id)), ['s-pack', 's-make', 's-know', 's-live', 's-qa', 's-clean']);
      const shown = await page.locator('#s-pack .prep-grid').first().locator('li').allInnerTexts();
      const flat = text => text.replace(/\s/g, '');
      assert.deepEqual(shown.map(flat), bring.map(flat));
      assert.equal(await page.locator('#s-pack .prep-grid').nth(1).locator('a').count(), 3);
    }
  });
  await t.test('every projected page number in the teaching notes exists', async () => {
    const { readFileSync } = await import('node:fs');
    const box = {};
    for (const file of ['lessons.js', 'first-time.js', 'lesson-plans.js']) new Function('window', readFileSync(file, 'utf8'))(box);
    let found = 0;
    for (const lesson of box.TEACHER_DATA.lessons) {
      const notes = JSON.stringify([lesson, box.FIRST_TIME[lesson.id], box.LESSON_PLANS[lesson.id]]);
      for (const [, page] of notes.matchAll(/第 (\d+) 頁/g)) { found++; assert.ok(Number(page) >= 1 && Number(page) <= (lesson.no === 1 ? 5 : 6), lesson.id + ' 第 ' + page + ' 頁'); }
    }
    assert.ok(found > 20);
  });
  await t.test('lesson 6 has a five-step craft that goes home the same day', async () => {
    for (const from of ['materials.html#c06', 'first-time.html#c06', 'lesson-timeline.html#c06']) {
      await page.goto(home + from);
      await page.locator('a[href*="specimen.html"]').first().waitFor();
    }
    await page.goto(home + 'specimen.html');
    assert.equal(await page.locator('#steps li').count(), 5);
    assert.match(await page.locator('#steps li').first().innerText(), /先寫標籤/);
    const minutes = (await page.locator('#steps small').allInnerTexts()).reduce((sum, words) => sum + Number(words.match(/\d+/)[0]), 0);
    assert.equal(minutes, 30, 'the steps fill the 30-minute craft slot');
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
    assert.equal(pdf.match(/\/Type\s*\/Page[^s]/g).length, 1);
  });
  await t.test('the sheet says what to bring, keeps the timeline\'s order and offers a working fallback', async () => {
    const slides = {};
    for (let number = 1; number <= 8; number++) {
      await page.goto(home + 'lesson-timeline.html#c0' + number);
      await page.locator('input[name="length"][value="60"]').check({ force: true });
      await page.locator('input[name="grade"][value="middle"]').check({ force: true });
      await page.locator('input[name="size"][value="medium"]').check({ force: true });
      const timeline = (await page.locator('.rows .time').allInnerTexts()).map(text => text.trim());
      await page.goto(home + 'first-time.html#c0' + number);
      assert.deepEqual((await page.locator('.ft-order li > span').allInnerTexts()).map(text => text.trim()), timeline, 'lesson ' + number);
      assert.equal(await page.locator('.ft-bring li').count(), 3);
      assert.ok(await page.locator('.ft-bring .ft-without').count() >= 2, 'lesson ' + number);
      for (const link of await page.locator('.ft-bring a').all()) slides[await link.getAttribute('href')] = number;
      const flow = await page.evaluate(n => TEACHER_DATA.lessons[n - 1].flow, number);
      assert.match(flow[2], /^動手做/, 'the lesson page starts with the model too');
    }
    for (const [link, number] of Object.entries(slides)) {
      await page.goto(home + link);
      await page.reload();
      if (link.includes('/project/')) {
        const wanted = link.match(/project\/(\d+)/)[1];
        await page.locator('.slide-count', { hasText: wanted + (number === 1 ? ' / 5' : ' / 6') }).waitFor();
        assert.equal(await page.locator('.slide-figure').count(), 1, 'lesson ' + number + ' ' + link);
      } else if (link.startsWith('review')) {
        assert.match(await page.locator('h2').first().innerText(), number === 2 ? /仔細聽/ : /找到牠/);
        if (number === 2) assert.equal(link, 'review.html#cricket');
      }
      else await page.locator('h1').first().waitFor();
    }
  });
  await t.test('eight take-home cards fit one A4 page and carry the lesson\'s review link', async () => {
    for (let number = 1; number <= 8; number++) {
      const id = 'c0' + number;
      await page.goto(home + 'take-home.html#' + id);
      await page.locator('#tabs [aria-current]', { hasText: String(number) }).waitFor();
      const card = await page.evaluate(key => {
        const box = document.querySelector('.th-card').getBoundingClientRect();
        const text = document.querySelector('.th-card dd:last-child').getBoundingClientRect();
        const note = document.querySelector('.th-note').getBoundingClientRect(), answer = document.querySelector('.th-ans').getBoundingClientRect();
        return { cards: document.querySelectorAll('.th-card').length, clear: text.bottom <= answer.top && answer.bottom <= note.top && note.bottom <= box.bottom, url: window.REVIEW_CODES[key].url };
      }, id);
      assert.deepEqual(card, { cards: 8, clear: true, url: 'https://yangyang-shengming.github.io/insect-classroom/review.html#' + id });
      const pdf = await page.pdf({ preferCSSPageSize: true });
      assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length, 1, id);
    }
  });
  await t.test('eight worksheets print on one A4 page, and only the key shows answers', async () => {
    for (let number = 1; number <= 8; number++) {
      const id = 'c0' + number;
      await page.goto(home + 'worksheet.html#' + id);
      await page.locator('#tabs [aria-current]', { hasText: String(number) }).waitFor();
      const answers = () => page.evaluate(() => document.querySelectorAll('#sheet .key, #sheet .ring, #sheet .links path').length + [...document.querySelectorAll('.pics i')].filter(x => x.textContent).length);
      await page.check('[value=child]');
      assert.equal(await answers(), 0, id);
      for (const version of ['child', 'key']) {
        await page.check(`[value=${version}]`);
        assert.equal(await page.locator('#sheet img').evaluateAll(all => all.filter(x => x.complete && !x.naturalWidth).length), 0, id);
        assert.ok(await page.locator('#sheet').evaluate(x => x.scrollHeight <= x.clientHeight + 1), id + ' ' + version);
        const pdf = await page.pdf({ preferCSSPageSize: true });
        assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length, 1, id + ' ' + version);
      }
      assert.ok(await answers() > 0, id);
      const wrong = await page.evaluate(key => window.WORKSHEETS[key].tasks.filter(t => {
        const list = t.show || t.right; return list && [...list].sort().join() !== [...list.keys()].join() || t.show && t.show.every((x, i) => x === i);
      }).length, id);
      assert.equal(wrong, 0, id);
    }
  });
  await t.test('observation guide and its printable PDF are available with the classroom materials', async () => {
    for (const entry of [home, home + 'materials.html#animals', home + 'materials.html#c01/animals']) {
      await page.goto(entry);
      await page.locator('a[href$="insect-observation.html"]').click();
      assert.equal(page.url(), home + 'insect-observation.html');
    }
    const href = await page.locator('a[href$="insect-observation.pdf"]').first().getAttribute('href');
    const pdf = await page.request.get(new URL(href, page.url()).href);
    assert.equal(pdf.status(), 200);
    assert.equal((await pdf.body()).subarray(0, 5).toString(), '%PDF-');
  });
  assert.deepEqual(errors, []);
});

test('每堂都有能直接傳給家長的訊息，改過再複製也帶得走，不會印在小抄上', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, channel: process.env.CHROME_PATH ? undefined : 'chrome', headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async words => { window.copied = words; } } }));
  for (let no = 1; no <= 8; no++) {
    await page.goto('about:blank'); await page.goto(new URL('../dist/first-time.html', import.meta.url).href + '#c0' + no);
    const words = await page.locator('#message').inputValue();
    assert.match(words, new RegExp('第 ' + no + ' 堂「' + await page.locator('h1').innerText() + '」'));
    assert.match(words, new RegExp('review\\.html#c0' + no + '$'));
    assert.match(words, /今天學的是[\s\S]+回家可以問：「[^」]+」\n參考答案：/);
    assert.doesNotMatch(words, /undefined|。。|這堂的重點是|的材料/);
    assert.ok(words.length < 420, no + '：' + words.length);
  }
  const words = '今天大家都找到螳螂了！\n' + await page.locator('#message').inputValue();
  await page.locator('#message').fill(words);
  await page.locator('#copy').click();
  await page.locator('.ft-copy span').filter({ hasText: '複製好了' }).waitFor();
  assert.equal(await page.evaluate(() => window.copied), words);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('#tell').isVisible(), false);
});

test('臨場怎麼說：十種狀況各有一句短話和一件事，連結都在，備課頁找得到', async () => {
  const read = name => readFile(resolve(dist, name), 'utf8');
  const page = await read('moments.html');
  const rows = page.match(/<article class="mo-row"[\s\S]*?<\/article>/g);
  assert.equal(rows.length, 10);
  rows.forEach((row, i) => {
    assert.ok(row.includes(`id="m${i + 1}"`) && page.includes(`href="#m${i + 1}"`));
    const said = row.match(/<b>先說<\/b>「(.+?)」<\/p>/)[1];
    assert.ok(said.length <= 32, said + ' 太長，現場說不出口');
    assert.match(row, /<b>再做<\/b>.{10,}/);
  });
  assert.match(page, /馬上打 119/);
  for (const [, link] of page.matchAll(/href="(?!https?:|#|styles)(?:\.\/)?([^"#?]+)/g)) await read(link);
  for (const name of ['index.html', 'first-time.html', 'app.js']) assert.match(await read(name), /moments\.html/);
});

test('一鍵上課：八堂都能從開場走到下課，分鐘數和時間表一致，關掉再開還在原來那一段', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const context = await browser.newContext({viewport: {width: 390, height: 844}}), page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install({time: new Date('2026-01-05T10:00:00')});
  const url = new URL('../dist/class.html', import.meta.url).href;
  await page.goto(url + '#c01');
  const sums = await page.evaluate(() => { const {grades, classSizes, minutesFor} = window.CLASS_PLAN; return [60, 90].flatMap(duration => Object.keys(grades).flatMap(level => Object.keys(classSizes).map(group => [duration, minutesFor({level, group, duration}).reduce((a, b) => a + b), Math.min(...minutesFor({level, group, duration}))]))); });
  assert.equal(sums.length, 24);
  for (const [duration, sum, least] of sums) { assert.equal(sum, duration); assert.ok(least >= 3); }
  for (let no = 1; no < 9; no++) {
    await page.goto('about:blank'); await page.goto(url + '#c0' + no);
    await page.click('#begin');
    for (let step = 0; step < 5; step++) {
      const text = await page.locator('#view').innerText();
      assert.doesNotMatch(text, /undefined|null|NaN/, `第 ${no} 堂第 ${step + 1} 段`);
      assert.ok((await page.locator('.cl-say p').first().innerText()).length > 5);
      assert.ok(await page.locator('.cl-do li').count() >= 1);
      if (step > 0 && step < 4) {
        const lowest = await page.locator('.cl-open a').evaluateAll(links => Math.max(...links.map(link => link.getBoundingClientRect().bottom)));
        assert.ok(lowest > 0 && lowest < 844 - 77, `第 ${no} 堂第 ${step + 1} 段要打開的頁面，手機第一個畫面就要看得到`);
      }
      await page.click('#next');
    }
    assert.match(await page.locator('#message').inputValue(), new RegExp('第 ' + no + ' 堂'));
  }
  // 上到一半關掉再打開：段落和時間都還在。慢了三分鐘以上，才說這段可以省什麼。
  await page.goto('about:blank'); await page.goto(url + '#c03');
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto('about:blank'); await page.goto(url + '#c03');
  await page.click('#begin'); await page.clock.runFor(9 * 6e4);
  assert.match(await page.locator('.cl-tip').innerText(), /時間到了/);
  await page.click('#next'); await page.clock.runFor(26 * 6e4);
  assert.match(await page.locator('.cl-tip').innerText(), /剩五分鐘/);
  await page.click('#next'); await page.clock.runFor(1000);
  assert.equal(await page.locator('.cl-tip').innerText(), '');
  await page.click('#back'); await page.clock.runFor(10 * 6e4); await page.click('[data-step="3"]');
  await page.clock.runFor(1000);
  assert.equal(await page.locator('.cl-tip').innerText(), '', '45 分鐘準時進到看昆蟲');
  await page.click('#pause'); const held = await page.locator('.cl-clock b').innerText();
  await page.clock.runFor(5 * 6e4);
  assert.equal(await page.locator('.cl-clock b').innerText(), held);
  await page.click('#pause'); await page.clock.runFor(14 * 6e4); await page.click('#next'); await page.clock.runFor(1000);
  assert.match(await page.locator('.cl-tip').innerText(), /慢了 4 分鐘/);
  await page.goto('about:blank'); await page.goto(url + '#c03');
  assert.equal(await page.locator('h1').innerText(), '洗手收尾');
  assert.deepEqual(errors, []);
  await context.close();
});

test('帶課時間表不管選哪種班級，都印成一張 A4', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  for (const no of [1, 6]) {
    await page.goto('about:blank'); await page.goto(new URL('../dist/lesson-timeline.html', import.meta.url).href + '#c0' + no);
    await page.locator('[name="length"][value="90"]').check({force: true});
    for (const grade of ['low', 'middle', 'high', 'mixed']) {
      await page.locator(`[name="grade"][value="${grade}"]`).check({force: true});
      await page.locator('[name="size"][value="large"]').check({force: true});
      const pages = (await page.pdf({preferCSSPageSize: true})).toString('latin1').match(/\/Type\s*\/Page[^s]/g).length;
      assert.equal(pages, 1, `第 ${no} 堂 ${grade}`);
    }
  }
});

test('積木步驟投影時字夠大、不用捲動；完成後先問問題，答案點了才出現', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport: {width: 1280, height: 720}});
  await page.goto(new URL('../dist/mosquito.html', import.meta.url).href);
  await page.getByRole('button', {name: '開始組裝'}).click();
  for (let step = 1; step <= 8; step++) {
    const [size, over] = await page.evaluate(() => [parseFloat(getComputedStyle(document.querySelector('.instruction .lead')).fontSize),
      document.documentElement.scrollHeight - innerHeight]);
    assert.ok(size >= 20, `第 ${step} 步的字只有 ${size}px`);
    assert.ok(over <= 0, `第 ${step} 步要往下捲 ${over}px`);
    await page.getByRole('button', {name: /下一步|完成作品/}).last().click();
  }
  const answer = page.locator('.compare details p');
  assert.equal(await answer.isVisible(), false);
  await page.locator('.compare summary').click();
  assert.match(await answer.innerText(), /平衡棒/);
});

test('每個 3D 積木做完都有一題和真的動物比一比，問題裡不先說答案', async () => {
  const {readFile} = await import('node:fs/promises');
  const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const ends = [...page.matchAll(/fin:'([^']+)',\n  vs:\['([^']+)','([^']+)'\]/g)];
  assert.equal(ends.length, 11);
  for (const [, , ask, answer] of ends) {
    assert.match(ask, /？$/);
    assert.ok(answer.length > 5 && !ask.includes(answer), ask);
  }
  assert.match(page, /積木蜜蜂有 2 片翅膀。真的蜜蜂有幾片？','4 片。/);
  assert.match(page, /真的蠍子有幾隻？牠是昆蟲嗎？','8 隻腳/);
});

test('一鍵上課：每段打開對的頁面、按一下回得來，第二班可以重上同一堂', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const context = await browser.newContext({viewport: {width: 1280, height: 720}});
  const page = await context.newPage();
  await page.goto(new URL('../dist/class.html', import.meta.url).href + '#c02');
  assert.match(await page.locator('.cl-two').innerText(), /先印好[\s\S]*學習單[\s\S]*動物圖卡/);
  await page.locator('#begin').click();
  const visit = async name => {
    const [opened] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', {name}).first().click()]);
    await opened.waitForLoadState('load');
    return opened;
  };
  const sound = await visit('播放蟋蟀的聲音');
  assert.match(sound.url(), /review\.html#cricket$/);
  await Promise.all([sound.waitForEvent('close'), sound.locator('#back-to-class').click()]);
  await page.locator('#next').click();
  await page.locator('#next').click();
  assert.equal(await page.locator('.cl-say details p').isVisible(), false);
  const slide = await visit('投影第 3 頁');
  assert.match(slide.url(), /knowledge\/c02\/project\/3$/);
  await Promise.all([slide.waitForEvent('close'), slide.locator('.project-top [data-exit]').click()]);
  assert.equal(await page.locator('h1').innerText(), '投影講解');
  await page.locator('#end').click();
  await page.locator('#note').fill('聲音 <b>先</b>試播');
  await page.locator('#fresh').click();
  assert.equal(await page.locator('#begin').count(), 1);
  // 給下次的自己：原樣顯示，只出現在同一堂。
  assert.match(await page.locator('.cl-last').innerText(), /聲音 <b>先<\/b>試播/);
  await page.locator('.cl-tabs a').nth(2).click();
  await page.locator('h1', {hasText: '第 3 堂'}).waitFor();
  assert.equal(await page.locator('.cl-last').count(), 0);
});

test('第 2 到第 8 堂，開場都先回想上一堂，老師看得到答案', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL('../dist/class.html', import.meta.url).href);
  const openings = await page.evaluate(() => window.TEACHER_DATA.lessons.map(lesson => window.CLASS_PLAN.stepsFor('opening', {level: 'low', group: 'medium', duration: 60, lesson}).join('')));
  assert.doesNotMatch(openings[0], /回想上一堂/);
  for (const text of openings.slice(1)) assert.match(text, /回想上一堂：「[^」]+[？。]」答案：[^。]+。/);
  const labels = await page.evaluate(() => Object.keys(window.CLASS_PLAN.grades).map(level => window.CLASS_PLAN.stepsFor('build', {level, group: 'medium', duration: 60, lesson: window.TEACHER_DATA.lessons[5]})[0]));
  for (const text of labels) assert.match(text, /第一步先寫標籤/, '下一段就要交換標籤');
});

test('開課準備：依人數算材料和紙張，印成一張 A4', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL('../dist/prep.html', import.meta.url).href);
  assert.equal(await page.locator('#kit tr').count(), 8);
  assert.equal(await page.locator('#kit td:nth-child(2) b').count(), 9, '八件作品，加第 6 堂的空白標籤紙');
  await page.locator('#kids').fill('9');
  assert.match(await page.locator('#kit').innerText(), /蝸牛積木 9 份/);
  assert.match(await page.locator('#paper').innerText(), /學習單[^\n]*\s+72 張[\s\S]*聯絡簿小卡[^\n]*\s+16 張/);
  await page.locator('#kids').fill('60');
  const pdf = (await page.pdf({preferCSSPageSize: true})).toString('latin1');
  assert.equal((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, 1);
  await page.locator('#kids').fill('');
  assert.doesNotMatch(await page.locator('#main').innerText(), /NaN|undefined/);
});

test('先看圖的那一頁不洩漏答案，按看答案才出現', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL('../dist/materials.html#knowledge/c04/project/3/look', import.meta.url).href);
  await page.locator('.project.look').waitFor();
  assert.doesNotMatch(await page.locator('.project').innerText(), /大顎|不會夾|嘴巴/);
  assert.equal(await page.locator('.slide-art text').first().evaluate(node => getComputedStyle(node).visibility), 'hidden');
  await page.getByRole('button', {name: '看答案'}).click();
  await page.locator('.project:not(.look)').waitFor();
  assert.match(await page.locator('.project').innerText(), /大顎，會夾，是嘴巴的一部分/);
  assert.match(page.url(), /project\/3$/);
});

test('動手做卡住時，看到的是積木的辦法', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  for (const lesson of ['c01', 'c03', 'c04', 'c07']) {
    await page.goto('about:blank');
    await page.goto(new URL('../dist/class.html#' + lesson, import.meta.url).href);
    await page.locator('#begin').click();
    await page.locator('#next').click();
    await page.locator('.cl-help summary').click();
    assert.match(await page.locator('.cl-help').innerText(), /裝不上去：回到圖解的上一步/, lesson);
  }
});

test('分齡追問都附參考答案，低年級帶動作不必對答案', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL('../dist/class.html#c08', import.meta.url).href);
  const plans = await page.evaluate(() => window.LESSON_PLANS);
  for (const [id, {answers}] of Object.entries(plans)) {
    assert.ok(answers.high && answers.mixed, id);
    assert.ok(id === 'c06' || answers.middle, id);
    assert.equal(answers.low, undefined, id);
  }
  await page.locator('[name=level][value=high]').check({force: true});
  await page.locator('#begin').click();
  await page.locator('#next').click();
  await page.locator('#next').click();
  await page.locator('.cl-key summary').click();
  assert.match(await page.locator('.cl-key').innerText(), /不一定，有的只是在學有毒的樣子/);
});

test('從零開始：六步加起來一小時，八句話跟小抄同步，印成一張 A4', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL('../dist/start.html', import.meta.url).href);
  const minutes = await page.locator('.st-steps small').allInnerTexts();
  assert.equal(minutes.length, 6);
  assert.equal(minutes.reduce((sum, text) => sum + parseInt(text, 10), 0), 60);
  await page.locator('#lines button').first().click();
  assert.equal(await page.locator('#lines li span').first().innerText(), await page.evaluate(() => window.FIRST_TIME.c01.line));
  const pdf = (await page.pdf({preferCSSPageSize: true})).toString('latin1');
  assert.equal((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, 1);
});

test('全班學習紀錄：八堂各看一件事，二十人一張，下課畫面用同一句', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL('../dist/record.html', import.meta.url).href);
  const cans = await page.evaluate(() => Object.values(window.LESSON_PLANS).map(plan => plan.can));
  assert.equal(cans.filter(Boolean).length, 8);
  for (const [kids, sheets] of [['12', 1], ['20', 1], ['21', 2]]) {
    await page.fill('#kids', kids);
    const pdf = (await page.pdf({preferCSSPageSize: true})).toString('latin1');
    assert.equal((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, sheets, kids + ' 人');
  }
  assert.deepEqual(await page.evaluate(() => [localStorage.length, document.querySelectorAll('#sheets input').length]), [0, 0]);
});

test('寫給一位家長：先說做得到的，再說提醒後做得到的，沒點就沒有內容', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL('../dist/record.html', import.meta.url).href);
  await page.locator('[name=p5][value=help]').check({force: true});
  await page.locator('[name=p1][value=yes]').check({force: true});
  const text = await page.inputValue('#message');
  assert.ok(text.indexOf('說出落葉變成養分的三步') < text.indexOf('數腳，說出蜘蛛為什麼不是昆蟲'));
  assert.ok(text.includes(await page.evaluate(() => window.DETECTIVE.c05.home + '\n參考答案：' + window.DETECTIVE.c05.homeAnswer.join(''))));
  await page.locator('[name=p5][value=""]').check({force: true});
  assert.ok(!(await page.inputValue('#message')).includes('提醒一下'));
  await page.locator('[name=p1][value=""]').check({force: true});
  assert.equal(await page.inputValue('#message'), '');
});

test('蟲蟲偵探：排順序的每一步、分組的每張卡，點錯都有自己的線索', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL('../dist/review.html', import.meta.url).href);
  const tasks = await page.evaluate(() => Object.values(window.DETECTIVE).flatMap(lesson => lesson.tasks));
  for (const task of tasks) {
    if (task.type === 'order') assert.equal(new Set(task.clues).size, task.items.length - 1, task.ask);
    if (task.type === 'sort') for (const card of task.items) assert.ok(card[3] || task.no, card[0]);
  }
  assert.ok(await page.evaluate(() => window.DETECTIVE.c07.homeAnswer.join('').includes('香蕉')));
});

test('上課中斷網：提醒老師還能用什麼，課照樣往下走，連上就收起來', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const context = await browser.newContext(), page = await context.newPage();
  await page.goto(new URL('../dist/class.html#c03', import.meta.url).href);
  assert.match(await page.locator('.cl-two-screens').innerText(), /這一頁給老師自己看[\s\S]*只有一台時/);
  await page.click('#begin');
  assert.equal(await page.locator('#offline').innerText(), '');
  await context.setOffline(true);
  await page.locator('#offline', {hasText: '課可以照上'}).waitFor();
  await page.click('#next');
  assert.equal(await page.locator('h1').innerText(), '動手做');
  await context.setOffline(false);
  await page.waitForFunction(() => !document.getElementById('offline').textContent);
});

test('教室網路很慢或連不到字型主機：每一頁都先出現內容', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await (await browser.newContext()).newPage();
  await page.route(/fonts\.g/, () => {});
  for (const file of ['index.html', 'materials.html', 'schools.html', 'class.html']) {
    await page.goto(new URL('../dist/' + file, import.meta.url).href, {waitUntil: 'commit'});
    await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length, null, {timeout: 5000});
  }
});

test('第一次打開首頁：先帶沒教過的老師去從零開始，用鍵盤也按得到，回來不再跳出來', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await (await browser.newContext()).newPage(), home = new URL('../dist/index.html', import.meta.url).href;
  await page.goto(home);
  const zero = page.locator('.tt-start');
  await zero.waitFor();
  await page.waitForFunction(() => document.activeElement?.matches('.tt-start'));
  await page.keyboard.press('Enter');
  await page.waitForURL(/start\.html/);
  await page.goto(home);
  await page.waitForTimeout(1200);
  assert.equal(await page.locator('.tour-tip').count(), 0);
  await page.click('#helpbtn');
  await page.locator('.tt-next').click();
  assert.match(await page.locator('.tour-tip h4').innerText(), /先選這堂/);
});

test('小小昆蟲家證書：貼名單一人一張，八項和學習紀錄相同，不先打勾也不存名字', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage(), url = new URL('../dist/certificate.html', import.meta.url).href;
  const sheets = async () => ((await page.pdf({preferCSSPageSize: true, printBackground: true})).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  await page.goto(url);
  const plans = await page.evaluate(() => Object.values(window.LESSON_PLANS).map(plan => plan.can));
  assert.deepEqual(await page.locator('.ce-page li span').allInnerTexts(), plans);
  assert.equal(await page.locator('.ce-page li :is(img, svg)').count(), 8);
  assert.equal(await page.locator('.ce-page li i').evaluateAll(all => all.map(x => x.textContent).join('')), '');
  assert.equal(await sheets(), 1);
  await page.fill('#names', '小安\n小魚、小樹');
  await page.fill('#group', '<b>週三班</b>');
  assert.deepEqual(await page.locator('.ce-name strong').allInnerTexts(), ['小安', '小魚', '小樹']);
  assert.match(await page.locator('.ce-top').first().innerText(), /<b>週三班<\/b>/);
  assert.equal(await page.locator('#print').innerText(), '列印 3 張');
  assert.equal(await sheets(), 3);
  assert.ok(!(await page.evaluate(() => JSON.stringify(localStorage))).includes('小安'));
  await page.goto(new URL('../dist/prep.html', import.meta.url).href);
  await page.fill('#kids', '9');
  assert.match(await page.locator('#paper').innerText(), /小小昆蟲家證書[^\n]*\s+9 張/);
});

test('手機打橫上課，照著唸的第一段看得到，不會被下面的按鈕蓋住', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport: {width: 740, height: 360}});
  for (const id of ['c01', 'c03', 'c06']) {
    await page.goto(new URL('../dist/class.html#' + id, import.meta.url).href);
    await page.locator('#begin').click();
    const [top, bottom, foot, wide] = await page.evaluate(() => {
      const say = document.querySelector('.cl-say p').getBoundingClientRect();
      return [say.top, say.bottom, document.querySelector('.cl-foot').getBoundingClientRect().top, document.documentElement.scrollWidth - innerWidth];
    });
    assert.ok(top > 0 && bottom < foot, `${id} 第一段在 ${Math.round(top)} 到 ${Math.round(bottom)}，按鈕從 ${Math.round(foot)} 開始`);
    assert.equal(wide, 0);
    await page.evaluate(() => localStorage.clear());
    await page.goto('about:blank');
  }
});

test('簡報筆的上一頁、下一頁可以翻投影片和組裝圖解', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport: {width: 1280, height: 720}});
  await page.goto(new URL('../dist/materials.html#knowledge/c02/project/1', import.meta.url).href);
  await page.locator('.slide-page').waitFor();
  await page.keyboard.press('PageDown');
  await page.waitForFunction(() => location.hash.endsWith('/project/2'));
  await page.keyboard.press('PageUp');
  await page.waitForFunction(() => /project(\/1)?$/.test(location.hash));
  await page.goto('about:blank');
  await page.goto(new URL('../dist/index.html#workshop/c03', import.meta.url).href);
  await page.locator('#kitModal.open').waitFor();
  const step = () => page.evaluate(() => kIdx);
  const first = await step();
  await page.keyboard.press('PageDown');
  assert.equal(await step(), first + 1);
  await page.keyboard.press('PageUp');
  assert.equal(await step(), first);
});
