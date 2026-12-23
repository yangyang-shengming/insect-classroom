(() => {
  'use strict';
  const { lessons, species, builds } = window.TEACHER_DATA;
  const playable = builds.filter(b => b.id === 'snail' || b.id === 'mosquito');
  const areas = {
    knowledge: { title: '知識簡報' },
    animals: { title: '昆蟲互動' },
    bricks: { title: '積木組裝' }
  };
  const observation = {
    a03: '從盒外比較前腿和後腿的粗細。牠停著時，你能看見後腿彎在哪裡？',
    a04: '從側面找出腳抓住樹枝的位置，再從背面找兩片鞘翅中間的接縫。',
    a05: '隔盒找到一對螯和向後延伸的尾部。哪個在身體前方，哪個在後方？',
    a06: '觀察身體的環節和下方的腳，描述一小段身體是怎麼向前移的。',
    a07: '找出頭前方的一對觸角，描述其中一根在這一刻朝哪個方向。',
    a08: '沿著枝條先找一隻腳，再試著從腳追到身體。哪一段輪廓最像樹枝？',
    a09: '找出身體邊緣和葉片邊緣各一處相似的地方，再找一處可以分辨牠們的線索。',
    a10: '看看靠近頭的兩隻前足，和後面的腳相比，彎折的姿勢有什麼不同？',
    s11: '從盒外找出一對大顎，沿著大顎的邊緣用手在空中畫出輪廓。',
    s12: '從原本的位置觀察鞘翅，說說你看到的顏色，以及顏色出現在哪裡。',
    s13: '從側面觀察幼蟲的身體環節，找一小段身體，看看牠移動時這裡有什麼變化。'
  };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);
  const validImage = path => /^images\/[\w.-]+$/.test(path || '');
  const picture = (path, alt) => validImage(path)
    ? `<figure><img src="${escape(path)}" alt="${escape(alt)}" loading="lazy"></figure>` : '';
  const list = items => '<ul class="lines">'+items.map(item=>'<li>'+escape(item)+'</li>').join('')+'</ul>';
  const button = (href, label, style = 'solid') => `<a class="button ${style}" href="${escape(href)}">${escape(label)}</a>`;
  const icon = '<i class="area-icon" aria-hidden="true"></i>';
  const arrow = '<i class="go-arrow" aria-hidden="true"></i>';

  // Each lesson hub links its three teaching areas from these cards.
  function door(href, area, title, kicker, lead, img, alt, go = '打開') {
    const cover = /course-\d+\.webp$/.test(img) ? ' cover-card' : '';
    return `<a class="door library-door" data-area="${area}" href="${escape(href)}">
      <figure class="door-art"><span class="door-specimen${cover}"><img src="${escape(img)}" alt="${escape(alt)}"></span></figure>
      <div class="door-body"><span class="door-kicker">${icon}${escape(kicker)}</span><h2>${escape(title)}</h2>
      <p>${escape(lead)}</p><span class="door-go">${escape(go)}${arrow}</span></div></a>`;
  }

  function switches(area) {
    return `<nav class="area-switch" aria-label="切換教材區">${Object.entries(areas).map(([id,a])=>
      `<a data-area="${id}" href="#${id}"${area===id?' aria-current="page"':''}>${icon}<span>${a.title}</span></a>`).join('')}</nav>`;
  }
  function frame(area, title, intro, body, detail=false) {
    return `<div class="page library-page motion${detail?' library-detail':''}" data-area="${area}"><a class="back" href="${detail?'#'+area:'./index.html'}">${detail?areas[area].title:'備課昆蟲架首頁'}</a>
      ${switches(area)}<header class="library-title"><p class="tag">${icon}${detail ? escape(areas[area].title) : '教材區'}</p><h1>${escape(title)}</h1><p>${escape(intro)}</p></header>${body}</div>`;
  }
  function tile(href, title, intro, img, alt, tag) {
    return `<a class="resource-tile" href="${escape(href)}">${picture(img,alt)}<div>
      ${tag?'<span class="lesson-no">'+escape(tag)+'</span>':''}<h2>${escape(title)}</h2><p>${escape(intro)}</p></div></a>`;
  }
  const knowledgeRoute = lesson => lesson.id==='c01' ? '#c01/knowledge' : '#knowledge/'+lesson.id;
  const animalRoute = animal => animal.id==='a01' ? '#c01/animals/woodlouse' :
    animal.id==='a02' ? '#c01/animals/cricket' : '#animals/'+animal.id;

  function knowledgeIndex() {
    return frame('knowledge',areas.knowledge.title,'選擇要講的主題。每份簡報都可以單獨投影。',`<div class="resource-grid topic-grid">${lessons.map(l=>
      tile(knowledgeRoute(l),l.title,l.summary,'','','第 '+l.no+' 堂')).join('')}</div>`);
  }
  function animalIndex() {
    return frame('animals',areas.animals.title,'依現場的生物選擇觀察任務，也可以用圖卡帶孩子找線索。',
      `<div class="buttons">${button('./index.html#shelf','查 15 種活體的飼養與觀察圖鑑')}${button('./insect-observation.html','孩子怕蟲怎麼帶？','light')}</div>
      <h2 class="library-section-title">先看今天現場</h2><div class="resource-grid field-options">${tile('#c01/animals/other','其他現場生物','用通用觀察卡，帶孩子描述眼前看得到的特徵。')}
      ${tile('#c01/animals/photo','只用圖卡觀察','今天沒有適合展示的活體時，打開圖卡比較外形。')}${tile('./cards.html','印動物圖卡','八張圖卡，背面是答案。等待看盒子的組先看。')}</div>
      <h2 class="library-section-title">按觀察對象選教材</h2><div class="resource-grid animal-grid">${species.map(s=>
        tile(animalRoute(s),s.name,s.category,s.image,s.name+'教學示意圖')).join('')}</div>`);
  }
  function brickIndex() {
    return frame('bricks',areas.bricks.title,'在手作工坊選手上的材料包。11 款積木都有零件清單、可旋轉的組裝動畫和原廠說明書照片。',
      `<div class="buttons">${button('./index.html#workshop','進入手作工坊 · 11 款 3D 積木')}</div>
      <h2 class="library-section-title">蝸牛與蚊子的課堂帶課圖解</h2><div class="resource-grid brick-grid">${playable.map(b=>{
        const snail=b.id==='snail';
        return tile(snail?'#c01/bricks':'mosquito.html?module=bricks',b.title,snail?'16 步 · 帶課提醒與立體組裝':'8 步 · 開啟立體組裝',b.image,b.title+'完成品');
      }).join('')}</div>`);
  }
  function actions(href) {
    return `<div class="buttons">${button(href,'開始課堂投影')}<button class="button light" type="button" data-action="print">列印帶課提示</button></div>`;
  }
  function knowledgeDetail(l) {
    const question=l.questions[1];
    return frame('knowledge',l.title,l.goal,`${actions(knowledgeRoute(l)+'/project/1')}
      <section class="lesson-section"><h2>帶孩子弄懂這幾件事</h2><div class="concepts">${l.concepts.map(c=>
        `<article><h3>${escape(c.t)}</h3><p>${escape(c.d)}</p></article>`).join('')}</div></section>
      <section class="lesson-section"><h2>聽聽孩子怎麼說</h2><blockquote class="sample-say">${escape(question.question)}</blockquote>
      <details class="fold"><summary>參考回答</summary><p>${escape(question.answer)}</p></details>
      <details class="fold"><summary>板書提示</summary>${list(l.board.lines)}</details></section>`,true);
  }
  function animalDetail(s) {
    const prompt = observation[s.id] || '從盒外找出一個特徵。請同伴說說看，他從哪裡也看到了它？';
    return frame('animals',s.name,'請將盒子放穩，讓孩子輪流隔盒觀察。',
      `${actions(animalRoute(s)+'/project/1')}<section class="lesson-section"><h2>今天看哪裡？</h2>
      ${picture(s.image,s.imageCaption||s.name+'教學示意圖')}<blockquote class="sample-say">${escape(prompt)}</blockquote>
      <p>兩人一組，一人描述，另一人從盒外指出同一處。請孩子說「我看到……」，把看見的動作和自己的猜想分開。</p></section>
      <section class="lesson-section"><h2>帶班提醒</h2><p>${escape(s.handling.watch)}</p>
      <p>生物躲起來時可記錄牠停留的位置，或換用圖卡。觀察結束由老師收盒，再帶孩子洗手。</p>
      <div class="buttons">${button('#c01/animals/photo','改用圖卡觀察','light')}</div></section>`,true);
  }
  function slides(area,id) {
    if(area==='knowledge') {
      const l=lessons.find(item=>item.id===id);
      if(!l)return [];
      const q=l.questions[1];
      return [{label:'知識簡報',title:l.title,lead:l.summary,picture:l.image,alt:l.title+'課程封面'},
        ...l.concepts.map((c,i)=>({label:'知識簡報',title:c.t,lead:c.d,...window.SLIDE_ART[l.id]?.[i]})),
        {label:'想一想',title:q.question,answer:q.answer}];
    }
    const s=area==='animals' && species.find(item=>item.id===id);
    if(!s)return [];
    return [{label:'隔盒觀察',title:s.name,lead:observation[id]||'找一個眼前看得清楚的特徵，描述給同伴聽。',
      picture:s.image,alt:s.imageCaption},{label:'分享發現', title:'哪個細節讓你這麼想？',
      items:['說一句「我看到……」。','請同伴從盒外指出你說的位置。','說說你還想繼續觀察什麼。']}];
  }
  function render(area,id) {
    if(area==='knowledge') {
      const l=lessons.find(item=>item.id===id);
      return l ? knowledgeDetail(l) : knowledgeIndex();
    }
    if(area==='animals') {
      const s=species.find(item=>item.id===id);
      return s ? animalDetail(s) : animalIndex();
    }
    return brickIndex();
  }
  window.TEACHING_LIBRARY = {render,slides,door};
})();
