(() => {
  'use strict';

  const data = window.TEACHER_DATA;
  const main = document.getElementById('main');
  if (!data || !Array.isArray(data.lessons)) {
    main.innerHTML = '<p class="page">教材載入失敗，請重新整理頁面。</p>';
    return;
  }
  const { lessons, species = [], builds = [], principles = [] } = data;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const list = (items = []) => '<ul class="lines">' + items.map(item => '<li>' + escape(item) + '</li>').join('') + '</ul>';
  const num = n => String(n).padStart(2, '0');
  const courseLink = course => '#' + course.id;
  const slideLink = (course, index = 0) => courseLink(course) + '/project/' + (index + 1);
  const teacherSections = [['pack','課前準備'], ['make','動手做'], ['know','投影講解'], ['live','看昆蟲'], ['qa','問孩子的問題'], ['clean','下課後']];
  const kitFor = lesson => builds.filter(item => lesson.bricks.includes(item.id));
  const speciesFor = lesson => species.filter(item => lesson.live.species.includes(item.id));
  const validImage = path => typeof path === 'string' && /^images\/[\w.-]+$/.test(path);
  const kitLink = activity => ['snail.html','mosquito.html'].includes(activity.url) ? activity.url : '';
  const button = (href, title, style = '') => `<a class="button ${style}" href="${escape(href)}">${escape(title)}</a>`;
  const image = (src, alt, cls = '') => validImage(src) ? `<img class="${cls}" src="${escape(src)}" alt="${escape(alt)}">` : '';
  const hub = window.TEACHING_HUB;
  const library = window.TEACHING_LIBRARY;
  const areaNames = { knowledge:'知識簡報', animals:'昆蟲互動', bricks:'積木組裝', station:'知識補給站' };
  let current = {};

  function catalog() {
    const cards = lessons.map(lesson => {
      const activity = kitFor(lesson)[0];
      const tags = (lesson.tags || []).slice(0, 2).map(tag => '<span>' + escape(tag) + '</span>').join('');
      return `<a class="course-card" href="${courseLink(lesson)}" aria-label="第 ${lesson.no} 堂 ${escape(lesson.title)}">
        <span class="course-num" aria-hidden="true">${num(lesson.no)}</span>
        <div><h3>${escape(lesson.title)}</h3><p>${escape(lesson.summary)}</p>
        <div class="topic-line">${tags}${activity ? '<span class="kit-chip">' + escape(activity.title) + '</span>' : ''}</div></div>
        <i class="go-arrow" aria-hidden="true"></i></a>`;
    }).join('');
    return `<section class="page catalog" id="courses"><div class="section-head"><div><h1>八堂課程</h1><p>每一堂都有完整教案，可列印備課。</p></div><a class="text-link" href="#guide">教師通識</a></div>
      <div class="course-grid">${cards}</div></section>`;
  }

  function guide() {
    return `<div class="page narrow motion"><a href="#courses" class="back">課程總覽</a>
      <header class="doc-title"><h1>教師通識</h1><p>開始備課前，先對齊帶孩子觀察、提問和輪流操作的做法。</p></header>
      <div class="guide-grid">${principles.map(p => `<article class="guide-note"><h2>${escape(p.t)}</h2><p>${escape(p.d)}</p></article>`).join('')}</div>
      <p>遇到狀況不知道怎麼開口，看 <a class="text-link" href="moments.html">臨場怎麼說</a></p>
      ${button('#courses','選擇課程','solid')}</div>`;
  }

  function qa(lesson) {
    return (lesson.questions || []).map(q => `<details class="qa-item"><summary>${escape(q.question)}<span aria-hidden="true"></span></summary>
      <div class="answer"><b>參考回答</b><p>${escape(q.answer)}</p></div></details>`).join('');
  }

  function activities(lesson) {
    return kitFor(lesson).map(kit => `<article class="kit">
      ${image(kit.image, kit.title + '完成品', 'kit-image')}<div><span class="status">${escape(kit.status)}</span>
      <h3>${escape(kit.title)}</h3><p>${escape(kit.chant ? '組裝口訣：' + kit.chant + '。' + (kit.real || '') : kit.detail)}</p>
      ${kitLink(kit) ? button(kit.url,'開啟逐步組裝投影','solid') : kit.url ? button('./'+kit.url,'看圖解步驟','solid') : button('./index.html#workshop/'+kit.lesson,'開組裝圖解','solid')}</div></article>`).join('');
  }

  function speciesPictures(animals) {
    const figures = animals.filter(s=>validImage(s.image)).map(s=>
      `<figure>${image(s.image,s.imageCaption || s.name+'教學示意圖')}<figcaption>${escape(s.imageCaption || s.name)}</figcaption></figure>`);
    return figures.length ? '<div class="species-gallery">'+figures.join('')+'</div>' : '';
  }

  function block(id, title, body) { return `<section class="lesson-section" id="s-${id}"><h2>${title}</h2>${body}</section>`; }

  function lessonPage(lesson) {
    // 教案裡寫的「投影第幾頁」都是這一份的頁碼。
    const knowledgeSlides = (lesson.id==='c01' ? '#c01/knowledge' : '#knowledge/'+lesson.id) + '/project/1';
    const watchSlide = lesson.id==='c01' ? '#c01/animals/photo' : slideLink(lesson, makeSlides(lesson).findIndex(slide => slide.area==='animals'));
    const animals = speciesFor(lesson);
    const names = animals.map(s => s.name).join('、');
    const handling = animals.filter(s => s.handling?.watch).map(s =>
      `<li><strong>${escape(s.name)}</strong> · ${escape(s.handling.watch)}</li>`).join('');
    const liveBody = `<div class="section-intro"><span class="status">${escape(lesson.liveStatus || '觀察對象')}</span>
      ${names ? '<strong>' + escape(names) + '</strong>' : ''}</div>
      <h3>觀察任務</h3>${list(lesson.live.tasks)}
      ${speciesPictures(animals)}
      <div class="notice"><h3>先跟孩子約定</h3>${list(lesson.live.safety)}</div>
      ${handling ? '<details class="fold"><summary>物種觀察提醒</summary><ul class="checks">' + handling + '</ul></details>' : ''}
      ${lesson.live.alternative ? '<h3>今天沒有活體</h3><p>' + escape(lesson.live.alternative) + '</p>' : ''}
      <div class="buttons">${button(watchSlide,'投影這一段','light')}${button('#animals','選現場的動物，看怎麼帶','light')}</div>`;
    const conceptBody = `<div class="buttons">${button(knowledgeSlides,'投影這一段','light')}</div><div class="concepts">${lesson.concepts.map(c => `<article><h3>${escape(c.t)}</h3><p>${escape(c.d)}</p></article>`).join('')}</div>
      <details class="fold"><summary>板書建議</summary>${list(lesson.board.lines)}</details>
      <details class="fold"><summary>課堂故事 · ${escape(lesson.story.title)}</summary>
      ${lesson.storyStatus ? '<span class="status">' + escape(lesson.storyStatus) + '</span>' : ''}<p>${escape(lesson.story.body)}</p></details>`;
    const prints = [['worksheet.html#'+lesson.id,'學習單','一人一張，看昆蟲時邊看邊畫'], ['cards.html','動物圖卡','兩組一份，八堂共用，印一次就好'], ['take-home.html#'+lesson.id,'聯絡簿小卡','一張 A4 剪成八張，給家長看']];
    const prepBody = `<h3>先拿這三樣</h3><ul class="prep-grid">${window.bringList(lesson)}</ul>
      <h3>先印這三樣</h3><ul class="prep-grid">${prints.map(([href,title,how]) => `<li><strong><a href="${href}" target="_blank" rel="noopener">${title}</a></strong><span>${how}</span></li>`).join('')}</ul>`;
    const menu = teacherSections.map(([id,label]) => `<a href="${courseLink(lesson)}/${id}">${label}</a>`).join('');
    const checks = (lesson.checks || []).map(c => `<li><strong>${escape(c.issue)}</strong><p>${escape(c.fix)}</p></li>`).join('');
    const extra = `<details class="fold"><summary>教材核對事項</summary><ul class="checks">${checks}</ul></details>
      ${lesson.sources?.length ? '<details class="fold"><summary>教材來源</summary>' + list(lesson.sources) + '</details>' : ''}`;
    return `<div class="page course-page motion"><a href="#courses" class="back">課程總覽</a>
      <header class="course-head"><div><span class="lesson-no">第 ${num(lesson.no)} 堂</span><h1>${escape(lesson.title)}</h1>
      <p>${escape(lesson.summary)}</p><div class="buttons">${button('first-time.html#'+lesson.id,'第一次教這堂？看小抄','solid')}${button('class.html#'+lesson.id,'一鍵上課','light')}${button('lesson-timeline.html#'+lesson.id,'看帶課時間表','light')}${button(knowledgeSlides,'開啟課堂投影','light')}<button type="button" class="button light" data-action="print">列印備課講義</button></div></div>
      ${image(lesson.image, lesson.title + '課程封面', 'cover')}</header>
      <div class="lesson-layout"><nav class="lesson-nav" aria-label="課堂內容"><b>本堂內容</b>${menu}</nav>
      <div class="lesson-main"><div class="goal"><h2>上完這堂</h2><p>${escape(lesson.goal)}</p></div>
      <details class="fold flow-fold"><summary>整堂課怎麼走</summary><p><a href="lesson-timeline.html#${lesson.id}">打開分鐘表，選課長、年級和人數</a></p><ol class="flow">${lesson.flow.map(s=>'<li>'+escape(s)+'</li>').join('')}</ol></details>
      ${teacherSections.map(([id,title]) => block(id, title, { pack:prepBody, make:activities(lesson), know:conceptBody, live:liveBody, qa:qa(lesson), clean:list(lesson.cleanup) }[id])).join('')}${extra}
      <div class="lesson-end">${button('#courses','課程總覽','light')}${lessons[lesson.no] ? button(courseLink(lessons[lesson.no]),'下一堂 · '+lessons[lesson.no].title+'','light') : ''}</div>
      </div></div></div>`;
  }

  function makeSlides(lesson) {
    const slides = [{ label:'課程開始', title:lesson.title, lead:lesson.summary, picture:lesson.image, alt:lesson.title+'課程封面', area:'knowledge' }];
    const prompts = (lesson.questions || []).map((q,i) => ({
      label:['觀察提問','知識提問','作品與觀察 · 回顧'][i], title:q.question, answer:q.answer,
      area:['animals','knowledge','bricks'][i]
    }));
    const knowledge = [
      ...lesson.concepts.map((c,i)=>({ label:'知識講解', title:c.t, lead:c.d, area:'knowledge', ...window.SLIDE_ART[lesson.id]?.[i] })),
      prompts[1]
    ];
    const live = [{ label:'觀察任務', title:'一起觀察', items:lesson.live.tasks, animals:speciesFor(lesson), area:'animals' }, prompts[0]];
    const safety = lesson.live.safety || [];
    if (safety.length) live.unshift({ label:'觀察前', title:'怎麼觀察才安全？', items:safety, area:'animals' });
    const make = kitFor(lesson).filter(kit=>kitLink(kit)).map(kit=>({
      label:'積木與手作', title:kit.title, lead:'看看完成品，找出最能代表這種動物的構造。', kit,
      picture:kit.image, alt:kit.title+'完成品', area:'bricks'
    }));
    // Same order as the class: make the model first, then explain, then watch the animal.
    return [...slides,...make,...knowledge,...live,prompts[2]].filter(Boolean);
  }

  // Projection: text on the left, a large specimen card on the right, read from the back row.
  let slideDirection = '';
  function projection(title, base, slides, page, back = base, area = 'knowledge') {
    const index = Math.max(0, Math.min((parseInt(page,10) || 1)-1, slides.length-1));
    // 網址最後加 /look，先只看圖：標題、說明和圖上的字都不出現，按「看答案」才回到完整的那一頁。
    const look = location.hash.endsWith('/look');
    const s = look ? {...slides[index], label: '先看圖', title: '哪裡不一樣？', lead: '', note: '', act: '', alt: '先看圖，答案還沒公布'} : slides[index];
    const kitURL = s.kit === true ? 'snail.html?module=bricks&view=project' : s.kit && kitLink(s.kit);
    const figure = validImage(s.picture)
      ? `<figure class="specimen slide-figure"><img src="${escape(s.picture)}" alt="${escape(s.alt || s.title)}"></figure>`
      : s.art ? `<figure class="specimen slide-figure slide-art"><svg viewBox="0 0 640 480" role="img" aria-label="${escape(s.alt)}">${s.art}</svg></figure>` : '';
    const last = index+1===slides.length;
    const progress = slides.map((_, i) => `<li class="${i<index?'done':i===index?'now':''}"></li>`).join('');
    const dir = slideDirection; slideDirection = '';
    current = { index, slides, back, base, look };
    return `<section class="project${look ? ' look' : ''}" data-area="${escape(s.area || area)}"${dir ? ' data-dir="'+dir+'"' : ''}>
      <div class="project-top"><a href="${back}" data-exit>${window.backToClass ? '回到上課畫面' : '返回備課'}</a><span>${escape(title)}</span>
      <button type="button" data-action="full" ${document.documentElement.requestFullscreen ? '' : 'hidden'}>${document.fullscreenElement ? '離開全螢幕' : '全螢幕'}</button></div>
      <div class="project-stage">
      <button type="button" class="stage-zone prev" data-action="prev" tabindex="-1" aria-hidden="true" ${index===0?'disabled':''}></button>
      <article class="slide-page${figure ? ' has-figure' : ''}"><div class="slide-text">
      <span class="slide-label"><i class="area-icon" aria-hidden="true"></i>${escape(s.label)}</span>
      <h1>${escape(s.title).replace(/[^，：]+[，：]?/g,'<span>$&</span>')}</h1>${s.lead ? '<p class="slide-lead">'+escape(s.lead)+'</p>' : ''}
      ${s.items ? list(s.items) : ''}${s.note ? '<p class="slide-note">'+escape(s.note)+'</p>' : ''}${s.act ? '<p class="slide-act"><b>動一動</b>'+escape(s.act)+'</p>' : ''}
      ${s.answer ? `<button type="button" class="button light" data-action="answer" aria-expanded="false" aria-controls="slide-answer">看參考回答</button><p class="slide-answer" id="slide-answer" hidden>${escape(s.answer)}</p>` : ''}
      ${kitURL ? button(kitURL,'進入逐步組裝','solid') : ''}</div>
      ${figure}${s.animals ? speciesPictures(s.animals) : ''}</article>
      <button type="button" class="stage-zone next" data-action="next" tabindex="-1" aria-hidden="true" ${last?'disabled':''}></button></div>
      <nav class="slide-controls" aria-label="投影片控制"><button type="button" data-action="prev" ${index===0?'disabled':''}>上一頁</button>
      <div class="slide-center"><ol class="slide-progress" aria-hidden="true">${progress}</ol><span class="slide-count" aria-live="polite">${index+1} / ${slides.length}</span></div>
      ${look ? '<button type="button" data-action="next">看答案</button>' : last ? button(back,window.backToClass ? '回到上課畫面' : '結束投影','light').replace('<a ', '<a data-exit ') : '<button type="button" data-action="next">下一頁</button>'}</nav></section>`;
  }

  function goSlide(delta) {
    if (!current.slides) return;
    if (current.look && delta > 0) { location.replace(current.base + '/project/' + (current.index + 1)); return; }
    const next = current.index + delta;
    if (next >= 0 && next < current.slides.length) {
      slideDirection = delta > 0 ? 'next' : 'prev';
      location.replace(current.base+'/project/'+(next+1));
    }
  }

  // Let the projection chrome fade while the mouse rests; any movement or key brings it back.
  let idleTimer = 0;
  function wake() {
    const stage = document.querySelector('.project');
    if (!stage) return;
    stage.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (!stage.querySelector('.project-top:hover, .slide-controls:hover, :focus-visible')) stage.classList.add('idle');
    }, 2800);
  }
  ['pointermove','pointerdown','keydown'].forEach(type => document.addEventListener(type, wake, { passive:true }));

  // Entrance motion must never hide content. If the animation clock stalls
  // (hidden tab, throttled frame, slow device), jump every animation to its end.
  let settleTimer = 0;
  function settleMotion() {
    clearTimeout(settleTimer);
    if (typeof document.getAnimations !== 'function') return;
    settleTimer = setTimeout(() => document.getAnimations().forEach(animation => {
      try { animation.finish(); } catch { animation.cancel(); }
    }), 1000);
  }
  // Map previously shared class-specific bookmarks to the matching independent resource.
  function oldSampleRoute(animal, action, n) {
    const live = ['cricket','woodlouse'].includes(animal) ? '#c01/animals/'+animal : '#c01/animals';
    if (action==='station' || n==='station') return '#c01/station';
    if (action==='step') return ['#c01/knowledge','#c01/knowledge',live,'#c01/bricks','#c01'][Number(n)-1] || '#c01';
    if (action==='project') return ['#c01/knowledge/project/1','#c01/knowledge/project/2','#c01/knowledge/project/4',live+'/project/1','#c01/bricks/project/1','#c01'][Number(n)-1] || '#c01';
    return animal ? live : '#c01';
  }

  function render() {
    const [route, part, third, fourth, fifth] = location.hash.slice(1).split('/');
    const lesson = lessons.find(l=>l.id===route);
    if (route==='c01' && part==='sample') {
      location.replace(oldSampleRoute(third,fourth,fifth));
      return;
    }
    const aliases = { know:'knowledge', live:'animals', make:'bricks' };
    if (route==='c01' && Object.hasOwn(aliases, part)) {
      location.replace('#c01/'+aliases[part]);
      return;
    }

    let title = '昆蟲教室';
    let page;
    let fragment;
    let slideBase;
    let exitLink;
    let slides = [];
    let section;
    let area = 'knowledge';
    if (['knowledge','animals','bricks'].includes(route)) {
      title = areaNames[route];
      area = route;
      fragment = library.render(route,part);
      if (third==='project') {
        slides = library.slides(route,part);
        slideBase = '#'+route+'/'+part;
        page = fourth;
      }
    } else if (route==='c01' && (!part || Object.hasOwn(areaNames,part) || part==='project')) {
      const module = part==='project' ? 'knowledge' : part;
      const animal = module==='animals' && ['woodlouse','cricket','other','photo'].includes(third) ? third : '';
      title = [lesson.title,areaNames[module]].filter(Boolean).join(' · ');
      area = module || 'knowledge';
      fragment = hub.render(lesson,module,animal);
      if (part==='project' || third==='project' || fourth==='project') {
        slides = hub.getSlides(lesson,module,animal);
        exitLink = '#c01/'+module+(animal?'/'+animal:'');
        slideBase = part==='project' ? '#c01' : exitLink;
        page = part==='project' ? third : animal ? fifth : fourth;
      }
    } else if (lesson) {
      title = lesson.title;
      fragment = lessonPage(lesson);
      section = teacherSections.some(([id])=>id===part) ? 's-'+part : '';
      if (part==='project') {
        slides = makeSlides(lesson);
        slideBase = courseLink(lesson);
        page = third;
      }
    } else if (route==='guide') {
      title = '教師通識';
      fragment = guide();
    } else {
      title = '八堂課程';
      fragment = catalog();
    }
    const projecting = slides.length>0;
    document.body.classList.toggle('presenting',projecting);
    if (!projecting && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    document.title = title + (projecting ? '｜課堂投影' : '') + '｜國王才藝';
    document.querySelectorAll('[data-nav]').forEach(a=>{
      if (a.dataset.nav===(route==='guide'?'guide':'courses')) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    current = {};
    main.innerHTML = projecting ? projection(title, slideBase, slides, page, exitLink || slideBase, area) : fragment;
    if (projecting) wake();
    settleMotion();
    const target = section && document.getElementById(section);
    if (target) target.scrollIntoView({block:'start'}); else window.scrollTo(0,0);
    main.focus({preventScroll:true});
  }
  document.addEventListener('click', async event => {
    if (event.target.closest('.skip')) {
      event.preventDefault(); main.focus(); return;
    }
    if (window.backToClass && event.target.closest('[data-exit]')) { event.preventDefault(); window.backToClass(); return; }
    const control = event.target.closest('[data-action]');
    if (!control) return;
    switch (control.dataset.action) {
      case 'prev': goSlide(-1); break;
      case 'next': goSlide(1); break;
      case 'print': window.print(); break;
      case 'answer': {
        const answer = document.getElementById('slide-answer');
        answer.hidden = !answer.hidden;
        control.setAttribute('aria-expanded', String(!answer.hidden));
        control.textContent = answer.hidden ? '看參考回答' : '收起參考回答';
        break;
      }
      case 'full':
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch { control.hidden = true; }
        break;
    }
  });
  document.addEventListener('fullscreenchange',()=>{
    const control = document.querySelector('[data-action="full"]');
    if (control) control.textContent = document.fullscreenElement ? '離開全螢幕' : '全螢幕';
  });
  let expandedForPrint = [];
  window.addEventListener('beforeprint',()=>{
    if (expandedForPrint.length) return;
    expandedForPrint = Array.from(main.querySelectorAll('details:not([open])'));
    expandedForPrint.forEach(d=>{ d.open=true; });
  });
  window.addEventListener('afterprint',()=>{
    expandedForPrint.forEach(d=>{ d.open=false; });
    expandedForPrint=[];
  });
  document.addEventListener('keydown',event=>{
    if (!current.slides || event.altKey || event.ctrlKey || event.metaKey) return;
    // 簡報筆送出的是 PageDown 和 PageUp。
    const turn = {ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1}[event.key];
    if (turn) {
      event.preventDefault(); goSlide(turn);
    } else if (event.key==='Escape' && !document.fullscreenElement) {
      if (window.backToClass) window.backToClass(); else location.hash = current.back;
    }
  });
  window.addEventListener('hashchange',render);
  render();
})();
