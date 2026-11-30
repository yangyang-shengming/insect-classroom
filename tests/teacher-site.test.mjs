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
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp'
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

test('teacher home, all eight lesson links, projection and 3D assembly', { timeout: 90_000 }, async t => {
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
  assert.deepEqual(errors, []);
});
