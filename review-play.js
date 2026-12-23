(() => {
  'use strict';
  const cases = window.DETECTIVE, lessons = window.TEACHER_DATA.lessons;
  const key = 'insect-detective:v1', main = document.querySelector('#main'), all = document.querySelector('#all');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // 難字旁邊的注音。只標小一小二可能還不會的字，字本身的文字不變，朗讀和搜尋都不受影響。
  const sounds = Object.fromEntries('鼠ㄕㄨˇ 婦ㄈㄨˋ 觸ㄔㄨˋ 菌ㄐㄩㄣˋ 壤ㄖㄤˇ 蟋ㄒㄧ 蟀ㄕㄨㄞˋ 蟬ㄔㄢˊ 蚊ㄨㄣˊ 摩ㄇㄛˊ 擦ㄘㄚ 翅ㄔˋ 膀ㄅㄤˇ 巢ㄔㄠˊ 蜂ㄈㄥ 雄ㄒㄩㄥˊ 幼ㄧㄡˋ 衛ㄨㄟˋ 獨ㄉㄨˊ 仙ㄒㄧㄢ 盔ㄎㄨㄟ 鞘ㄑㄧㄠˋ 蛹ㄩㄥˇ 鍬ㄑㄧㄠ 顎ㄜˋ 蠍ㄒㄧㄝ 蝦ㄒㄧㄚ 蟹ㄒㄧㄝˋ 蜈ㄨˊ 蚣ㄍㄨㄥ 蜘ㄓ 蛛ㄓㄨ 肢ㄓ 籤ㄑㄧㄢ 誠ㄔㄥˊ 潮ㄔㄠˊ 稻ㄉㄠˋ 棉ㄇㄧㄢˊ 蠶ㄘㄢˊ 蜜ㄇㄧˋ 脩ㄒㄧㄡ 螳ㄊㄤˊ 螂ㄌㄤˊ 蛾ㄜˊ 獵ㄌㄧㄝˋ 餵ㄨㄟˋ 殼ㄎㄜˊ 蘋ㄆㄧㄥˊ 鰓ㄙㄞ 琥ㄏㄨˇ 珀ㄆㄛˋ 脂ㄓ 螞ㄇㄚˇ 蟻ㄧˇ'.split(' ').map(x => [x[0], x.slice(1).match(/^([^ˊˇˋ]+)([ˊˇˋ]?)$/).slice(1)]));
  const zh = s => esc(s).replace(/[\u4e00-\u9fff]/g, c => sounds[c] ? `<span class="zy" data-z="${sounds[c][0]}" data-t="${sounds[c][1]}">${c}</span>` : c);
  const art = window.SLIDE_ART.cards;
  const label = name => (art[name] || '') + `<span>${zh(name)}</span>`;
  const names = { a01: '鼠婦', a02: '蟋蟀', a03: '蟋蟀', a04: '獨角仙', a05: '蠍子', a06: '馬陸', a09: '葉脩', a10: '螳螂' };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch { /* 這次玩的結果仍會顯示在畫面上。 */ }
  const { secrets, restore, status, draw, finish: close } = window.RECHECK, recheckKey = 'insect-detective:recheck:v1';
  let old = restore(null);
  try { old = restore(localStorage.getItem(recheckKey)); } catch { /* 沒有存檔也能重查。 */ }
  const today = () => { const now = new Date(); return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('/'); };
  const solvedIds = () => lessons.map(l => l.id).filter(id => saved[id]);

  const speaker = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>';
  const drawings = {
    bee: '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#dfeef5" stroke="#6d8b99" stroke-width="2"><ellipse cx="38" cy="32" rx="13" ry="22" transform="rotate(-28 38 32)"/><ellipse cx="60" cy="30" rx="12" ry="21" transform="rotate(16 60 30)"/></g><ellipse cx="48" cy="60" rx="31" ry="20" fill="#f0be45"/><path d="M38 42q-6 18 0 36M52 40q-6 20 0 40M66 44q-5 16 0 31" stroke="#3b2a12" stroke-width="8" fill="none"/><circle cx="82" cy="56" r="12" fill="#3b2a12"/><circle cx="86" cy="53" r="3" fill="#fff"/><path d="M86 45q4-10 10-9M80 44q0-11 7-14" stroke="#3b2a12" stroke-width="3" fill="none"/></svg>',
    amber: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8c26 0 38 22 36 44S68 92 48 92 14 74 14 50 26 8 50 8Z" fill="#f0b23c" stroke="#a8691a" stroke-width="3"/><path d="M28 30q8-12 22-13" stroke="#fff3c9" stroke-width="5" fill="none" stroke-linecap="round"/><g stroke="#4a2c10" stroke-width="2.500" fill="none" stroke-linecap="round"><path d="M44 50 30 42M43 56H28M44 62l-12 9M58 50l13-8M59 56h14M58 62l12 9M47 40q-4-7-10-8M55 40q4-7 10-8"/></g><g fill="#4a2c10"><circle cx="51" cy="42" r="5.500"/><ellipse cx="51" cy="54" rx="6" ry="8"/><ellipse cx="51" cy="70" rx="8" ry="11"/></g></svg>',
    label: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="24" width="76" height="54" rx="4" fill="#fffdf2" stroke="#7b6b4c" stroke-width="4"/><path d="M24 40h34M24 52h50M24 64h26" stroke="#7b6b4c" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="38" r="5" fill="#a4431c"/></svg>'
  };
  const stamp = id => drawings[id] || art[id] || `<img src="images/${id}.webp" alt="">`;
  const leaf = tone => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 90Q6 34 46 10q10 14 40 12 8 46-40 56-18 4-34 12Z" fill="${tone}" stroke="#4d7c2b" stroke-width="2"/><path d="M12 90Q36 60 66 34M34 66 30 40M46 54l2-28M44 57l28 2" fill="none" stroke="#e4eebb" stroke-width="2.5"/></svg>`;
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 用合成音示意三種節奏，沒有網路也能播放。
  let audio, playing = [];
  function quiet() { playing.forEach(node => { try { node.stop(); } catch { /* 已經停止 */ } }); playing = []; }
  function play(kind, times = 1) {
    quiet();
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const t = audio.currentTime + .05, out = audio.createGain();
    out.gain.value = .16; out.connect(audio.destination);
    const tone = (type, hz, start, end) => {
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = type; osc.frequency.value = hz; gain.gain.value = 0;
      osc.connect(gain); gain.connect(out); osc.start(start); osc.stop(end); playing.push(osc);
      return [osc, gain.gain];
    };
    if (kind === 'cricket') for (let chirp = 0; chirp < 4 * times; chirp++) for (let pulse = 0; pulse < 3; pulse++) {
      const at = t + chirp * .55 + pulse * .045, [, gain] = tone('sine', 4700, at, at + .04);
      gain.setValueAtTime(0, at); gain.linearRampToValueAtTime(.8, at + .01); gain.linearRampToValueAtTime(0, at + .035);
    }
    if (kind === 'mosquito') {
      const [osc, gain] = tone('sawtooth', 520, t, t + 2.4);
      osc.frequency.linearRampToValueAtTime(610, t + 1.2); osc.frequency.linearRampToValueAtTime(500, t + 2.4);
      gain.setValueAtTime(0, t); gain.linearRampToValueAtTime(.4, t + 1.1); gain.linearRampToValueAtTime(0, t + 2.4);
    }
    if (kind === 'cicada') {
      const [, gain] = tone('sawtooth', 3900, t, t + 2.4), [wobble, depth] = tone('square', 95, t, t + 2.4);
      const amount = audio.createGain(); amount.gain.value = .22; wobble.disconnect(); wobble.connect(amount); amount.connect(gain); depth.value = 0;
      gain.setValueAtTime(.22, t);
    }
  }
  function speak(line) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const words = new SpeechSynthesisUtterance(line);
    words.lang = 'zh-TW'; words.rate = .9;
    speechSynthesis.speak(words);
  }

  function home() {
    all.hidden = true;
    document.title = '蟲蟲偵探｜昆蟲探險課複習';
    const solved = lessons.filter(l => saved[l.id]).length;
    main.innerHTML = `<h1 tabindex="-1">今天上了哪一堂？</h1>
      <p class="lead">選一個案子，解開三個任務，就能蓋一個偵探章。${solved ? '你已經破了 ' + solved + ' 個案子。' : ''}</p>
      ${recheckPanel()}
      <div class="cases">${lessons.map(l => {
        const c = cases[l.id], done = saved[l.id];
        return `<a class="case${done ? ' done' : ''}" href="#${l.id}"><span class="stamp" aria-hidden="true">${done ? stamp(c.stamp) : l.no}</span>
          <span><small>第 ${l.no} 堂　${esc(l.title)}${done ? '　已破案' : ''}</small><strong>${esc(c.name)}</strong></span></a>`;
      }).join('')}</div>
      <section class="goal${solved === lessons.length ? ' won' : ''}"><div><h2>昆蟲偵探證書</h2><p>${solved === lessons.length ? '八個章都到手了！寫上名字，把證書印出來。' : '再破 ' + (lessons.length - solved) + ' 個案子就能領。'}</p></div>
        ${solved === lessons.length ? '<a class="next" href="#cert">領取證書</a>' : `<progress max="${lessons.length}" value="${solved}" aria-label="已經破了 ${solved} 個案子，共 ${lessons.length} 個"></progress>`}</section>`;
  }

  function recheckPanel() {
    const now = status(saved, old, today()), left = Object.values(secrets).filter(([id]) => saved[id]).length > old.found.length;
    if (now === 'none') return '';
    const say = {
      ready: ['今天的舊案重查', '從你破過的案子抽幾題，看看你還記得多少。' + (left ? '答完會得到一個蟲蟲祕密！' : '')],
      done: ['今天查完了！', left ? '明天再來，還有新的蟲蟲祕密等你。' : '你把現在的祕密都找到了。破更多案子，會有新的祕密。'],
      tomorrow: ['明天有舊案重查', '明天回來，看看你還記得多少。答完會得到一個蟲蟲祕密！'],
    }[now];
    if (now === 'done' && old.found.length === Object.keys(secrets).length) say[1] = '全部的蟲蟲祕密都找到了！明天還可以再來考自己。';
    return `<section class="recheck${now === 'ready' ? ' open' : ''}"><div><h2>${say[0]}</h2><p>${say[1]}</p></div>${now === 'ready' ? '<a class="next" href="#recheck">開始重查</a>' : ''}
      ${old.found.length ? `<details class="album"><summary>我的蟲蟲祕密　${old.found.length} / ${Object.keys(secrets).length}</summary><ul>${old.found.map(id => `<li>${secret(id)}</li>`).join('')}</ul></details>` : ''}</section>`;
  }
  const secret = id => { const [, picture, ask, answer] = secrets[id]; return `<span class="secret-art" aria-hidden="true">${stamp(picture)}</span><div><p class="q">${zh(ask)}</p><details><summary>偷看答案</summary><p>${zh(answer)}</p></details></div>`; };

  function recheck() {
    const solved = solvedIds(), list = draw(cases, solved, old);
    all.hidden = false;
    document.title = '舊案重查｜蟲蟲偵探';
    run(list.map(q => q.task), { last: '看我找到什麼祕密', done(clean, missed) {
      const result = close(old, solved, list.map(q => q.id), missed.map(i => list[i].id), today());
      old = result.state;
      let kept = true;
      try { localStorage.setItem(recheckKey, JSON.stringify(old)); } catch { kept = false; }
      const found = result.secret;
      main.innerHTML = `<section class="finish"><h1 tabindex="-1">重查完成！</h1><p class="marks">${clean === list.length ? list.length + ' 題全部一次答對，記得好牢！' : clean ? list.length + ' 題裡，有 ' + clean + ' 題一次就想起來' : '忘記了沒關係，現在你又想起來了'}</p>
        ${kept ? '' : '<p class="lead">這個瀏覽器沒辦法記住祕密，可以先截圖留念。</p>'}</section>
        ${found ? `<section class="panel dare secret"><div class="ask"><h2>你找到一個蟲蟲祕密</h2>${'speechSynthesis' in window ? `<button type="button" class="read" aria-label="唸祕密給我聽">${speaker}</button>` : ''}</div><div class="secret-row">${secret(found)}</div><p class="tell">先拿去考倒大人，再一起看答案。</p></section>` : ''}
        <section class="panel grown"><h2>給爸爸媽媽</h2><p>隔幾天再想一次，比當天多看幾遍記得更久。${missed.length ? '今天想比較久的題目，下次會先出現。' : ''}</p></section>
        <div style="margin-top:20px"><a class="next" href="#">回偵探首頁</a></div>`;
      // 答案打開以後才唸答案，免得先說破。
      main.querySelector('.secret .read')?.addEventListener('click', () => speak(secrets[found][2] + (main.querySelector('.secret details').open ? secrets[found][3] : '')));
      scrollTo(0, 0); main.querySelector('h1').focus({ preventScroll: true });
    } });
    scrollTo(0, 0);
  }

  // 八個案子都破了才看得到。名字只印在這張紙上，不存進瀏覽器。
  function certificate() {
    all.hidden = false;
    document.title = '昆蟲偵探證書';
    const now = new Date();
    main.innerHTML = `<div class="cert-tools"><h1 tabindex="-1">你的偵探證書</h1><label>寫上你的名字<input id="who" maxlength="12" autocomplete="off"></label>
        <button type="button" class="next">印出證書</button><p class="lead">沒有印表機，截圖也可以。名字不會存起來。</p></div>
      <section class="cert" aria-label="昆蟲偵探證書"><p class="cert-top">昆蟲探險課</p><h2>昆蟲偵探證書</h2><p class="cert-name"><strong id="name"></strong>解開了八個昆蟲謎案</p>
        <ol>${lessons.map(l => `<li><span class="stamp" aria-hidden="true">${stamp(cases[l.id].stamp)}</span><span>我會${esc(cases[l.id].can)}</span></li>`).join('')}</ol>
        <p class="cert-end"><span>${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日</span><span>老師 <u></u></span><span>家人 <u></u></span></p></section>`;
    main.querySelector('#who').oninput = event => { main.querySelector('#name').textContent = event.target.value.trim(); };
    main.querySelector('button').onclick = () => print();
    scrollTo(0, 0); main.querySelector('h1').focus({ preventScroll: true });
  }

  // 一題接一題。done 會收到幾題一次答對，還有哪幾題答錯過。
  function run(tasks, { last: ending, note = '', done }) {
    let step = 0, clean = 0;
    const missed = [];
    function task() {
      quiet(); window.speechSynthesis?.cancel();
      const t = tasks[step];
      let slips = 0;
      main.innerHTML = `<div class="steps" role="img" aria-label="第 ${step + 1} 個任務，共 ${tasks.length} 個">${tasks.map((_, i) => `<i class="${i < step ? 'past' : i === step ? 'on' : ''}"></i>`).join('')}</div>
        <div class="ask"><h2 tabindex="-1">${zh(t.ask)}</h2>${'speechSynthesis' in window ? `<button type="button" class="read" aria-label="唸題目給我聽">${speaker}</button>` : ''}</div>
        <div class="stage"></div><p class="say" role="status"></p><div class="after"></div>
        ${step ? '' : note}`;
      const stage = main.querySelector('.stage'), line = main.querySelector('.say');
      main.querySelector('.read')?.addEventListener('click', () => speak(line.classList.contains('no') ? line.textContent : t.ask + '。' + [...stage.querySelectorAll('.choice, .card strong')].map(x => x.textContent.trim()).join('。')));
      const wrong = (button, hint = t.no) => {
        slips++; line.className = 'say no'; line.innerHTML = zh(hint || '再想想看，下一步是什麼？');
        button.classList.remove('nope'); void button.offsetWidth; button.classList.add('nope');
      };
      const solve = () => {
        quiet();
        if (slips) missed.push(step); else clean++;
        stage.querySelectorAll('button:not(.play)').forEach(b => { b.disabled = true; });
        line.className = 'say yes'; line.innerHTML = zh(t.yes);
        const last = step === tasks.length - 1;
        main.querySelector('.after').innerHTML = `<button type="button" class="next">${last ? ending : '下一個任務'}</button>`;
        const next = main.querySelector('.next');
        next.onclick = () => { step++; last ? done(clean, missed) : task(); };
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest' });
      };
      ({ spot, order, sort, pick, sound, hide })[t.type](t, stage, { wrong, solve, line });
      if (step) { scrollTo(0, 0); main.querySelector('h2').focus({ preventScroll: true }); }
    }
    task();
  }

  function startCase(lesson, again) {
    const c = cases[lesson.id];
    all.hidden = false;
    document.title = c.name + '｜蟲蟲偵探';
    const begin = () => run(c.tasks, { last: '蓋章破案', done: clean => finish(false, clean),
      note: `<details class="panel grown early" id="parent-note"><summary>給爸爸媽媽：這堂學什麼？</summary><p>${esc(c.parent[0])}</p><p>孩子解開三個任務後，會出現一題「考考你的家人」，換孩子考你。</p><p class="q">放學路上可以這樣問：「${esc(c.parent[1])}」</p><p>參考答案：${esc(c.parent[2])}</p>${c.homeAnswer ? `<p>${esc(c.homeAnswer.join(''))}</p>` : ''}</details>` });

    function finish(again, clean = 0) {
      let kept = true;
      if (!again) {
        // 再玩一次不改破案日期，舊案重查才不會往後延。
        saved[lesson.id] = { clean: Math.max(clean, saved[lesson.id]?.clean || 0), date: saved[lesson.id]?.date || today() };
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch { kept = false; }
      }
      const next = lessons.find(l => !saved[l.id]);
      const marks = again ? '這個案子你破過了' : clean ? '你有 ' + clean + ' 個任務一次就找到答案' : '你一直找線索，最後全部找到了';
      main.innerHTML = `<section class="finish"><div class="stamp" aria-hidden="true">${stamp(c.stamp)}</div>
        <h1 tabindex="-1">${again ? esc(c.name) : '破案了！'}</h1><p class="marks">${marks}</p>
        ${kept ? '' : '<p class="lead">這個瀏覽器沒辦法記住偵探章，可以先截圖留念。</p>'}</section>
        <section class="panel dare"><h2>考考你的家人</h2><p>${zh(c.dare[0])}</p><details><summary>偷看答案</summary><p>${zh(c.dare[1])}</p></details></section>
        <section class="panel"><h2>偵探的下一個任務</h2><p>${zh(c.home)}</p></section>
        <section class="panel grown"><h2>給爸爸媽媽</h2><p>孩子解開的三件事：</p><ul class="learned">${c.learned.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="q">可以這樣問：「${esc(c.parent[1])}」</p><p>參考答案：${esc(c.parent[2])}</p>${c.homeAnswer ? `<p>${esc(c.homeAnswer.join(''))}</p>` : ''}</section>
        <div style="margin-top:20px"><a class="next" href="${next ? '#' : '#cert'}">${next ? '看我的偵探章' : '全部破案！領偵探證書'}</a><button type="button" class="next second">再玩一次</button></div>`;
      main.querySelector('.second').onclick = () => { begin(); scrollTo(0, 0); main.querySelector('h2').focus({ preventScroll: true }); };
      scrollTo(0, 0); main.querySelector('h1').focus({ preventScroll: true });
    }
    if (saved[lesson.id] && !again) return finish(true);
    begin();
    scrollTo(0, 0);
  }

  function spot(t, stage, { wrong, solve, line }) {
    stage.innerHTML = `<div class="picture"><img src="images/${t.image}.webp" alt="${names[t.image]}">${t.spots.map(([x, y], i) => `<button type="button" class="spot" style="left:${x}%;top:${y}%" aria-label="位置 ${i + 1}"><span>${i + 1}</span></button>`).join('')}</div>`;
    stage.querySelectorAll('.spot').forEach((b, i) => { b.onclick = () => { if (!t.spots[i][2]) return wrong(b); b.classList.add('right'); solve(); }; });
    stage.querySelector('img').onclick = () => { line.className = 'say'; line.textContent = '點圓圈裡面試試看。'; };
  }
  function order(t, stage, { wrong, solve, line }) {
    let next = 0, mix = shuffle(t.items);
    if (mix.every((x, i) => x === t.items[i])) mix.reverse();
    stage.innerHTML = `<div class="choices">${mix.map(x => `<button type="button" class="choice">${label(x)}</button>`).join('')}</div>`;
    stage.querySelectorAll('.choice').forEach((b, i) => {
      b.onclick = () => {
        if (mix[i] !== t.items[next]) return wrong(b, next ? '「' + t.items[next - 1] + '」之後，會先發生什麼？' : '再想想看，最先發生的是哪一個？');
        next++; b.disabled = true; b.classList.add('right'); b.insertAdjacentHTML('afterbegin', '<b>' + next + '</b>');
        line.textContent = ''; if (next === t.items.length) solve();
      };
    });
  }
  function sort(t, stage, { wrong, solve, line }) {
    const pile = shuffle(t.items); let at = 0;
    const draw = () => {
      const [name, , image] = pile[at];
      stage.querySelector('.card').className = 'card' + (image || art[name] ? '' : ' plain');
      stage.querySelector('.card').innerHTML = (image ? `<img src="images/${image}.webp" alt="">` : art[name] || '') + `<strong>${zh(name)}</strong>`;
      stage.querySelector('.left').textContent = pile.length > 1 ? '第 ' + (at + 1) + ' 張，共 ' + pile.length + ' 張' : '';
    };
    stage.innerHTML = `<div class="card" aria-live="polite"></div><p class="left"></p><div class="bins${t.bins.length === 3 ? ' three' : ''}">${t.bins.map(x => `<button type="button" class="choice">${zh(x)}</button>`).join('')}</div>`;
    draw();
    stage.querySelectorAll('.choice').forEach((b, i) => {
      b.onclick = () => {
        if (pile[at][1] !== i) return wrong(b, pile[at][3]);
        line.className = 'say yes'; line.innerHTML = zh(pile[at][0] + '，答對了！');
        if (++at === pile.length) return solve();
        draw();
      };
    });
  }
  function pick(t, stage, { wrong, solve, line }) {
    const options = shuffle(t.options); let left = options.filter(o => o[1]).length;
    stage.innerHTML = (t.label ? `<dl class="label">${t.label.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}<div><dt>？</dt><dd><span class="gap"></span></dd></div></dl>` : '')
      + `<div class="choices">${options.map(([x]) => `<button type="button" class="choice">${label(x)}</button>`).join('')}</div>`;
    stage.querySelectorAll('.choice').forEach((b, i) => {
      b.onclick = () => {
        if (!options[i][1]) return wrong(b);
        b.classList.add('right'); b.disabled = true;
        if (--left) { line.className = 'say yes'; line.textContent = '對！還有 ' + left + ' 個。'; } else solve();
      };
    });
  }
  function sound(t, stage, { wrong, solve, line }) {
    const list = shuffle(t.sounds); let at = 0;
    stage.innerHTML = `<button type="button" class="play">${speaker}<span>播放第 1 種聲音</span></button><div class="choices">${t.sounds.map(([, name]) => `<button type="button" class="choice" disabled>${zh(name)}</button>`).join('')}</div><p class="quiet-tip">沒聽到聲音？請大人把手機的音量和響鈴打開。</p>`;
    const button = stage.querySelector('.play'), answers = [...stage.querySelectorAll('.choice')];
    button.onclick = () => { play(list[at][0]); answers.forEach(b => { b.disabled = false; }); };
    answers.forEach((b, i) => {
      b.onclick = () => {
        if (t.sounds[i] !== list[at]) return wrong(b);
        line.className = 'say yes'; line.innerHTML = zh('答對了，是' + list[at][1] + '！');
        if (++at === list.length) { button.hidden = true; stage.querySelector('.quiet-tip').hidden = true; return solve(); }
        quiet(); button.querySelector('span').textContent = '播放第 ' + (at + 1) + ' 種聲音';
        answers.forEach(x => { x.disabled = true; }); button.focus();
      };
    });
  }
  function hide(t, stage, { wrong, solve }) {
    const places = []; for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) places.push([col * 24.5 + Math.random() * 3, row * 31 + Math.random() * 4]);
    const home = Math.floor(Math.random() * places.length), tones = ['#8dc04a', '#79b13d', '#9acb58', '#6fa637'];
    stage.innerHTML = `<div class="thicket">${places.map(([x, y], i) => `<button type="button" style="left:${x}%;top:${y}%;rotate:${Math.floor(Math.random() * 360)}deg" aria-label="${i === home ? '有腳的葉子' : '葉子'}">${i === home ? `<img src="images/${t.image}.webp" alt="">` : leaf(tones[i % 4])}</button>`).join('')}</div>`;
    // 葉子的按鈕會互相疊到，用手指點時看離哪一片的中心最近，點到蟲的頭或腳才不會算錯。
    const buttons = [...stage.querySelectorAll('button')], gap = (b, e) => { const r = b.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); };
    buttons.forEach(b => { b.onclick = event => {
      const hit = event.detail ? buttons.reduce((a, x) => gap(x, event) < gap(a, event) ? x : a) : b;
      if (hit !== buttons[home]) return wrong(hit); hit.classList.add('right'); solve();
    }; });
  }

  // 老師開場用：只放蟋蟀的叫聲，畫面不寫答案。
  function cricket() {
    all.hidden = false;
    document.title = '聽一聽｜蟲蟲偵探';
    main.innerHTML = `<div class="ask"><h2 tabindex="-1">閉上眼睛，仔細聽。</h2></div><div class="stage"><button type="button" class="play">${speaker}<span>播放聲音</span></button><p class="quiet-tip">可以重複播放。上課前先按一次，坐在最後面也要聽得到。</p></div>`;
    main.querySelector('.play').onclick = event => { play('cricket', 5); event.currentTarget.querySelector('span').textContent = '再播一次'; };
  }

  function route(moved) {
    quiet(); window.speechSynthesis?.cancel();
    // #c08/play 直接從第一關開始，破過的案子也一樣，給老師上課用。
    const [name, mode] = location.hash.slice(1).split('/'), lesson = lessons.find(l => l.id === name);
    if (location.hash === '#cert' && lessons.every(l => saved[l.id])) return certificate();
    if (location.hash === '#recheck' && status(saved, old, today()) === 'ready') return recheck();
    if (location.hash === '#cricket') cricket();
    else lesson ? startCase(lesson, mode === 'play') : home();
    if (moved) { scrollTo(0, 0); main.querySelector('h1, h2').focus({ preventScroll: true }); }
  }
  all.onclick = () => { location.hash = ''; };
  addEventListener('hashchange', () => route(true));
  route(false);
})();
