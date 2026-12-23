(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const model = JSON.parse($('brick-model').textContent);
  const images = JSON.parse($('workspace-brick-images').textContent);
  const guide = window.BRICK_GUIDES[model.id];
  const size = model.steps.length;
  const parts = Object.keys(images).filter(key => key.startsWith(model.dir + '/part-'))
    .map(key => Number(key.split('-').pop())).sort((a,b) => a-b);
  const partImage = n => images[model.dir + '/part-' + String(n).padStart(2,'0')];
  const esc = text => String(text ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const params = new URLSearchParams(location.search);
  const modular = params.get('module') === 'bricks' || ['cricket','woodlouse'].includes(params.get('sample'));
  const returnRoute = !modular ? model.lessonId + '/make' : model.id === 'mosquito' ? 'bricks' :
    'c01/bricks' + (params.get('view') === 'project' ? '/project/1' : '');
  $('return-link').href = './index.html#' + returnRoute;
  if (!modular) $('return-link').innerHTML = '<span aria-hidden="true">‹</span> 回到這堂課的備課頁';
  // 從「一鍵上課」開過來的，返回鍵直接回上課畫面。
  if (window.name === 'insect-show') $('return-link').innerHTML = '<span aria-hidden="true">‹</span> 回到上課畫面';
  if (window.name === 'insect-show') $('return-link').onclick = event => {
    event.preventDefault();
    try { window.opener?.focus(); } catch { /* 上課那一頁已經關了 */ }
    window.close();
    setTimeout(() => { location.href = './class.html'; }, 300);
  };

  const chapters = [];
  guide.steps.forEach((frame, i) => {
    if (i > 0 && frame.chapter === guide.steps[i-1].chapter) chapters.at(-1).end = i + 1;
    else chapters.push({ name:frame.chapter, start:i+1, end:i+1 });
  });
  $('step-menu').innerHTML = '<option value="intro">成品總覽</option>' + chapters.map(({name,start,end}) =>
    '<optgroup label="' + esc(name) + '">' + guide.steps.slice(start-1,end).map((frame,i) =>
      '<option value="' + (start+i) + '">' + (start+i) + ' · ' + esc(frame.title) + '</option>').join('') + '</optgroup>').join('') +
    '<option value="done">完成作品</option>';

  let view, step = 1, tab = 'model', preferredTab = 'model', lastScene, inventoryReturn = 'intro', sourcePhoto, sourceLabel, orbit;
  const needsPhoto = () => model.id === 'snail' && view === 'step' && step === 7;
  const canvas = $('orbit');
  try {
    if (canvas.getContext('2d')) orbit = new window.BrickOrbit(canvas, window.BrickGeometry[model.id], guide);
  } catch (error) { console.warn('立體示意載入失敗', error); }
  if (!orbit) { tab = 'photo'; $('model-tab').disabled = true; $('model-tab').textContent = '立體示意未能顯示'; }
  function syncControls() {
    const exploded = orbit?.getExploded() || false;
    $('explode').setAttribute('aria-pressed', String(exploded));
    $('explode').textContent = exploded ? '合起來' : view === 'step' ? '分開這一步' : '分解看';
    $('explode').hidden = !orbit?.canExplode();
  }
  canvas.addEventListener('brick-orbit-change', e => {
    const angle = e.detail?.view;
    if (angle) $('angle').value = ['angle','side','top','bottom'].includes(angle) ? angle : 'free';
    syncControls();
  });
  $('angle').onchange = () => orbit?.setView($('angle').value);
  $('look-from').onclick = () => orbit?.setView($('look-from').dataset.angle);
  $('explode').onclick = () => { orbit?.setExploded(!orbit.getExploded()); syncControls(); };
  $('zoom-in').onclick = () => orbit?.zoomBy(1.23);
  $('zoom-out').onclick = () => orbit?.zoomBy(1 / 1.23);
  $('reset').onclick = () => { orbit?.reset(); syncControls(); };

  function showTab(choice) {
    tab = choice === 'model' && orbit ? 'model' : 'photo';
    $('model-tab').setAttribute('aria-pressed',String(tab === 'model'));
    $('photo-tab').setAttribute('aria-pressed',String(tab === 'photo'));
    $('model-pane').hidden = tab !== 'model';
    $('photo-pane').hidden = tab !== 'photo';
    $('look-from').hidden = tab !== 'model' || !$('look-from').dataset.angle;
    $('drag-hint').hidden = tab !== 'model' || !$('look-from').hidden;
  }
  function chooseTab(choice) {
    if (!needsPhoto()) preferredTab = choice;
    showTab(choice);
  }
  $('model-tab').onclick = () => chooseTab('model');
  $('photo-tab').onclick = () => chooseTab('photo');
  $('large-photo').onclick = () => openPhoto(sourcePhoto, sourceLabel);
  function openPhoto(src, label) {
    $('photo-detail').src = src; $('photo-detail').alt = label;
    $('photo-caption').textContent = label;
    $('photo-scroll').classList.remove('big');
    $('photo-size').textContent = '放大兩倍'; $('photo-size').setAttribute('aria-pressed','false');
    $('lightbox').showModal(); $('close-dialog').focus();
  }
  $('photo-size').onclick = () => {
    const big = $('photo-scroll').classList.toggle('big');
    $('photo-size').textContent = big ? '符合畫面' : '放大兩倍';
    $('photo-size').setAttribute('aria-pressed',String(big));
  };
  $('close-dialog').onclick = () => $('lightbox').close();
  $('lightbox').onclick = e => { if (e.target === $('lightbox')) $('lightbox').close(); };
  function reference(caption) {
    return '<button class="reference" data-act="reference"><img alt="" src="' + sourcePhoto + '"><span><b>' +
      esc(caption) + '</b><small>' + (view === 'step' ? '放大對照卡榫與方向' : '放大看實物細節') + '</small></span></button>';
  }
  function partRack(ids) {
    return '<div class="part-rack">' + ids.map(id => '<button class="part" data-part="' + id +
      '" aria-label="放大 ' + id + ' 號零件照片"><img src="' + partImage(id) + '" alt=""><span>' + id + '</span></button>').join('') + '</div>';
  }
  function renderIntro() {
    const lead = model.id === 'snail' ? '先拼出頭和尾巴，最後把另外組好的棕色殼裝上背。' :
      '從尾端拼到頭部。兩片翅膀先在桌上拼好，再接到背上。';
    return '<p class="lead">' + lead + '</p><div class="start-actions"><button class="primary bp-start" data-act="next">開始組裝</button></div>' +
      '<div class="intro-chapters">' + chapters.map(ch => '<button class="chapter-link" data-jump="' + ch.start + '">' +
        esc(ch.name) + '<small>第 ' + ch.start + '–' + ch.end + ' 步</small></button>').join('') + '</div>' + reference('成品實拍');
  }
  function renderStep() {
    const row = model.steps[step-1], frame = guide.steps[step-1];
    const take = row.take.length ? '<div><h2>' + (model.id === 'snail' && [7,10].includes(step) ? '依實物形狀核對零件' : '這一步的零件') +
      '</h2>' + partRack(row.take) + '</div>' : '';
    return take + '<div class="checkpoint"><h2>動手做，再對照</h2><p class="lead">' + esc(frame.checkpoint) + '</p></div>' +
      reference('第 ' + step + ' 步實拍') +
      (frame.note || row.check ? '<details class="teacher-note"' + (model.id === 'snail' && [7,10].includes(step) ? ' open' : '') +
        '><summary>老師備註</summary><p>' + esc(frame.note || row.check) + '</p></details>' : '');
  }
  // 先做完的孩子拿著作品，和真的動物比一比。
  const compare = {
    snail: ['這隻積木蝸牛的眼睛在臉上。真的蝸牛，眼睛長在哪裡？', '在長觸角的最頂端。真的蝸牛有四根觸角，短的那一對用來聞味道和探路。'],
    mosquito: ['數一數翅膀。會飛的昆蟲大多有四片，蚊子有幾片？', '兩片。後面那一對變成小小的平衡棒，幫牠飛得穩。'],
  };
  function renderDone() {
    const [ask, answer] = compare[model.id];
    return '<p class="lead">' + size + ' 個步驟、' + model.partCount + ' 個零件，' + esc(model.title) + '組好了！</p>' +
      '<div class="compare"><h2>和真的比一比</h2><p class="lead">' + esc(ask) + '</p><details><summary>想好了，看答案</summary><p class="lead">' + esc(answer) + '</p></details></div>' +
      '<div class="checkpoint"><h2>作品小知識</h2><p>' + esc(model.fact) + '</p></div>' + reference('和完成品比一比') +
      '<div class="start-actions"><button class="primary" data-act="restart">再組一次</button></div>';
  }
  function renderInventory() {
    const first = id => model.steps.findIndex(row => row.take.includes(id) || row.use.includes(id)) + 1;
    $('inventory').innerHTML = '<div class="inventory-top"><p>點選零件，回到第一次需要它的步驟。</p><button data-act="resume">回到組裝</button></div>' +
      '<div class="parts-grid">' + parts.map(id => {
        const n = first(id);
        return '<button class="part-card" ' + (n ? 'data-jump="' + n + '"' : 'disabled') + '><img src="' + partImage(id) +
          '" alt=""><strong>' + id + ' 號</strong><small>' + (n ? '第 ' + n + ' 步' : '本款步驟未用') + '</small></button>';
      }).join('') + '</div>' + model.partChecks.map(c => '<p>' + esc(c) + '</p>').join('') +
      '<img class="inventory-photo" src="' + images[model.gridImage] + '" alt="材料包的原始排列照片">';
  }
  function render() {
    const isStep = view === 'step', isParts = view === 'parts', done = view === 'done';
    const frame = guide.steps[step-1];
    $('heading').textContent = isParts ? '零件一覽' : isStep ? frame.title : model.title + (done ? '完成了' : '組裝');
    $('eyeline').textContent = isStep ? model.title + '　/　' + frame.chapter + '　·　第 ' + step + ' 步' :
      isParts ? model.title : model.lesson + '　/　' + size + ' 步 · ' + model.partCount + ' 件';
    $('jump-label').hidden = !isStep;
    $('step-menu').value = isStep ? String(step) : view;
    $('desk').hidden = isParts; $('inventory').hidden = !isParts; $('step-nav').hidden = !isStep;
    $('parts-open').textContent = isParts ? '回到組裝' : '零件一覽';
    if (isParts) { renderInventory(); return; }
    sourcePhoto = images[isStep ? model.steps[step-1].img : done ? model.finalImage : model.doneImage];
    sourceLabel = model.title + (isStep ? '第 ' + step + ' 步實物照片' : '完成照片');
    $('stage-photo').src = sourcePhoto; $('stage-photo').alt = sourceLabel;
    const shortcut = isStep && (model.id === 'mosquito'
      ? ({6:['top','從上方看兩片翅'],7:['bottom','從底面數六隻腳']})[step]
      : ({11:['side','從側面看尾巴'],16:['side','從側面看殼']})[step]);
    delete $('look-from').dataset.angle;
    if (shortcut) { $('look-from').dataset.angle = shortcut[0]; $('look-from').textContent = shortcut[1]; }
    $('instruction').innerHTML = isStep ? renderStep() : done ? renderDone() : renderIntro();
    $('step-nav').innerHTML = isStep ? '<button data-act="prev">上一步</button><div class="step-count">' + step + ' / ' + size +
      '<span class="progress-strip"><i style="width:' + (step/size*100) + '%"></i></span></div><button class="primary" data-act="next">' +
      (step === size ? '完成作品' : '下一步') + '</button>' : '';
    const scene = isStep ? 'step-' + step : view;
    showTab(scene === lastScene ? tab : needsPhoto() ? 'photo' : preferredTab);
    lastScene = scene;
    orbit?.setStep(isStep ? step : size+1);
    syncControls();
  }
  function readRoute() {
    const key = location.hash.replace(/^#\/?/, '');
    const m = key.match(/^step-(\d+)$/);
    view = m ? 'step' : ['parts','done'].includes(key) ? key : 'intro';
    if (m) step = Math.max(1,Math.min(size,Number(m[1])));
  }
  function go(nextView, n) {
    if (view === nextView && (nextView !== 'step' || n === step)) return;
    if (nextView === 'parts') inventoryReturn = view || 'intro';
    view = nextView;
    if (typeof n === 'number') step = Math.max(1,Math.min(size,n));
    const hash = view === 'intro' ? '' : '#/' + (view === 'step' ? 'step-' + step : view);
    try { history.replaceState(null,'',location.pathname + location.search + hash); }
    catch { location.hash = hash; }
    render();
    $('heading').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function advance() {
    if (view === 'step' && step === size) go('done');
    else if (view !== 'done') go('step',view === 'step' ? step + 1 : 1);
  }
  function back() {
    if (view === 'parts') go(inventoryReturn);
    else if (view === 'done') go('step',size);
    else if (view === 'step') step > 1 ? go('step',step-1) : go('intro');
  }
  $('parts-open').onclick = () => view === 'parts' ? back() : go('parts');
  $('step-menu').onchange = e => {
    const v = e.target.value;
    if (v === 'intro' || v === 'done') go(v); else go('step', Number(v));
  };
  $('player').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.part) { openPhoto(partImage(Number(b.dataset.part)), b.dataset.part + ' 號零件'); return; }
    if (b.dataset.jump) { go('step', Number(b.dataset.jump)); return; }
    switch (b.dataset.act) {
      case 'next': advance(); break;
      case 'prev': case 'resume': back(); break;
      case 'restart': go('intro'); break;
      case 'reference': openPhoto(sourcePhoto,sourceLabel); break;
    }
  });
  const full = $('fullscreen');
  if (!document.documentElement.requestFullscreen) full.hidden = true;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { full.title = '目前瀏覽器無法進入全螢幕'; }
  };
  document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? '退出全螢幕' : '全螢幕'; });
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || $('lightbox').open || e.target.closest('select,input,textarea,canvas')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.target.closest('button,a,summary'))) { e.preventDefault(); advance(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); back(); }
    else if (e.key === 'Home') { e.preventDefault(); go('intro'); }
    else if (e.key === 'End') { e.preventDefault(); go('step',size); }
    else if (e.key.toLowerCase() === 'f') full.click();
  });
  let touch;
  $('photo-pane').addEventListener('touchstart', e => { touch = e.touches[0]; }, { passive:true });
  $('photo-pane').addEventListener('touchend', e => {
    if (!touch || view !== 'step') return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx)>70 && Math.abs(dx)>Math.abs(dy)*1.7) dx<0 ? advance() : back();
  }, { passive:true });
  window.addEventListener('hashchange', () => { readRoute(); render(); });
  readRoute(); render();
})();
