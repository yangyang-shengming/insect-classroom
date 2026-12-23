// 舊案重查：從破過的案子抽五題混著考。隔天才出現，上次答錯的先考，考完得到一個蟲蟲祕密。
window.RECHECK = (() => {
  'use strict';
  // [堂, 圖片, 問題, 答案]。只有破過那一堂的案子，才會抽到那一堂的祕密。
  const secrets = {
    s01: ['c01', 'a01', '鼠婦住在陸地上，牠用什麼呼吸？', '用很像鰓的構造。所以牠要待在濕濕的地方，不能曬乾。'],
    s02: ['c01', 'a06', '馬陸嚇到的時候會怎麼做？', '把身體捲成一圈，軟軟的腳就藏在裡面。'],
    s03: ['c02', 'a03', '天氣愈暖，蟋蟀叫得愈快，還是愈慢？', '愈快！牠的身體暖了，翅膀就磨得比較快。'],
    s04: ['c02', '蚊子', '公蚊子怎麼找到母蚊子？', '用觸角聽。牠聽得出母蚊子拍翅膀的聲音。'],
    s05: ['c03', '雄蜂', '雄蜂會叮人嗎？', '不會！只有女生的蜜蜂才有針。'],
    s06: ['c03', '工蜂', '蜜蜂不會說話，怎麼告訴同伴花在哪裡？', '跳舞！牠走一個像 8 的路線，說出方向和距離。'],
    s07: ['c04', '白白胖胖的幼蟲', '獨角仙小時候吃什麼？', '吃爛掉的葉子和木頭，吃得白白胖胖。'],
    s08: ['c04', 'a04', '母的獨角仙有沒有大角？', '沒有！只有公的有。公的用角把對手推開。'],
    s09: ['c05', 'a05', '用紫外燈照蠍子，會看到什麼？', '牠的外殼會發出藍綠色的光。'],
    s10: ['c05', 'a06', '馬陸也叫千足蟲，牠真的有一千隻腳嗎？', '幾乎都沒有。大部分的馬陸，腳都不到四百隻。'],
    s11: ['c06', 'amber', '琥珀裡面為什麼會有昆蟲？', '很久很久以前，樹流出黏黏的樹脂，把牠包了起來。'],
    s12: ['c06', 'label', '科學家為什麼要留著以前的標本？', '比一比以前和現在，就知道昆蟲有沒有變少，或是搬家了。'],
    s13: ['c07', '蠶絲', '蠶寶寶長大會變成什麼？', '一種白白的蛾，叫蠶蛾。牠有翅膀，可是飛不起來。'],
    s14: ['c07', '蜂蜜', '蜜蜂做蜂蜜，本來是要給誰吃的？', '給自己家的蜜蜂吃！冬天花很少，就靠存起來的蜂蜜。'],
    s15: ['c08', 'a10', '很多螳螂只有一個耳朵，長在哪裡？', '在胸部下面，靠近後腳的中間。'],
    s16: ['c08', '竹節蟲像一根樹枝', '小竹節蟲斷了一隻腳，還會長回來嗎？', '會慢慢長回來，要脫皮好幾次。所以我們不拉牠的腳。'],
  };
  const list = value => Array.isArray(value) ? value.filter(x => typeof x === 'string') : [];
  // 存檔壞掉或格式不對時，當成第一次玩，不影響偵探章。
  function restore(raw) {
    let data; try { data = JSON.parse(raw); } catch { /* 從頭開始。 */ }
    data = data && typeof data === 'object' ? data : {};
    return { day: String(data.day ?? ''), days: Number.isInteger(data.days) && data.days > 0 ? data.days : 0, last: list(data.last), again: list(data.again),
      found: [...new Set(list(data.found))].filter(id => Object.hasOwn(secrets, id)) };
  }
  // 分組題拆成一張一題，其他題整題出。
  function questions(id, tasks) {
    return tasks.flatMap((t, i) => t.type === 'sound' ? [] : t.type === 'sort'
      ? t.items.map((item, k) => ({ id: [id, i, k].join(':'), task: { ...t, items: [item], yes: item[0] + '，答對了！' } }))
      : [{ id: [id, i].join(':'), task: t }]);
  }
  // 破案當天剛玩過，隔天再考才有用。
  const status = (saved, state, today) => {
    const solved = Object.values(saved).filter(Boolean);
    if (!solved.length) return 'none';
    if (state.day === today) return 'done';
    return solved.some(x => x.date !== today) ? 'ready' : 'tomorrow';
  };
  function draw(cases, solved, state, random = Math.random, count = 5) {
    const shuffle = items => { const a = [...items]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const piles = shuffle(solved).map(id => shuffle(questions(id, cases[id].tasks)));
    // 上次出過的排到後面，題目不夠時才會再用到。
    for (const pile of piles) pile.sort((a, b) => state.last.includes(a.id) - state.last.includes(b.id));
    const chosen = shuffle(piles.flat().filter(q => state.again.includes(q.id))).slice(0, 2);
    for (let pass = 0; chosen.length < count && pass < 20; pass++) for (const pile of piles) {
      const next = pile.find(q => !chosen.includes(q));
      if (next && chosen.length < count) chosen.push(next);
    }
    return shuffle(chosen);
  }
  function finish(state, solved, asked, missed, today, random = Math.random) {
    const left = Object.keys(secrets).filter(id => solved.includes(secrets[id][0]) && !state.found.includes(id));
    const secret = left[Math.floor(random() * left.length)];
    const still = state.again.filter(id => !asked.includes(id));
    return { secret, state: { day: today, days: state.days + 1, last: asked, again: [...missed, ...still].slice(0, 12), found: secret ? [...state.found, secret] : state.found } };
  }
  return { secrets, restore, questions, status, draw, finish };
})();
