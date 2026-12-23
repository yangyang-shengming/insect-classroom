(() => {
  'use strict';

  const sample = window.CLEANER_MATERIALS;
  const kit = window.TEACHER_DATA.builds.find(build => build.id === 'snail');
  const base = '#c01';
  const kitPlayer = 'snail.html?module=bricks';
  const kitPicture = kit.image;
  const figures = sample.variants;
  const { opening, knowledge, assembly } = sample;

  const modules = [
    { key:'knowledge', title:'知識簡報', kicker:(opening.slides.length + knowledge.slides.length) + ' 張投影', prompt:'一片落葉掉在地上，後來去了哪裡？', action:'看簡報與講法' },
    { key:'animals', title:'昆蟲互動', kicker:'到班再選 · 也能只用圖卡', prompt:'看現場帶來什麼，再挑觀察活動。', action:'選擇觀察教材' },
    { key:'bricks', title:'積木組裝', kicker:'蝸牛 · 16 步圖解', prompt:'從頭部、身體到背上的殼，拼一隻蝸牛。', action:'看組裝圖解' }
  ];
  const observations = {
    woodlouse: {
      ...figures.woodlouse, label:'鼠婦', clue:'看身體下方的一排步足。', alt:'鼠婦的分節身體與步足教學示意圖',
      ...sample.observations.woodlouse
    },
    cricket: {
      ...figures.cricket, label:'蟋蟀', clue:'比較前腿和後腿的形狀。', alt:'白蟋蟀的側面教學示意圖',
      ...sample.observations.cricket,
      say:'從側面看這隻蟋蟀。靠頭的腳和靠身體後方的腳，哪一對比較粗長？你是從哪裡看出來的？'
    },
    other: {
      label:'其他現場活體', clue:'用同一張任務卡，觀察手上的生物。',
      prep:'先向交接人確認物種及照護要求，檢查盒蓋與可供學生觀察的位置。',
      instruction:'把觀察盒放穩，每次請一組從盒外看。一人描述一個外形細節，另一人試著找出同伴說的位置，再交換角色。',
      say:'先找一個最看得清楚的地方。你會怎麼形容，讓同伴也能找到它？',
      check:'用孩子能指出的位置、顏色、形狀或剛才看見的移動作答。若生物躲著休息，可轉用圖卡觀察。收好盒子後洗手。',
      slides:[{
        label:'隔盒觀察', title:'哪個細節，能讓同伴也找得到？',
        items:['安靜從盒外看，讓牠自己活動。', '選一個看得清楚的部位，說出位置、顏色或形狀。', '同伴找到後，交換角色。']
      }]
    },
    photo: {
      label:'只用圖卡', clue:'用兩張放大圖，比較看得到的腳。',
      prep:'開啟教學示意圖。若當天沒有合適活體，或盒中生物需要休息，即可使用。',
      instruction:'投影鼠婦與白蟋蟀兩張圖。先請孩子在第一張圖找步足，再翻到第二張找較粗長的後腿。',
      say:'從你看得清楚的地方開始，指給我看。你可以說「我在這張圖上看到……」。',
      check:'請孩子說出形狀、位置或兩張圖的差異。想知道動物怎麼走，可以把這個問題留給下次活體觀察。',
      slides:[
        { label:'圖卡觀察 · 鼠婦', title:'鼠婦的步足從哪裡伸出來？', picture:figures.woodlouse.picture, alt:'鼠婦側面的步足與身體分節', lead:'在圖上指一指身體的下緣。用自己的話說出你看到的排列。' },
        { label:'圖卡觀察 · 白蟋蟀', title:'這張圖裡，哪一對腳最粗長？', picture:figures.cricket.picture, alt:'白蟋蟀的前腿與後腿', lead:'從頭向後看，把前腿和後腿指給同伴看。', answer:'圖中的後腿比前腿粗長。你也可以說說兩張圖中的腳長在哪裡、怎麼排列。' }
      ]
    }
  };

  const esc = value => String(value).replace(/[&<>"']/g, ch => (
    {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]
  ));
  const icon = '<i class="area-icon" aria-hidden="true"></i>';
  const arrow = '<i class="go-arrow" aria-hidden="true"></i>';
  const image = (path, alt) => `<img src="${esc(path)}" alt="${esc(alt)}">`;
  const action = (href, title, secondary = false) =>
    `<a class="field-button${secondary ? ' secondary' : ''}" href="${esc(href)}">${esc(title)}</a>`;
  const print = '<button type="button" class="field-button text" data-action="print">列印帶課單</button>';
  const note = (title, text) => `<article class="field-note"><h2>${esc(title)}</h2><p>${esc(text)}</p></article>`;
  const quote = (title, text) => `<article class="field-note"><h2>${esc(title)}</h2><blockquote class="field-quote">${esc(text)}</blockquote></article>`;
  const pathFor = (module, animal) => base+'/'+module+(animal ? '/'+animal : '');
  const back = (href, title) => `<a class="field-back" href="${href}">${esc(title)}</a>`;
  const notes = content => `<div class="field-notes">${content}</div>`;
  const art = (lesson, key) => ({
    knowledge:[lesson.image,'《大自然的清道夫》知識簡報封面'],
    animals:[figures.cricket.picture,observations.cricket.alt],
    bricks:[kitPicture,'蝸牛積木組裝完成後的三個角度']
  })[key];

  function hub(lesson) {
    const door = window.TEACHING_LIBRARY.door;
    return `<section class="field-hub page motion">${back('./index.html','備課昆蟲架首頁')}
      <header class="library-head field-heading"><div class="library-head-copy"><p class="tag">第 ${String(lesson.no).padStart(2,'0')} 堂 · 帶課示例</p><h1>${esc(lesson.title)}</h1>
        <p>三區各自獨立，依現場順序使用。活體到班後再選，也可以只用圖卡。</p></div></header>
      <nav class="field-grid" aria-label="本堂教材">${modules.map(m=>
        door(pathFor(m.key), m.key, m.title, m.kicker, m.prompt, ...art(lesson,m.key), m.action)).join('')}</nav>
      <aside class="field-supplement" data-area="station"><div><span class="tag">${icon}彈性活動</span><h2>知識補給站</h2><p>還有三到五分鐘？來判斷一句話是觀察，還是猜想。</p></div>
        ${action(pathFor('station'),'開啟補給題',true)}</aside>
      ${back(base+'/reference','完整教案與列印')}</section>`;
  }

  function moduleHead(key, title, lead, actions, artInfo) {
    const cover = artInfo && /course-\d+\.webp$/.test(artInfo[0]) ? ' cover-art' : '';
    const label = (modules.find(m=>m.key===key) || { title:'知識補給站' }).title;
    return `<header class="field-module-head"><div class="field-module-copy"><p class="tag">${icon}${esc(label)}</p>
      <h1>${esc(title)}</h1><p>${esc(lead)}</p>
      ${actions ? '<div class="field-actions">'+actions+'</div>' : ''}</div>
      ${artInfo ? '<figure class="specimen field-module-art'+cover+'">'+image(...artInfo)+'</figure>' : ''}</header>`;
  }

  function modulePage(lesson, key, body, picker = false) {
    const topLink = picker ? back(pathFor('animals'),'選其他觀察活動') : back(base,lesson.title+' · 教材總覽');
    const nav = modules.map(m=>`<a data-area="${m.key}" href="${pathFor(m.key)}"${m.key===key?' aria-current="page"':''}>${icon}<span>${m.title}</span></a>`).join('');
    return `<section class="field-module page motion" data-area="${key}">${topLink}<nav class="area-switch" aria-label="切換教學區域">${nav}</nav>${body}</section>`;
  }

  function knowledgePage(lesson) {
    return modulePage(lesson,'knowledge',
      moduleHead('knowledge','一片落葉的去向','用五張圖解投影，帶孩子從猜想走到養分循環。',
        action(pathFor('knowledge')+'/project/1','開始知識投影')+print,art(lesson,'knowledge'))+
      notes(quote('先問孩子',opening.say)+note('沿著投影帶',knowledge.instruction)+
        note('孩子說得出來嗎？',knowledge.check)));
  }

  function animalArt(key, o) {
    if (o.picture) return `<span class="animal-art">${image(o.picture,o.alt)}</span>`;
    if (key==='photo') return `<span class="animal-art card-fan">${image(figures.woodlouse.picture,'')}${image(figures.cricket.picture,'')}</span>`;
    return `<span class="animal-art glyph" data-area="animals">${icon}</span>`;
  }

  function animalMenu(lesson) {
    return modulePage(lesson,'animals',
      moduleHead('animals','昆蟲互動','拿到觀察盒後，打開對應的任務。也可以直接使用圖卡。',action('./insect-observation.html','孩子怕蟲怎麼帶？',true))+
      `<h2 class="picker-q">今天現場有什麼？</h2><div class="field-animals-choice">${Object.entries(observations).map(([key,o])=>
        `<a class="field-animal" href="${pathFor('animals',key)}">${animalArt(key,o)}
        <div><strong>${esc(o.label)}</strong><span>${esc(o.clue)}</span></div>${arrow}</a>`).join('')}</div>`);
  }

  function animalPage(lesson, key) {
    const o = observations[key];
    const picture = o.picture ? [o.picture,o.alt] : key==='photo' ? [figures.woodlouse.picture,observations.woodlouse.alt] : null;
    return modulePage(lesson,'animals',
      moduleHead('animals',o.label,o.clue,action(pathFor('animals',key)+'/project/1','投影觀察任務')+print,picture)+
      notes(quote('可以這樣問',o.say)+note('開始前',o.prep)+note('帶孩子看',o.instruction)+note('觀察與收尾',o.check)),true);
  }

  function bricksPage(lesson) {
    return modulePage(lesson,'bricks',
      moduleHead('bricks',kit.title,'先拼頭，再接身體，最後裝殼。可以旋轉模型看方向，點實物照片核對孔位。',
        action(kitPlayer,'開啟 16 步立體組裝')+action(pathFor('bricks')+'/project/1','投影成品',true)+print,art(lesson,'bricks'))+
      notes(quote('遇到卡關時',assembly.say)+note('發材料前','每人準備一包蝸牛積木、一個小盤。圖解待實物試組，課前請先用手上這批零件核對第 7、10 步。')+
        note('分三段帶',assembly.instruction)+note('零件與收拾',assembly.check))+
      `<aside class="field-supplement" data-area="station"><div><span class="tag">${icon}彈性活動</span><h2>先拼完的同桌</h2><p>用蝸牛作品各說一句觀察和一句猜想，請對方找出線索。</p></div>
        ${action(pathFor('station'),'知識補給站',true)}</aside>`);
  }

  function stationPage(lesson) {
    const s = sample.station;
    return modulePage(lesson,'station',
      moduleHead('station','觀察還是猜想？','約三到五分鐘。手邊有空檔就能帶，一張投影就夠。',
        action(pathFor('station')+'/project/1','投影補給題')+print)+
      notes(quote('請同桌討論',s.lead)+note('參考回答',s.answer)+note('讓孩子出題',s.followup)));
  }

  function render(lesson, module, animal) {
    switch (module) {
      case 'knowledge': return knowledgePage(lesson);
      case 'animals': return Object.hasOwn(observations,animal) ? animalPage(lesson,animal) : animalMenu(lesson);
      case 'bricks': return bricksPage(lesson);
      case 'station': return stationPage(lesson);
      default: return hub(lesson);
    }
  }

  function getSlides(lesson, module, animal) {
    switch (module) {
      case 'knowledge': return [...opening.slides,...knowledge.slides];
      case 'animals': return Object.hasOwn(observations,animal)
        ? observations[animal].slides.map(s=>({...s,label:animal==='photo'?s.label:'昆蟲互動 · 隔盒觀察'})) : [];
      case 'bricks': return assembly.slides;
      case 'station': return [{ ...sample.station,label:'知識補給站',title:'觀察還是猜想？' }];
      default: return [];
    }
  }

  window.TEACHING_HUB = { render, getSlides };
})();
