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
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml'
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
  const choices = page.locator('#lessonChips button[data-l]');
  assert.equal(await choices.count(), 8);
  await t.test('classroom games keep the selected lesson and offer a QR for each student link', async () => {
    await choices.nth(3).click();
    const lesson = await page.locator('#lessonInfo').innerText();
    assert.ok(lesson.trim());
    const tab = page.getByRole('button', { name: '課堂遊戲' });
    await tab.click();
    assert.equal(page.url(), home + '#games');
    assert.equal(await tab.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#lessonChips').isVisible(), false);
    const dialog = page.locator('#gameQr');
    const cards = page.locator('#gamePanel article');
    assert.equal(await cards.count(), 4);
    for (const [route, title] of Object.entries({ home: '昆蟲鬥技場', observe: '觀察挑戰', hunt: '尋找昆蟲', sim: '昆蟲模擬器' })) {
      const card = cards.filter({ hasText: title });
      const link = card.getByRole('link');
      assert.equal(await link.getAttribute('href'), 'https://yangyang-shengming.github.io/insect/#' + route);
      assert.equal(await link.getAttribute('target'), '_blank');
      await card.locator('img').evaluate(img => img.decode());
      await card.getByRole('button').click();
      assert.equal(await dialog.locator('h2').innerText(), title);
      assert.equal(await dialog.locator('img').getAttribute('src'), 'games/' + route + '.svg');
      await dialog.locator('img').evaluate(img => img.decode());
      if (route === 'home') await page.keyboard.press('Escape');
      else await dialog.getByRole('button').click();
      await dialog.waitFor({ state: 'hidden' });
    }
    await page.locator('.vtab[data-view="shelf"]').click();
    assert.equal(await page.locator('#lessonInfo').innerText(), lesson);
    await page.setViewportSize({ width: 360, height: 720 });
    await page.goto(home + '#games');
    await page.reload();
    assert.equal(await cards.first().isVisible(), true);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(home + '#workshop');
    assert.equal(await page.locator('#gamePanel').isVisible(), false);
    await page.goto(home);
    await page.reload();
  });
  for (let number = 1; number <= 8; number++) {
    const id = String(number).padStart(2, '0');
    await page.locator('#lessonChips [data-l="' + id + '"]').click();
    const links = await page.locator('#lessonInfo .lesson-actions a').evaluateAll(items => items.map(a => a.href));
    const material = home + 'materials.html#';
    assert.deepEqual(links, [
      material + (number === 1 ? 'c01/reference' : 'c' + id),
      material + (number === 1 ? 'c01/knowledge' : 'knowledge/c' + id) + '/project/1'
    ]);
  }
  await page.getByRole('link', { name: '投影知識簡報' }).click();
  await page.locator('.project').waitFor();
  assert.match(await page.locator('.project').innerText(), /隱身高手/);

  await page.goto(home + 'insect-shelf/index.html#workshop');
  await page.waitForURL(home + 'index.html#workshop');
  assert.equal(await page.locator('.kit.ready').count(), 11);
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
