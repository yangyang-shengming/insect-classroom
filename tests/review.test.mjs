import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { chromium } from 'playwright-core';

const dist = new URL('../dist/', import.meta.url);
const context = { window: {} };
for (const file of ['lessons.js', 'review.js', 'slide-art.js', 'worksheets.js']) runInNewContext(await readFile(new URL(file, dist), 'utf8'), context);
const { DETECTIVE: cases, TEACHER_DATA: { lessons } } = context.window;

test('every lesson has three solvable tasks, a family question and a note for parents', async () => {
  assert.deepEqual(Object.keys(cases), Array.from(lessons, l => l.id));
  for (const [id, c] of Object.entries(cases)) {
    assert.equal(c.tasks.length, 3, id);
    assert.ok(c.dare.length === 2 && c.parent.length === 3 && c.home && c.name && c.can && c.learned.length === 3, id);
    for (const t of c.tasks) {
      if (t.image) await access(new URL('images/' + t.image + '.webp', dist));
      if (t.type === 'spot') assert.ok(t.spots.some(s => s[2]) && t.spots.some(s => !s[2]), t.ask);
      if (t.type === 'pick') assert.ok(t.options.some(o => o[1]) && t.options.some(o => !o[1]), t.ask);
      if (t.type === 'order') assert.equal(new Set(t.items).size, t.items.length, t.ask);
      if (t.type === 'sort') t.items.forEach(([name, bin, , hint]) => assert.ok(t.bins[bin] && (hint || t.bins.length === 2 && t.no), t.ask + name));
    }
  }
});

test('children who cannot read yet get a picture on every card and choice', () => {
  const { cards } = context.window.SLIDE_ART, used = new Set();
  const drawn = (name, where) => { used.add(name); assert.match(cards[name] ?? '', /^<svg /, where + '：' + name); };
  for (const [id, c] of Object.entries(cases)) {
    for (const t of c.tasks) {
      if (t.type === 'order') t.items.forEach(name => drawn(name, t.ask));
      if (t.type === 'sort') t.items.forEach(([name, , image]) => image || drawn(name, t.ask));
      // 標籤的題目要讀字，整題都不放圖。其他題每個選項都有圖，圖才不會洩漏答案。
      if (t.type === 'pick' && id !== 'c06') t.options.forEach(([name]) => drawn(name, t.ask));
      if (t.type === 'pick' && id === 'c06') t.options.forEach(([name]) => assert.equal(cards[name], undefined));
    }
    if (cards[c.stamp]) used.add(c.stamp);
  }
  for (const w of Object.values(context.window.WORKSHEETS)) {
    for (const t of w.tasks) {
      (t.steps ?? []).forEach(name => drawn(name, t.ask));
      (t.items ?? []).forEach(([name]) => drawn(name, t.ask));
      (t.pairs ?? []).forEach(([, id]) => /^a\d\d$/.test(id) || drawn(id, t.ask));
    }
  }
  assert.deepEqual(Object.keys(cards).filter(name => !used.has(name)), []);
});

test('a child can finish all eight cases on a phone, including after a wrong answer', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, channel: process.env.CHROME_PATH ? undefined : 'chrome', headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('review.html', dist).href);
  const choice = text => page.locator('.choice', { has: page.getByText(text, { exact: true }) }).or(page.locator('.choice').filter({ hasText: new RegExp('^' + text + '$') })).first();
  const solve = {
    async spot({ spots }) {
      await page.locator('.spot').nth(spots.findIndex(s => !s[2])).click();
      assert.equal(await page.locator('.say.no').count(), 1);
      await page.locator('.spot').nth(spots.findIndex(s => s[2])).click();
    },
    async order({ items }) { for (const item of items) await choice(item).click(); },
    async sort({ items, bins }) {
      for (let i = 0; i < items.length; i++) {
        const name = await page.locator('.card strong').innerText();
        const [, bin, , hint] = items.find(x => x[0] === name);
        if (hint) {
          await choice(bins[(bin + 1) % bins.length]).click();
          assert.equal(await page.locator('.say.no').innerText(), hint);
        }
        await choice(bins[bin]).click();
      }
    },
    async pick({ options }) { for (const [text] of options.filter(o => o[1])) await choice(text).click(); },
    async sound({ sounds }) {
      for (let i = 0; i < sounds.length; i++) {
        await page.locator('.play').click();
        for (const [, name] of sounds) {
          if (await page.locator('.say.yes').filter({ hasText: name }).count()) continue;
          await choice(name).click();
          if (await page.locator('.say.yes').filter({ hasText: name }).count()) break;
        }
        if (await page.locator('.next').count()) break;
      }
    },
    async hide() { await page.locator('.thicket button').filter({ has: page.locator('img') }).click(); }
  };
  for (const [id, c] of Object.entries(cases)) {
    await page.locator(`a[href="#${id}"]`).click();
    for (const task of c.tasks) {
      assert.equal(await page.locator('.ask h2').innerText(), task.ask);
      // The zhuyin sits beside hard characters without changing the words themselves.
      for (const [z, size] of await page.locator('.zy').evaluateAll(list => list.map(x => [x.dataset.z, parseFloat(getComputedStyle(x, '::after').fontSize)]))) {
        assert.match(z, /^[\u3105-\u3129]{1,3}$/); assert.ok(size >= 9, task.ask);
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), task.ask);
      await solve[task.type](task);
      await page.locator('.next').click();
    }
    assert.match(await page.locator('h1').innerText(), /破案了/);
    assert.match(await page.locator('main').innerText(), /考考你的家人[\s\S]*給爸爸媽媽/);
    await page.locator('a.next').click();
  }
  await page.locator('.cert li').nth(7).waitFor();
  await page.locator('#all').click();
  await page.locator('.case.done').nth(7).waitFor();
  await page.reload();
  assert.equal(await page.locator('.case.done').count(), 8);
  // 破過的案子直接看得到給家長的整理，也能重玩。
  await page.locator('a[href="#c03"]').click();
  await page.locator('.learned li').nth(2).waitFor();
  await page.locator('.next.second').click();
  assert.equal(await page.locator('.ask h2').innerText(), cases.c03.tasks[0].ask);
  assert.deepEqual(errors, []);
});

test('the certificate appears only after all eight cases, prints on one page and never stores the name', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, channel: process.env.CHROME_PATH ? undefined : 'chrome', headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } }), url = new URL('review.html', dist).href;
  const visit = async (count, hash = '') => {
    await page.goto(url);
    await page.evaluate(ids => localStorage.setItem('insect-detective:v1', JSON.stringify(Object.fromEntries(ids.map(id => [id, { clean: 1, date: '2026/1/1' }])))), Object.keys(cases).slice(0, count));
    await page.goto('about:blank'); await page.goto(url + hash);
  };
  await visit(7, '#cert');
  assert.equal(await page.locator('.cert').count(), 0);
  assert.match(await page.locator('.goal').innerText(), /再破 1 個案子/);
  await visit(8);
  await page.getByRole('link', { name: '領取證書' }).click();
  await page.locator('#who').fill('小安');
  assert.equal(await page.locator('#name').innerText(), '小安');
  assert.deepEqual(await page.locator('.cert li').allInnerTexts(), Object.values(cases).map(c => '我會' + c.can));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok(!(await page.evaluate(() => JSON.stringify(localStorage))).includes('小安'));
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length, 1);
});

test('a parent who scans the code can read what the lesson is about before the child finishes', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, channel: process.env.CHROME_PATH ? undefined : 'chrome', headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  for (const [id, c] of Object.entries(cases)) {
    await page.goto('about:blank'); await page.goto(new URL('review.html', dist).href + '#' + id);
    const note = page.locator('#parent-note');
    assert.equal(await note.evaluate(e => e.open), false, id);
    await note.locator('summary').click();
    const text = await note.innerText();
    for (const line of c.parent) assert.ok(text.includes(line), id + ' ' + line);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
  }
});
