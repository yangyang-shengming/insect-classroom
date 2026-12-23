// 八堂投影的圖解。第 1 堂五頁（含開場）；第 2–8 堂各四頁，順序對應 lessons.js 的 concepts。
// title、lead 是給孩子看的短句，act 是全班一起做的動作，art 是 640×480 的圖。
window.SLIDE_ART = (() => {
  'use strict';
  const ink = '#24382d', green = '#5c8f4c', pale = '#dfead5', gold = '#f0be45', brown = '#7a4a24', dark = '#3b2a18', red = '#c4572e', blue = '#6f9fb5', cream = '#fbf6e8';
  const text = (x, y, words, size = 28, fill = ink, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="${anchor}">${words}</text>`;
  const box = (x, y, w, h, fill = cream, stroke = '#d8cfb4') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
  const at = (x, y, scale, body, turn = 0) => `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${turn})">${body}</g>`;
  const line = (d, color = ink, width = 5, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const arrow = (x1, y1, x2, y2, color = red, width = 7) => {
    const a = Math.atan2(y2 - y1, x2 - x1), p = (r, t) => (x2 + r * Math.cos(t)).toFixed(1) + ' ' + (y2 + r * Math.sin(t)).toFixed(1);
    return line(`M${x1} ${y1}L${x2} ${y2}M${p(20, a + 2.55)}L${x2} ${y2}L${p(20, a - 2.55)}`, color, width);
  };
  const photo = (id, x, y, w, h) => `<image href="images/${id}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
  const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="13"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${red}" stroke-width="7"/>`;
  const wave = (x, y, flip = 1, color = red) => [18, 34, 50].map(r => line(`M${x + flip * r * .7} ${y - r * .7}Q${x + flip * r * 1.35} ${y} ${x + flip * r * .7} ${y + r * .7}`, color, 6)).join('');
  const note = (x, y, s = 1, color = red) => at(x, y, s, `<ellipse cx="0" cy="0" rx="13" ry="10" fill="${color}" transform="rotate(-18)"/>${line('M12 -4V-48q22 6 22 24', color, 6)}`);
  const heart = (x, y, s = 1) => at(x, y, s, `<path d="M0 18C-34 -6-20-34 0-16C20-34 34-6 0 18Z" fill="${red}"/>`);
  const flower = (x, y, s = 1, color = '#e58aa4') => at(x, y, s, `${[0, 72, 144, 216, 288].map(d => `<ellipse cx="0" cy="-26" rx="17" ry="24" fill="${color}" stroke="#fff" stroke-width="3" transform="rotate(${d})"/>`).join('')}<circle r="15" fill="${gold}"/>`);
  // 側面的蜜蜂，頭朝右。tail 拉長腹部，eye 放大眼睛。
  const bee = (x, y, s = 1, { tail = 1, eye = 1, flip = 1, wings = true, turn = 0 } = {}) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s}) rotate(${turn})">
    ${wings ? `<g fill="#e3f0f6" stroke="${blue}" stroke-width="3"><ellipse cx="-14" cy="-44" rx="17" ry="33" transform="rotate(-30 -14 -44)"/><ellipse cx="16" cy="-46" rx="15" ry="31" transform="rotate(14 16 -46)"/></g>` : ''}
    <g transform="translate(20 0) scale(${tail} 1) translate(-20 0)"><ellipse cx="-22" cy="4" rx="42" ry="26" fill="${gold}"/>${line('M-44-16q-9 20 0 40M-24-21q-9 25 0 50M-4-19q-8 23 0 45', dark, 11)}</g>
    <ellipse cx="22" cy="0" rx="24" ry="23" fill="#b9812c"/><circle cx="52" cy="2" r="18" fill="${dark}"/><circle cx="56" cy="-3" r="${6 * eye}" fill="#fff"/><circle cx="58" cy="-3" r="${3 * eye}" fill="#111"/>
    ${line('M56-14q4-18 20-20M48-15q-2-20 10-28', dark, 4)}${line('M10 20l-6 20M24 22l2 20M36 18l10 18', dark, 5)}</g>`;
  const larva = (x, y, s = 1) => at(x, y, s, line('M18 20Q-26 26-24-4T14-24', '#b8a77c', 30) + line('M18 20Q-26 26-24-4T14-24', '#fffdf4', 23) + line('M-10 22l3-14M-27 10l13-4M-30-8l14 2M-12-28l4 13', '#d9cba4', 3) + `<circle cx="17" cy="-24" r="10" fill="#c98f3a"/>`);
  const cell = (x, y, r, fill = '#f7d982') => `<polygon points="${[0, 60, 120, 180, 240, 300].map(d => (x + r * Math.cos((d + 30) * Math.PI / 180)).toFixed(1) + ',' + (y + r * Math.sin((d + 30) * Math.PI / 180)).toFixed(1)).join(' ')}" fill="${fill}" stroke="#c98f22" stroke-width="5"/>`;
  const ant = (x, y, s = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})"><ellipse cx="-26" cy="0" rx="20" ry="14" fill="${dark}"/><ellipse cx="2" cy="0" rx="12" ry="9" fill="${dark}"/><circle cx="25" cy="-2" r="12" fill="${dark}"/>${line('M-4 6l-12 18M4 7l1 19M9 5l14 17M30-12q6-14 18-14M24-13q0-14 10-20', dark, 4)}</g>`;
  const thermo = (x, y, level, color) => `<rect x="${x - 15}" y="${y}" width="30" height="190" rx="15" fill="#fff" stroke="${ink}" stroke-width="5"/><circle cx="${x}" cy="${y + 205}" r="30" fill="${color}" stroke="${ink}" stroke-width="5"/><rect x="${x - 7}" y="${y + 180 - level}" width="14" height="${level + 14}" rx="7" fill="${color}"/>`;

  // 從上面看的甲蟲。open 打開鞘翅，horn 畫獨角仙的角，jaw 畫鍬形蟲的大顎。
  const beetle = (x, y, s = 1, { open = false, horn = false, jaw = false, color = '#6b3a22' } = {}) => at(x, y, s, `${line('M-34-8l-34-22-10-22M-38 24l-40 4-16 20M-30 56l-30 24-4 26M34-8l34-22 10-22M38 24l40 4 16 20M30 56l30 24 4 26', dark, 7)}
    ${open ? `<g fill="#e3f0f6" stroke="${blue}" stroke-width="4" opacity=".95"><path d="M-8 0Q-150-6-150 62Q-70 92-8 22Z"/><path d="M8 0Q150-6 150 62Q70 92 8 22Z"/></g><ellipse cy="42" rx="26" ry="52" fill="#a8764c"/><path d="M-6-14Q-70-60-112-34Q-96 20-22 14Z" fill="${color}"/><path d="M6-14Q70-60 112-34Q96 20 22 14Z" fill="${color}"/>`
      : `<ellipse cy="36" rx="46" ry="66" fill="${color}"/>${line('M0-28V102', '#3a1d10', 4)}`}
    <ellipse cy="-34" rx="40" ry="26" fill="#542b18"/><ellipse cy="-62" rx="22" ry="16" fill="${dark}"/>
    ${horn ? line('M0-70V-122M0-122l-24-20M0-122l24-20', dark, 11) : ''}${jaw ? line('M-12-72Q-52-104-22-146M12-72Q52-104 22-146M-32-112l16 4M32-112l-16 4', dark, 10) : ''}`);
  const pupa = (x, y, s = 1) => at(x, y, s, `<path d="M0-54Q34-50 32-6 30 40 0 58-30 40-32-6-34-50 0-54Z" fill="#d79a55" stroke="${brown}" stroke-width="5"/>${line('M-26 12h52M-22 28h44M-14 42h28M-8-52Q-26-20-14 6M8-52Q26-20 14 6', brown, 4)}`);
  const eggs = (x, y, s = 1) => at(x, y, s, [[-26, 8], [0, -10], [26, 8], [0, 26]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="15" ry="19" fill="#fffdf4" stroke="#b8a77c" stroke-width="4"/>`).join(''));
  const spider = (x, y, s = 1) => at(x, y, s, `${line('M-16-16l-46-34-18 26M-20-4l-62-10-16 32M-20 8l-56 26-6 36M-14 16l-38 48 4 34M16-16l46-34 18 26M20-4l62-10 16 32M20 8l56 26 6 36M14 16l38 48-4 34', dark, 7)}<ellipse cy="46" rx="34" ry="40" fill="#7a5a3c"/><ellipse cy="-6" rx="25" ry="24" fill="#5b3f28"/><circle cx="-8" cy="-20" r="4" fill="#fff"/><circle cx="8" cy="-20" r="4" fill="#fff"/>`);
  const tree = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#8d6b4c"/>` + Array.from({ length: Math.floor(w / 34) }, (_, i) => line(`M${x + 20 + i * 34} ${y + 14}q${i % 2 ? 12 : -10} ${h * .3} 0 ${h * .45}t0 ${h * .45}`, '#72543a', 5)).join('');
  const moth = (x, y, s, wing, mark) => at(x, y, s, `<path d="M0-20Q-90-34-104 44-50 60 0 34 50 60 104 44 90-34 0-20Z" fill="${wing}" stroke="${mark}" stroke-width="4"/>${line('M-84 26q30-18 40-44M84 26q-30-18-40-44M-60 40q24-14 34-36M60 40q-24-14-34-36', mark, 5)}<ellipse cy="10" rx="11" ry="38" fill="${mark}"/>${line('M-4-26q-10-18-24-22M4-26q10-18 24-22', mark, 4)}`);
  const stick = (x, y, s = 1, turn = 0) => at(x, y, s, line('M-120 0L110-6', '#6f7d3b', 13) + line('M14-3l-48 50M18-3l-44-48M60-4l-12 54M64-4l-8-52M98-5l32 46M102-5l30-44', '#6f7d3b', 6) + line('M112-8l60-22M112-6l64 6', '#6f7d3b', 4) + `<circle cx="116" cy="-7" r="10" fill="#6f7d3b"/><circle cx="120" cy="-10" r="3" fill="#fff"/>`, turn);
  const tag = (x, y, w, h, rows, size = 26) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fffdf2" stroke="${brown}" stroke-width="5"/>` + rows.map((r, i) => text(x + 22, y + 26 + size * .5 + (i * (h - 30)) / rows.length + 6, r, size, ink, 'start')).join('');
  const step = (n, x, y) => `<circle cx="${x}" cy="${y}" r="24" fill="${green}"/>` + text(x, y + 10, n, 28, '#fff');

  // 蟲蟲偵探的小圖，120×120。名字要和 review.js 的選項、worksheets.js 的圖名一樣，圖只幫忙看懂字，不透露答案。
  const leafy = (x, y, s = 1, turn = 0, fill = '#8dc04a', vein = '#e4eebb') => at(x, y, s, `<path d="M-46 0Q-16-40 46 0Q-16 40-46 0Z" fill="${fill}" stroke="#5d6b2b" stroke-width="3"/>${line('M-58 0H36M-14 0l14-14M-14 0l14 14', vein, 3)}`, turn);
  const soil = (y = 92) => `<rect x="6" y="${y}" width="108" height="${116 - y}" rx="8" fill="#a87b52"/>`;
  const apple = (x, y, s = 1) => at(x, y, s, `<path d="M0-20C-22-36-42-18-36 10S-12 38 0 30 30 38 36 10 22-36 0-20Z" fill="#d9483b"/>${line('M0-20q-2-14 8-22', brown, 6)}<path d="M8-32q12-14 26-2-12 12-26 2Z" fill="${green}"/>`);
  const cards = {
    葉子掉到地上: soil() + leafy(62, 70, .9, 24, '#d99a3f', '#f6e2b8') + line('M34 14q14 8 2 20M84 10q-14 10 0 24', blue, 5),
    鼠婦咬成小碎片: soil() + leafy(52, 48, .9, -14, '#d99a3f', '#f6e2b8') + '<circle cx="78" cy="30" r="13" fill="#fff"/><circle cx="70" cy="62" r="10" fill="#fff"/><circle cx="34" cy="64" r="8" fill="#fff"/>' + [[24, 88], [46, 92], [68, 86], [92, 90]].map(([x, y]) => `<path d="M${x} ${y}l9-8 6 9z" fill="#d99a3f" stroke="#5d6b2b" stroke-width="2"/>`).join(''),
    真菌和細菌繼續分解: soil() + [[40, 88, 1], [74, 90, .75], [94, 90, .5]].map(([x, y, s]) => at(x, y, s, `<rect x="-7" y="-34" width="14" height="36" rx="6" fill="#f3e6cc" stroke="${brown}" stroke-width="3"/><path d="M-28-30Q-22-64 0-64T28-30Z" fill="#c08a4e" stroke="${brown}" stroke-width="3"/>${line('M-14-46q6-8 14-9', '#e6c493', 4)}`)).join(''),
    樹根吸收養分: `<circle cx="60" cy="28" r="25" fill="${green}"/><rect x="52" y="44" width="16" height="30" fill="#8d6b4c"/>` + soil(70) + line('M60 70V104M60 78Q40 82 28 106M60 78Q80 82 92 106', '#f3dcc0', 6) + arrow(42, 100, 50, 82, gold, 4) + arrow(80, 100, 70, 82, gold, 4),
    公蟬: at(60, 62, .86, `<ellipse rx="22" ry="44" cy="4" fill="#5f7d4b"/><circle cy="-42" r="19" fill="#456136"/><circle cx="-18" cy="-47" r="7" fill="${red}"/><circle cx="18" cy="-47" r="7" fill="${red}"/><path d="M-10-22Q-54 10-40 62-14 50-6-12Z" fill="#e3f0f6" stroke="${blue}" stroke-width="3" opacity=".92"/><path d="M10-22Q54 10 40 62 14 50 6-12Z" fill="#e3f0f6" stroke="${blue}" stroke-width="3" opacity=".92"/>`),
    蚊子: at(58, 60, .9, `<g fill="#e3f0f6" stroke="${blue}" stroke-width="3"><ellipse cx="-14" cy="-26" rx="9" ry="30" transform="rotate(-44 -14 -26)"/><ellipse cx="6" cy="-30" rx="9" ry="30" transform="rotate(-8 6 -30)"/></g><ellipse cx="-20" cy="12" rx="32" ry="8" fill="#6d6259" transform="rotate(-14 -20 12)"/><circle cx="12" cy="2" r="13" fill="${dark}"/><circle cx="31" cy="4" r="8" fill="${dark}"/>${line('M37 9l22 22M8 12l-8 20-14 22M14 14l4 22-6 20M20 12l14 18 0 24', dark, 3)}`),
    飛行的蜜蜂: bee(54, 74, .68) + line('M6 40h18M2 58h14M8 100h20', blue, 4),
    蜂后: bee(50, 72, .62, { tail: 1.5 }), 工蜂: bee(54, 74, .66), 雄蜂: bee(54, 74, .76, { eye: 1.9 }),
    產很多很多卵: [[34, 34], [62, 26], [90, 36], [26, 62], [54, 56], [82, 64], [40, 90], [70, 92], [98, 92]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="15" fill="#fffdf4" stroke="#b8a77c" stroke-width="3" transform="rotate(12 ${x} ${y})"/>`).join(''),
    採花蜜: flower(60, 48, 1.05) + line('M60 84V116M60 104q22-18 34 0', green, 7),
    餵幼蟲吃東西: larva(54, 68, 1.2) + `<path d="M94 14q-15 21 0 28q15-7 0-28Z" fill="${gold}" stroke="#c98f22" stroke-width="3"/>`,
    當寶寶的爸爸: heart(60, 40, 1.5) + larva(60, 96, .62),
    打掃巢房: cell(38, 76, 28) + cell(86, 76, 28) + line('M92 12L64 50', brown, 7) + `<path d="M54 44l20 14-14 26-26-20Z" fill="${gold}" stroke="${brown}" stroke-width="3"/>`,
    餵幼蟲: cell(60, 62, 50) + larva(58, 66, .9),
    在門口守衛: `<path d="M10 112V56Q10 10 60 10T110 56V112Z" fill="#c9954f"/><path d="M34 112V72Q34 46 60 46T86 72V112Z" fill="${dark}"/>` + bee(56, 98, .5),
    飛出去採蜜: bee(38, 46, .5) + flower(88, 78, .8) + line('M10 96q24 14 44-12', red, 4, 'stroke-dasharray="2 9"'),
    聞到同伴留下的氣味: line('M4 84Q40 52 70 80T118 66', '#e3cfa4', 22) + ant(34, 66, .62) + ant(88, 66, .62) + line('M20 34q7-9 0-18M42 34q7-9 0-18M64 34q7-9 0-18', '#9b7bb0', 4),
    蟻后用喊的叫大家排隊: ant(40, 78, .95) + wave(72, 66, .8) + `<path d="M52 64l2-20 8 10 6-14 6 14 9-9 0 20Z" fill="${gold}" stroke="#b57a17" stroke-width="3"/>`,
    地上有畫線: soil(20).replace('#a87b52', '#dcd6cb') + line('M14 92Q50 40 106 46', '#fff', 11) + ant(46, 92, .6),
    卵: eggs(60, 52, 1.35), 白白胖胖的幼蟲: larva(62, 62, 1.32), 不吃不走的蛹: pupa(60, 60, .92), 有盔甲的成蟲: beetle(60, 62, .48, { horn: true }),
    鍬形蟲前面的大夾子: beetle(60, 70, .44, { jaw: true, color: '#3f3029' }),
    會一開一合: line('M44 78L88 14M76 78L32 14', '#8a979d', 9) + `<circle cx="38" cy="92" r="15" fill="none" stroke="${red}" stroke-width="8"/><circle cx="82" cy="92" r="15" fill="none" stroke="${red}" stroke-width="8"/><circle cx="60" cy="54" r="5" fill="${ink}"/>`,
    是嘴巴的一部分: `<circle cx="60" cy="60" r="50" fill="#f6cf8d"/><circle cx="42" cy="44" r="6" fill="${dark}"/><circle cx="78" cy="44" r="6" fill="${dark}"/><path d="M30 66H90Q86 98 60 98T30 66Z" fill="#8c2f24"/><path d="M36 66H84V75H36Z" fill="#fff"/>`,
    '脫掉舊外套，再等新的變硬': at(36, 66, .56, `<ellipse rx="42" ry="72" fill="none" stroke="#b8a77c" stroke-width="8" stroke-dasharray="12 9"/>`) + at(82, 60, .56, `<ellipse rx="48" ry="82" fill="#f3dcc0" stroke="#d9a873" stroke-width="7"/>${line('M-46-22h92M-48 8h96M-42 38h84', '#d9a873', 6)}`),
    硬外套會自己變大: at(30, 72, .34, `<ellipse rx="48" ry="80" fill="#8a5a38" stroke="${dark}" stroke-width="12"/>`) + arrow(50, 66, 66, 62, red, 5) + at(92, 60, .5, `<ellipse rx="48" ry="88" fill="#8a5a38" stroke="${dark}" stroke-width="9"/>${line('M-46-22h92M-48 8h96M-42 38h84', dark, 7)}`),
    一輩子都不長大: [30, 90].map(x => at(x, 60, .38, `<ellipse rx="48" ry="80" fill="#8a5a38" stroke="${dark}" stroke-width="11"/>${line('M-46-22h92M-48 8h96M-42 38h84', dark, 8)}`)).join('') + line('M54 52h12M54 66h12', red, 5),
    '寫下哪天、在哪裡找到': `<rect x="14" y="18" width="78" height="86" rx="7" fill="#fffdf2" stroke="${brown}" stroke-width="5"/>` + line('M28 42h50M28 60h50M28 78h28', '#b9ae90', 5) + line('M108 34L74 88', red, 9),
    放進潮濕的盒子變軟: `<rect x="12" y="44" width="96" height="58" rx="9" fill="#dcecf1" stroke="${blue}" stroke-width="5"/>` + beetle(60, 76, .24) + [26, 94].map(x => `<path d="M${x} 56q-10 16 0 22q10-6 0-22Z" fill="${blue}"/>`).join('') + line('M8 32h104', blue, 9),
    '擺好姿勢，固定住': `<rect x="10" y="90" width="100" height="18" rx="5" fill="#d9c48f"/>` + beetle(60, 50, .42) + [34, 86].map(x => line(`M${x} 14v78`, '#8d8d8d', 4) + `<circle cx="${x}" cy="12" r="6" fill="${red}"/>`).join(''),
    '慢慢乾燥，裝進盒子': `<rect x="10" y="14" width="100" height="92" rx="7" fill="${cream}" stroke="${brown}" stroke-width="8"/>` + beetle(46, 54, .36) + `<rect x="62" y="72" width="38" height="24" fill="#fffdf2" stroke="${brown}" stroke-width="3"/>` + line('M69 80h24M69 88h16', '#b9ae90', 3),
    飛到花上找食物: flower(82, 74, .9) + bee(38, 48, .52),
    花粉沾到身上: bee(56, 76, .74) + [[22, 66], [36, 96], [50, 62], [62, 98], [72, 70], [14, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffe57a" stroke="#c98f22" stroke-width="2"/>`).join(''),
    飛到另一朵花: flower(20, 88, .46) + bee(56, 52, .46) + flower(98, 84, .56, '#a98bd0') + line('M24 60q4-14 12-18M78 52q12 2 18 12', red, 4, 'stroke-dasharray="2 8"'),
    花慢慢變成果實: flower(26, 64, .58) + arrow(48, 64, 62, 64, red, 5) + apple(90, 66, .68),
    蘋果: apple(60, 66, 1.25),
    玉米: `<path d="M60 8Q88 26 84 72 80 104 60 108 40 104 36 72 32 26 60 8Z" fill="${gold}" stroke="#c98f22" stroke-width="4"/>` + line('M48 26v70M60 14v88M72 26v70M40 40h40M38 56h44M38 72h44M42 88h36', '#c98f22', 2.5) + `<path d="M58 114Q14 96 24 48 46 66 58 114ZM62 114Q106 96 96 48 74 66 62 114Z" fill="${green}"/>`,
    南瓜: `<g fill="#e88a35" stroke="#b7601c" stroke-width="4"><ellipse cx="30" cy="70" rx="23" ry="33"/><ellipse cx="90" cy="70" rx="23" ry="33"/><ellipse cx="46" cy="70" rx="23" ry="37"/><ellipse cx="74" cy="70" rx="23" ry="37"/><ellipse cx="60" cy="70" rx="17" ry="38"/></g>` + line('M60 34q-2-16 12-22', green, 10),
    稻米: line('M58 116Q52 70 72 22M58 116Q36 92 18 90M58 116Q82 96 106 100', green, 5) + [[72, 20, 10], [82, 34, 40], [60, 34, -30], [80, 50, 40], [56, 50, -30], [74, 66, 40], [51, 66, -30], [70, 80, 40]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="11" fill="#e6c464" stroke="#b38e2d" stroke-width="2" transform="rotate(${r} ${x} ${y})"/>`).join(''),
    蠶絲: `<ellipse cx="56" cy="64" rx="46" ry="28" fill="#fffdf4" stroke="#cdbb8a" stroke-width="5"/>` + line('M22 54q34 18 70 0M20 70q40 20 74 2M98 52q18-10 12-34', '#cdbb8a', 4),
    棉花: line('M60 118V84M60 96l-24 10M60 96l24 10', brown, 6) + '<g fill="#fff" stroke="#c9ced1" stroke-width="3"><circle cx="38" cy="58" r="21"/><circle cx="82" cy="58" r="21"/><circle cx="60" cy="38" r="23"/><circle cx="60" cy="68" r="21"/></g>',
    蜂蜜: `<rect x="24" y="34" width="72" height="76" rx="15" fill="${gold}" stroke="#b57a17" stroke-width="5"/><rect x="20" y="16" width="80" height="22" rx="6" fill="${brown}"/><rect x="36" y="58" width="48" height="30" rx="5" fill="#fffdf2"/>` + cell(60, 73, 10),
    羊毛: '<g fill="#fff" stroke="#c9ced1" stroke-width="3"><circle cx="34" cy="50" r="19"/><circle cx="54" cy="38" r="19"/><circle cx="76" cy="44" r="19"/><circle cx="40" cy="72" r="19"/><circle cx="66" cy="74" r="19"/><circle cx="56" cy="56" r="20" stroke="none"/></g>' + `<ellipse cx="96" cy="56" rx="14" ry="19" fill="${dark}"/><circle cx="99" cy="50" r="3" fill="#fff"/>` + line('M40 90v20M66 92v18', dark, 7),
    蛾的顏色跟樹皮一樣: tree(4, 4, 112, 112) + moth(60, 56, .5, '#8a6849', '#6b4e36'),
    竹節蟲像一根樹枝: line('M4 104Q60 84 116 98', '#7a6a3f', 9) + stick(54, 62, .46, -8),
    胡蜂的黃黑條紋: at(64, 72, .66, `<g fill="#e8d3a6" stroke="${brown}" stroke-width="3"><ellipse cx="-20" cy="-34" rx="13" ry="44" transform="rotate(-50 -20 -34)"/><ellipse cx="-2" cy="-38" rx="13" ry="44" transform="rotate(-22 -2 -38)"/></g><path d="M-92 14Q-60-24-14-2Q-10 12-20 20-62 34-92 14Z" fill="${gold}"/>${line('M-66-4q-6 14 0 28M-46-9q-6 18 0 34M-28-7q-4 14 0 28', dark, 9)}<ellipse cx="14" cy="4" rx="26" ry="20" fill="${dark}"/><circle cx="50" cy="2" r="16" fill="${gold}"/><ellipse cx="54" cy="-2" rx="6" ry="9" fill="${dark}"/>${line('M52-12q6-18 24-20M4 22l-8 24M18 22l4 24M30 20l14 20', dark, 4)}`)
  };
  for (const key in cards) cards[key] = `<svg viewBox="0 0 120 120" aria-hidden="true">${cards[key]}</svg>`;
  // 偵探章上的圖，畫布是 100×100。
  Object.assign(cards, {
    bee: '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#dfeef5" stroke="#6d8b99" stroke-width="2"><ellipse cx="38" cy="32" rx="13" ry="22" transform="rotate(-28 38 32)"/><ellipse cx="60" cy="30" rx="12" ry="21" transform="rotate(16 60 30)"/></g><ellipse cx="48" cy="60" rx="31" ry="20" fill="#f0be45"/><path d="M38 42q-6 18 0 36M52 40q-6 20 0 40M66 44q-5 16 0 31" stroke="#3b2a12" stroke-width="8" fill="none"/><circle cx="82" cy="56" r="12" fill="#3b2a12"/><circle cx="86" cy="53" r="3" fill="#fff"/><path d="M86 45q4-10 10-9M80 44q0-11 7-14" stroke="#3b2a12" stroke-width="3" fill="none"/></svg>',
    amber: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8c26 0 38 22 36 44S68 92 48 92 14 74 14 50 26 8 50 8Z" fill="#f0b23c" stroke="#a8691a" stroke-width="3"/><path d="M28 30q8-12 22-13" stroke="#fff3c9" stroke-width="5" fill="none" stroke-linecap="round"/><g stroke="#4a2c10" stroke-width="2.500" fill="none" stroke-linecap="round"><path d="M44 50 30 42M43 56H28M44 62l-12 9M58 50l13-8M59 56h14M58 62l12 9M47 40q-4-7-10-8M55 40q4-7 10-8"/></g><g fill="#4a2c10"><circle cx="51" cy="42" r="5.500"/><ellipse cx="51" cy="54" rx="6" ry="8"/><ellipse cx="51" cy="70" rx="8" ry="11"/></g></svg>',
    label: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="24" width="76" height="54" rx="4" fill="#fffdf2" stroke="#7b6b4c" stroke-width="4"/><path d="M24 40h34M24 52h50M24 64h26" stroke="#7b6b4c" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="38" r="5" fill="#a4431c"/></svg>'
  });

  return {
    cards,
    c01: [
      { title: '樹下的落葉去了哪裡？', lead: '樹每天都在掉葉子，公園卻沒有被葉子埋起來。', act: '跟旁邊的人說一個答案，等一下看誰猜對。',
        alt: '一棵正在掉葉子的樹，樹下有一堆落葉和一個問號',
        art: `<rect x="0" y="400" width="640" height="80" fill="#a87b52"/>` + tree(150, 190, 70, 214) + `<g fill="${green}"><circle cx="186" cy="110" r="92"/><circle cx="100" cy="160" r="62"/><circle cx="272" cy="160" r="62"/></g>`
          + [[330, 210, 1.1, 30], [410, 130, 1, -30], [360, 310, 1.1, 60]].map(([x, y, s, r]) => leafy(x, y, s, r, '#d99a3f', '#f6e2b8')).join('') + line('M300 170q14 18 0 36M440 170q-14 20 4 40M330 262q14 12 4 28', blue, 6)
          + [[330, 392, 8], [410, 380, -14], [490, 394, 10], [560, 384, -8], [450, 408, 4]].map(([x, y, r]) => leafy(x, y, 1.15, r, '#c4822e', '#f6e2b8')).join('') + text(530, 270, '?', 170, red) },
      { title: '第一位清道夫：鼠婦', lead: '鼠婦、馬陸吃枯掉的葉子，把一片葉子咬成很多小碎片。', act: '雙手當嘴巴，把一張紙慢慢「咬」成小碎片。',
        alt: '鼠婦旁邊有一片被咬出洞的落葉和許多碎片',
        art: photo('a01', 20, 40, 360, 210) + leafy(470, 150, 2.7, -16, '#d99a3f', '#f6e2b8') + [[540, 116, 26], [500, 190, 20], [420, 206, 16]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbf6e8"/>`).join('') + arrow(330, 268, 330, 330)
          + [[90, 370], [160, 392], [230, 366], [300, 396], [370, 370], [440, 392], [510, 366], [575, 390]].map(([x, y], i) => at(x, y, 1.5, `<path d="M-14 8L2-12 16 6Z" fill="#d99a3f" stroke="#5d6b2b" stroke-width="2"/>`, i * 47)).join('') + text(320, 456, '葉子變小了，還沒有消失', 32, red) },
      { title: '第二位清道夫：真菌和細菌', lead: '碎片上住著真菌和細菌。它們把碎片分解成更小的養分。', act: '伸出手指當菌絲，慢慢長到同伴的手邊。',
        alt: '碎葉上長出小菇和白色菌絲，放大鏡裡看到細菌',
        art: `<rect x="0" y="330" width="640" height="150" fill="#a87b52"/>` + leafy(190, 330, 3, -6, '#b57a35', '#e8cf9f') + [[120, 316, 1.3], [200, 306, 1.7], [270, 320, 1.1]].map(([x, y, s]) => at(x, y, s, `<rect x="-7" y="-34" width="14" height="36" rx="6" fill="#f3e6cc" stroke="${brown}" stroke-width="3"/><path d="M-28-30Q-22-64 0-64T28-30Z" fill="#c08a4e" stroke="${brown}" stroke-width="3"/>${line('M-14-46q6-8 14-9', '#e6c493', 4)}`)).join('')
          + line('M120 330q-30 40-80 46M200 330q-10 60-50 100M200 330q30 60 90 80M270 330q40 40 100 40M150 400q-40 20-60 50M250 390q10 40 0 66', '#fffdf2', 5)
          + `<circle cx="480" cy="180" r="120" fill="#eef5f7" stroke="${ink}" stroke-width="14"/>` + line('M566 266l54 62', ink, 26) + [[430, 130, 20], [500, 110, -30], [540, 180, 60], [470, 200, 10], [420, 220, -50], [510, 240, 30]].map(([x, y, r]) => `<rect x="${x - 22}" y="${y - 10}" width="44" height="20" rx="10" fill="#7fae5a" stroke="#4d7c2b" stroke-width="3" transform="rotate(${r} ${x} ${y})"/>`).join('') + text(196, 176, '真菌', 40, brown) + text(480, 44, '細菌，要放大才看得到', 28, green) + text(490, 440, '白色細絲叫菌絲', 28, '#fff') },
      { title: '養分回到大樹', lead: '分解出來的養分留在土裡，樹根再吸收，長出新的葉子。', act: '四個人各演一步，站成一圈，一個接一個動起來。',
        alt: '葉子掉到地上、鼠婦咬碎、真菌和細菌分解、樹根吸收養分，四步繞成一圈',
        art: [[165, 120, '葉子掉到地上', '葉子掉到地上'], [475, 120, '鼠婦咬成小碎片', '鼠婦咬碎'], [475, 360, '真菌和細菌繼續分解', '真菌、細菌分解'], [165, 360, '樹根吸收養分', '樹根吸收養分']].map(([x, y, card, n], i) => box(x - 145, y - 108, 290, 216) + cards[card].replace('<svg', `<svg x="${x - 72}" y="${y - 100}" width="144" height="144"`) + step(i + 1, x - 112, y - 74) + text(x, y + 88, n, 28)).join('')
          + arrow(292, 120, 348, 120) + arrow(600, 210, 600, 270) + arrow(348, 360, 292, 360) + arrow(40, 270, 40, 210) },
      { title: '鼠婦是昆蟲嗎？', lead: '不是。昆蟲有三對腳，鼠婦有七對腳，牠是蝦子和螃蟹的親戚。', act: '先舉手投票，再一起把腳一對一對數出來。',
        alt: '左邊是有三對腳的甲蟲，右邊是有七對腳的鼠婦',
        art: box(14, 30, 290, 420) + box(316, 30, 310, 420) + beetle(159, 170, 1.15) + text(159, 360, '甲蟲：三對腳', 34) + text(159, 412, '是昆蟲', 34, green) + photo('a01', 326, 90, 290, 190) + text(471, 360, '鼠婦：七對腳', 34) + text(471, 412, '不是昆蟲', 34, red) }
    ],
    c02: [
      { title: '唱歌是在說話', lead: '有的在找女朋友，有的在說「這裡是我的」。唱歌的多半是男生。', act: '猜猜看：牠現在想說什麼？',
        alt: '蟋蟀唱歌的三種意思：找伴、趕走對手、警告危險',
        art: photo('a02', 20, 190, 380, 280) + box(30, 20, 180, 130) + heart(68, 86, 1) + text(146, 95, '來找我', 27)
          + box(230, 20, 180, 130) + line('M262 112V48h42l-10 15 10 15h-42', red, 7) + text(356, 95, '我的', 30) + box(430, 90, 190, 130) + text(470, 178, '!', 82, red) + text(550, 165, '有危險', 27)
          + line('M130 158l20 40M320 158l-18 40M450 228l-60 34', '#b9ae90', 5) },
      { title: '三種發聲的方法', lead: '蟋蟀磨翅膀，蟬振動肚子的發音器，蚊子拍翅膀。', act: '全班一起做三個動作，再配上聲音。',
        alt: '三種發聲方法：兩片翅膀互相磨、肚子兩旁振動、翅膀快速拍動',
        art: box(14, 60, 196, 360) + box(222, 60, 196, 360) + box(430, 60, 196, 360)
          + `<g transform="translate(112 190)"><path d="M-62 34Q-44-52 34-58Q28 22-62 34Z" fill="#c9b184" stroke="${brown}" stroke-width="5"/><path d="M62 52Q36-34-36-34Q-22 44 62 52Z" fill="#e2d1a9" stroke="${brown}" stroke-width="5"/>${line('M-26 6l52 22M-18-6l52 22', brown, 3)}</g>` + arrow(76, 290, 40, 290) + arrow(148, 290, 184, 290) + line('M76 290h72', red, 7)
          + `<g transform="translate(320 190)"><ellipse rx="30" ry="66" cy="8" fill="#5f7d4b"/><circle cy="-62" r="25" fill="#456136"/><circle cx="-23" cy="-70" r="9" fill="${red}"/><circle cx="23" cy="-70" r="9" fill="${red}"/>${line('M-24 28h48M-20 48h40', '#456136', 5)}<ellipse cx="-24" cy="4" rx="8" ry="15" fill="${gold}"/><ellipse cx="24" cy="4" rx="8" ry="15" fill="${gold}"/></g>` + wave(346, 196, 1) + wave(294, 196, -1)
          + `<g transform="translate(528 200)"><g fill="#e3f0f6" stroke="${blue}" stroke-width="4"><ellipse cx="-6" cy="-52" rx="15" ry="52" transform="rotate(-24)"/><ellipse cx="6" cy="-52" rx="15" ry="52" transform="rotate(24)"/></g><ellipse cx="0" cy="14" rx="11" ry="42" fill="${dark}"/><circle cy="-34" r="13" fill="${dark}"/>${line('M0-46v-30M-10-14l-44-6-18 24M10-14l44-6 18 24M-10 0l-42 22-8 40M10 0l42 22 8 40M-8 22l-28 26-2 34M8 22l28 26 2 34', dark, 4)}${line('M-5-45q-6-16-24-20M5-45q6-16 24-20M-12-55l-8 4M-19-61l-5 7M-13-56l3-9M-20-62l1-9M12-55l8 4M19-61l5 7M13-56l-3-9M20-62l-1-9', dark, 2.5)}</g>` + line('M456 92q-14 22-8 46M600 92q14 22 8 46', blue, 5)
          + text(112, 360, '磨', 44, red) + text(320, 360, '振', 44, red) + text(528, 360, '拍', 44, red) + text(112, 402, '蟋蟀') + text(320, 402, '蟬') + text(528, 402, '蚊子') },
      { title: '耳朵藏在前腳上', lead: '蟋蟀用前腳聽聲音。公蚊子用毛茸茸的觸角感覺聲音。', act: '指一指你的耳朵，再指一指蟋蟀的耳朵。',
        alt: '蟋蟀的照片，圓圈標出前腳上的耳朵', art: photo('a02', 30, 40, 580, 400) + `<circle cx="529" cy="305" r="36" fill="none" stroke="${red}" stroke-width="7"/>` + text(529, 392, '耳朵', 36, red) },
      { title: '天氣暖，唱得快', lead: '天氣冷的時候，蟋蟀唱得比較慢。', act: '老師說「冷」就慢慢拍手，說「暖」就快快拍手。',
        alt: '兩支溫度計，冷的旁邊音符少，暖的旁邊音符多',
        art: box(20, 30, 290, 420, '#e8f1f5', '#bcd2dc') + box(330, 30, 290, 420, '#fcebd3', '#e8c795') + thermo(88, 100, 50, blue) + thermo(398, 100, 140, red)
          + note(200, 170, 1.4, blue) + note(230, 290, 1.4, blue) + [[480, 130], [555, 150], [490, 215], [570, 235], [480, 300], [560, 320]].map(([x, y]) => note(x, y, 1.15)).join('') + text(215, 420, '冷・慢', 38, '#3f6b80') + text(520, 420, '暖・快', 38, red) }
    ],
    c03: [
      { title: '住在一起還不夠', lead: '一起照顧寶寶、有的負責生有的負責做事、好幾代住在一起，才是社會性昆蟲。', act: '三個條件用三根手指，一起說一次。',
        alt: '社會性昆蟲的三個條件',
        art: [20, 170, 320].map((y, i) => box(20, y, 600, 134)).join('') + [92, 242, 392].map((y, i) => `<circle cx="72" cy="${y - 5}" r="30" fill="${green}"/>` + text(72, y + 7, i + 1, 34, '#fff')).join('')
          + bee(186, 96, .8) + larva(286, 98, 1.05) + text(468, 100, '一起照顧寶寶', 33)
          + bee(196, 246, .7, { tail: 1.5 }) + bee(300, 250, .55) + text(478, 234, '有的負責生', 31) + text(478, 274, '有的負責做事', 31)
          + bee(196, 398, .62, { tail: 1.5 }) + bee(280, 402, .52) + larva(344, 404, .66) + text(488, 384, '好幾代同住', 33) + text(488, 424, '媽媽、姊姊、寶寶', 26, brown) },
      { title: '蜜蜂一家人', lead: '蜂后生寶寶，工蜂姊妹做事，雄蜂負責當爸爸。', act: '老師說工作，你說是誰做的。',
        alt: '蜂后肚子長，工蜂比較小，雄蜂眼睛大',
        art: box(14, 40, 196, 400) + box(222, 40, 196, 400) + box(430, 40, 196, 400) + bee(122, 190, .82, { tail: 1.5 }) + bee(316, 190, .82) + bee(522, 190, .98, { eye: 1.9 })
          + text(112, 300, '蜂后', 38) + text(320, 300, '工蜂', 38) + text(528, 300, '雄蜂', 38) + text(112, 350, '肚子長', 27, red) + text(320, 350, '全是姊妹', 27, red) + text(528, 350, '眼睛大', 27, red) + text(112, 396, '產卵', 27) + text(320, 396, '採蜜、照顧', 27) + text(528, 396, '交配', 27) },
      { title: '長大就換工作', lead: '工蜂先做巢裡的事，年紀大一點才飛出去採蜜。', act: '四個人排成一列，一個接一個演出來。',
        alt: '工蜂依年紀換工作：打掃、餵寶寶、守門、採蜜',
        art: [[20, 20], [335, 20], [335, 250], [20, 250]].map(([x, y], i) => box(x, y, 285, 210) + `<circle cx="${x + 38}" cy="${y + 38}" r="24" fill="${green}"/>` + text(x + 38, y + 48, i + 1, 28, '#fff')).join('')
          + bee(140, 118, .85) + line('M222 78l-20 78M178 160h40', brown, 8) + text(162, 212, '打掃', 32)
          + bee(440, 118, .85) + larva(548, 126, 1) + text(477, 212, '餵寶寶', 32) + bee(440, 350, .85) + line('M548 296v100', brown, 16) + text(477, 442, '守門', 32) + bee(130, 350, .85) + flower(240, 358, 1) + text(162, 442, '採蜜', 32)
          + arrow(292, 125, 348, 125) + arrow(600, 214, 600, 268) + arrow(348, 355, 292, 355) },
      { title: '不說話，也能報路', lead: '蜜蜂跳八字舞，螞蟻留下氣味。', act: '兩人一組，不說話，用走路的方向告訴同伴東西在哪裡。',
        alt: '上面是蜜蜂跳八字舞指出花的方向，下面是螞蟻跟著氣味走',
        art: box(20, 20, 600, 220) + `<path d="M170 130C100 40 60 90 100 150S150 200 170 130C200 50 270 60 260 130S200 210 170 130" fill="none" stroke="${red}" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/>` + bee(176, 128, .72) + arrow(300, 130, 440, 130) + flower(530, 130, 1.35)
          + box(20, 256, 600, 204) + line('M60 400Q180 330 320 380T585 350', '#c9b184', 30) + ant(120, 362, .95) + ant(270, 356, .95) + ant(430, 366, .95) + text(320, 444, '氣味路線', 28, brown) }
    ],
    c04: [
      { title: '翅膀變成盔甲', lead: '甲蟲硬硬的背是前翅，叫鞘翅。飛的時候打開，再伸出下面薄薄的後翅。', act: '手臂先交叉當盔甲，老師說「起飛」才打開。',
        alt: '左邊的甲蟲蓋著鞘翅，右邊的甲蟲打開鞘翅，露出薄薄的後翅',
        art: beetle(130, 220, 1.15) + arrow(228, 230, 292, 230) + beetle(464, 220, 1.06, { open: true }) + text(130, 420, '停著：蓋起來', 30) + text(464, 420, '飛行：打開來', 30) + text(464, 96, '鞘翅', 32, red) + line('M430 108l-34 66', red, 5) + text(590, 360, '後翅', 32, '#3f6b80') + line('M588 326l-10-34', '#3f6b80', 5) },
      { title: '角，還是大顎？', lead: '獨角仙頭上的是角，不會開合。鍬形蟲前面的是大顎，會夾，是嘴巴的一部分。', act: '老師說「獨角仙」就舉一隻手當角，說「鍬形蟲」就用兩手當夾子。',
        alt: '獨角仙頭上有分叉的角，鍬形蟲前面有一對大顎',
        art: box(14, 14, 300, 452) + box(326, 14, 300, 452) + beetle(164, 226, 1.12, { horn: true }) + beetle(476, 226, 1.12, { jaw: true, color: '#3f3029' }) + text(164, 396, '獨角仙', 34) + text(164, 444, '角：不會夾', 28, red) + text(476, 396, '鍬形蟲', 34) + text(476, 444, '大顎：會夾', 28, red) },
      { title: '公的母的不一樣', lead: '公的獨角仙有大大的角。母的沒有大角，會鑽進土裡產卵。', act: '說說看：你看到哪兩個不一樣的地方？',
        alt: '公獨角仙有角，母獨角仙沒有大角',
        art: box(14, 14, 300, 452) + box(326, 14, 300, 452) + beetle(164, 236, 1.16, { horn: true }) + beetle(476, 246, 1.0, { color: '#5c4030' }) + text(164, 436, '公的', 36) + text(476, 436, '母的', 36) },
      { title: '甲蟲的四個樣子', lead: '卵、幼蟲、蛹、成蟲。變成成蟲以後，就不再長大了。', act: '縮成卵、扭成幼蟲、站直當蛹、張開翅膀飛！',
        alt: '甲蟲一生的四個階段：卵、幼蟲、蛹、成蟲',
        art: [[165, 125], [475, 125], [475, 355], [165, 355]].map(([x, y], i) => box(x - 145, y - 105, 290, 210) + step(i + 1, x - 108, y - 68)).join('') + eggs(165, 100, 1.25) + larva(475, 108, 1.5) + pupa(475, 334, 1.05) + beetle(165, 346, .54, { horn: true })
          + text(165, 214, '卵', 34) + text(475, 214, '幼蟲', 34) + text(560, 440, '蛹', 34) + text(250, 440, '成蟲', 34) + arrow(286, 125, 352, 125) + arrow(600, 200, 600, 268) + arrow(352, 355, 288, 355) }
    ],
    c05: [
      { title: '穿硬外套的家族', lead: '硬殼像長在外面的骨頭，身體和腳一節一節。外套不會長大，所以要脫皮。', act: '假裝外套太緊，慢慢脫掉，再躲起來等新外套變硬。',
        alt: '舊外殼太緊，脫掉後身體變大，等新外殼變硬',
        art: [[110, 1], [320, 2], [530, 3]].map(([x, n]) => box(x - 96, 60, 192, 350) + step(n, x - 62, 96)).join('') + at(110, 215, .8, `<ellipse rx="44" ry="74" fill="#a8764c" stroke="${dark}" stroke-width="9"/>${line('M-42-22h84M-44 8h88M-38 38h76', dark, 6)}`)
          + at(296, 225, .74, `<ellipse rx="42" ry="72" fill="none" stroke="#b8a77c" stroke-width="7" stroke-dasharray="12 9"/>`) + at(346, 205, .84, `<ellipse rx="48" ry="80" fill="#f3dcc0" stroke="#d9a873" stroke-width="6"/>${line('M-46-22h92M-48 8h96M-42 38h84', '#d9a873', 5)}`)
          + at(530, 212, 1, `<ellipse rx="50" ry="82" fill="#8a5a38" stroke="${dark}" stroke-width="10"/>${line('M-48-22h96M-50 8h100M-44 38h88', dark, 7)}`) + text(110, 360, '太緊了') + text(320, 350, '脫皮') + text(320, 388, '很軟', 26, red) + text(530, 360, '變大、變硬', 27) },
      { title: '昆蟲：六隻腳', lead: '身體分頭、胸、腹三部分，還有一對觸角。', act: '拍頭、拍胸、拍肚子，再伸出三對手指當六隻腳。',
        alt: '昆蟲從上面看，標出頭、胸、腹、六隻腳和觸角',
        art: at(270, 250, 1.35, `${line('M-22-34l-62-34-16 24M-26-10l-76 2-18 28M-20 14l-64 44-2 38M22-34l62-34 16 24M26-10l76 2 18 28M20 14l64 44 2 38', dark, 8)}<ellipse cy="72" rx="34" ry="62" fill="${gold}" stroke="${brown}" stroke-width="5"/><ellipse cy="-14" rx="30" ry="34" fill="#c98f3a" stroke="${brown}" stroke-width="5"/><circle cy="-70" r="25" fill="#a8652c" stroke="${brown}" stroke-width="5"/>${line('M-10-92q-10-34-38-40M10-92q10-34 38-40', dark, 5)}`)
          + [['頭', 155, 300], ['胸', 232, 312], ['腹', 350, 318]].map(([n, y, x]) => line(`M${x} ${y}L520 ${y}`, red, 4, 'stroke-dasharray="3 10"') + text(566, y + 13, n, 42, red)).join('') + text(92, 80, '觸角', 30) + text(66, 440, '6 隻腳', 34) },
      { title: '八隻腳的家族', lead: '蜘蛛和蠍子沒有觸角。蠍子的大鉗子不是腳，叫觸肢。', act: '兩個人背靠背，伸出手和腳，剛好八隻。',
        alt: '蜘蛛有八隻腳，身體分兩部分；蠍子的照片標出大鉗子',
        art: box(14, 14, 290, 452) + box(316, 14, 310, 452) + spider(159, 190, 1.35) + text(159, 384, '蜘蛛', 34) + text(159, 432, '身體兩部分', 28, red) + photo('a05', 324, 70, 294, 240) + ring(560, 220, 34) + ring(494, 257, 36) + text(471, 384, '蠍子', 34) + text(471, 432, '大鉗子不算腳', 28, red) },
      { title: '腳更多的兩家', lead: '鼠婦是蝦和蟹的親戚。蜈蚣和馬陸，看一節有幾對腳就知道。', act: '五個人排成一列當馬陸，一起走，不要撞到前面的人。',
        alt: '鼠婦是甲殼類；蜈蚣一節一對腳，馬陸大多一節兩對腳',
        art: box(14, 14, 612, 180) + photo('a01', 24, 28, 290, 152) + text(470, 98, '鼠婦：甲殼類', 34) + text(470, 142, '七對腳', 30, red)
          + [[14, '蜈蚣', '一節一對', 1], [326, '馬陸', '大多一節兩對', 2]].map(([x, n, d, k]) => box(x, 208, 300, 258) + [0, 1, 2, 3].map(i => { const cx = x + 57 + i * 62; return (k === 1 ? line(`M${cx} 262l-8-30M${cx} 316l-8 34`, dark, 7) : line(`M${cx - 12} 262l-6-28M${cx + 12} 262l-2-28M${cx - 12} 316l-6 30M${cx + 12} 316l-2 30`, dark, 6)) + `<rect x="${cx - 27}" y="256" width="54" height="66" rx="16" fill="${k === 1 ? '#c9773a' : '#6f553f'}" stroke="${dark}" stroke-width="4"/>`; }).join('') + text(x + 150, 394, n, 34) + text(x + 150, 440, d, 28, red)).join('') }
    ],
    c06: [
      { title: '標本有很多種', lead: '有的用針固定，有的泡在瓶子裡，有的封在透明的樹脂裡。', act: '四種都看一看，舉手選一種你最想帶回去研究的，說說為什麼。',
        alt: '四種標本：針插乾燥、泡在瓶中、封在樹脂、骨骼',
        art: [[165, 125, '乾燥的'], [475, 125, '泡在瓶子裡'], [165, 355, '封在樹脂裡'], [475, 355, '骨骼']].map(([x, y, n]) => box(x - 145, y - 105, 290, 210) + text(x, y + 88, n, 30)).join('')
          + `<rect x="95" y="138" width="140" height="22" rx="5" fill="#d9c48f"/>` + beetle(165, 92, .42) + line('M174 34v104', '#8d8d8d', 4) + `<circle cx="174" cy="32" r="7" fill="${red}"/>`
          + `<rect x="432" y="50" width="86" height="118" rx="14" fill="#dcecf1" stroke="${blue}" stroke-width="5"/><rect x="440" y="34" width="70" height="20" rx="5" fill="${brown}"/>` + larva(475, 114, .85)
          + `<rect x="105" y="284" width="120" height="112" rx="16" fill="#f7e3a8" stroke="#d3a63c" stroke-width="5"/>` + beetle(165, 336, .42) + line('M118 298h36', '#fff', 7)
          + line('M400 340H540', '#b8a77c', 9) + [420, 446, 472, 498].map(x => line(`M${x} 316q-10 24 0 48`, '#b8a77c', 7)).join('') + `<circle cx="556" cy="336" r="24" fill="#fffdf4" stroke="#b8a77c" stroke-width="6"/><circle cx="562" cy="332" r="6" fill="${dark}"/>` },
      { title: '做標本的工具', lead: '針和鑷子很尖，由老師操作。', act: '老師說用途，你說是哪一樣工具。',
        alt: '昆蟲針、展翅板、鑷子和回軟盒',
        art: [[165, 125, '昆蟲針：固定'], [475, 125, '展翅板：擺姿勢'], [165, 355, '鑷子：夾小東西'], [475, 355, '回軟盒：變軟']].map(([x, y, n]) => box(x - 145, y - 105, 290, 210) + text(x, y + 88, n, 29)).join('')
          + [130, 165, 200].map(x => line(`M${x} 52v110`, '#8d8d8d', 5) + `<circle cx="${x}" cy="48" r="9" fill="${red}"/>`).join('')
          + `<rect x="375" y="60" width="84" height="100" rx="6" fill="#e2cfa0" stroke="${brown}" stroke-width="4"/><rect x="491" y="60" width="84" height="100" rx="6" fill="#e2cfa0" stroke="${brown}" stroke-width="4"/>` + moth(475, 104, .62, '#e8a75c', brown)
          + line('M88 336Q160 300 206 312L240 330M88 336Q160 372 206 360L240 342', '#8d8d8d', 9) + line('M88 336h18', '#6d6d6d', 14) + `<rect x="395" y="312" width="160" height="80" rx="12" fill="#dcecf1" stroke="${blue}" stroke-width="5"/><rect x="387" y="292" width="176" height="24" rx="8" fill="${blue}"/>` + [425, 475, 525].map(x => `<path d="M${x} 336q-14 22 0 30q14-8 0-30Z" fill="${blue}"/>`).join('') },
      { title: '先寫下來再動手', lead: '一找到就寫下時間和地點。接著變軟、擺姿勢、慢慢乾燥。', act: '四個人各演一步，排出正確的順序。',
        alt: '標本流程：記下時間地點、放進潮濕盒變軟、擺好姿勢固定、慢慢乾燥裝盒',
        art: [[165, 125, '寫時間、地點'], [475, 125, '變軟'], [475, 355, '擺姿勢'], [165, 355, '乾燥、裝盒']].map(([x, y, n], i) => box(x - 145, y - 105, 290, 210) + step(i + 1, x - 108, y - 68) + text(x, y + 88, n, 30)).join('')
          + `<rect x="120" y="60" width="104" height="106" rx="8" fill="#fffdf2" stroke="${brown}" stroke-width="5"/>` + line('M138 88h66M138 112h66M138 136h38', '#b9ae90', 6) + line('M238 74l-34 70', red, 9)
          + `<rect x="405" y="94" width="150" height="70" rx="12" fill="#dcecf1" stroke="${blue}" stroke-width="5"/>` + beetle(480, 122, .3) + [430, 530].map(x => `<path d="M${x} 104q-10 16 0 22q10-6 0-22Z" fill="${blue}"/>`).join('')
          + `<rect x="410" y="384" width="130" height="16" rx="5" fill="#d9c48f"/>` + beetle(475, 336, .46) + line('M452 296v88M498 296v88', '#8d8d8d', 4) + `<rect x="100" y="290" width="150" height="110" rx="8" fill="#fbf6e8" stroke="${brown}" stroke-width="8"/>` + beetle(158, 338, .4) + `<rect x="192" y="352" width="46" height="34" fill="#fffdf2" stroke="${brown}" stroke-width="3"/>`
          + arrow(292, 125, 348, 125) + arrow(600, 206, 600, 268) + arrow(348, 355, 292, 355) },
      { title: '標籤最重要', lead: '沒有標籤，一百年後的人就不知道牠從哪裡來。', act: '遮住一行，讓同伴說出少了它會怎麼樣。',
        alt: '標本標籤寫著日期、地點和誰找到的，不知道就寫未知',
        art: beetle(140, 236, 1.2, { horn: true }) + line('M206 270q40 40 70 10', brown, 4) + tag(270, 110, 350, 240, ['日期：2026 年 7 月 12 日', '地點：學校後面的樹林', '誰找到的：小安'], 27) + text(445, 410, '不知道，就寫「未知」', 32, red) }
    ],
    // 第 6 堂動手做：把乾燥好的標本裝進盒子或瓶子。
    specimen: [
      { title: '先寫標籤', lead: '什麼時候、在哪裡、誰找到的。不知道，就寫「未知」。', minutes: 6,
        alt: '一張標籤寫著日期、地點和誰找到的',
        art: tag(70, 90, 500, 270, ['日期：', '地點：', '誰找到的：'], 40) + line('M230 152H530M230 206H530M320 260H530', '#b9ae90', 5) + line('M540 330L440 440', gold, 22) + line('M446 434l-14 16', ink, 12) },
      { title: '決定牠朝哪一邊', lead: '打開盒子或瓶子，鋪好底。想一想，你最想讓別人看到哪裡？', minutes: 5,
        alt: '打開的標本盒和瓶子，底下鋪好一層',
        art: `<rect x="50" y="170" width="300" height="230" rx="16" fill="#fbf6e8" stroke="${brown}" stroke-width="12"/><rect x="70" y="190" width="260" height="190" rx="8" fill="#e6efd6"/>` + text(200, 296, '?', 90, green)
          + `<path d="M420 190h130v40q26 16 26 50v120q0 20-20 20H414q-20 0-20-20V280q0-34 26-50Z" fill="#dcecf1" stroke="${blue}" stroke-width="7"/><path d="M400 372h170v26q0 16-16 16H416q-16 0-16-16Z" fill="#fff" stroke="#cfd8d2" stroke-width="3"/><rect x="436" y="96" width="98" height="42" rx="8" fill="${brown}"/>` + line('M485 176v-26', red, 6) },
      { title: '用紙片托著放', lead: '紙片從肚子下面滑進去，輕輕抬起來。不捏腳，也不碰觸角。', minutes: 8,
        alt: '一張硬紙片從甲蟲身體下面托住牠，慢慢移進盒子',
        art: `<rect x="70" y="250" width="280" height="34" rx="6" fill="#e2cfa0" stroke="${brown}" stroke-width="5" transform="rotate(-6 210 267)"/>` + beetle(230, 176, .8) + arrow(360, 230, 440, 290) + `<rect x="400" y="310" width="200" height="120" rx="12" fill="#e6efd6" stroke="${brown}" stroke-width="10"/>` + text(200, 400, '腳很細，慢慢來', 32, red) },
      { title: '蓋好，貼標籤', lead: '蓋子扣緊。標籤貼在盒底或瓶底，跟著標本走。', minutes: 5,
        alt: '蓋好的標本盒，旁邊貼著標籤',
        art: `<rect x="60" y="70" width="330" height="300" rx="16" fill="#fbf6e8" stroke="${brown}" stroke-width="14"/><rect x="84" y="94" width="282" height="252" rx="8" fill="#e6efd6"/>` + beetle(225, 210, 1.05, { horn: true }) + line('M110 120l60-0M110 120v60', '#fff', 9) + tag(400, 210, 200, 150, ['日期', '地點', '誰'], 28) + line('M392 390q50 40 100-14', red, 6) },
      { title: '和同伴核對', lead: '找到頭、胸、腹了嗎？有六隻腳嗎？標籤和標本是同一組嗎？', minutes: 6,
        alt: '甲蟲標本標出頭、胸、腹和六隻腳',
        art: beetle(300, 220, 1.5) + [[330, 122, 84, '頭'], [356, 172, 172, '胸'], [368, 280, 280, '腹']].map(([x, y, to, n]) => line(`M${x} ${y}L480 ${to}`, red, 5) + text(496, to + 13, n, 38, red, 'start')).join('') + text(120, 440, '六隻腳？', 34, green) }
    ],
    c07: [
      { title: '蜜蜂是花的快遞員', lead: '蜜蜂去花上找食物，身上沾到花粉，再帶到下一朵花，花才會結果。', act: '一人當花，一人當蜜蜂，把紙球花粉送到下一朵花。',
        alt: '蜜蜂從一朵花帶著花粉飛到另一朵花，花變成蘋果',
        art: flower(100, 200, 1.6) + line('M100 262V420M100 350q40-34 60 2', green, 9) + flower(360, 200, 1.6) + line('M360 262V420M360 350q-40-34-60 2', green, 9) + bee(230, 110, 1) + [[196, 152], [222, 160], [250, 154]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${gold}" stroke="#c98f22" stroke-width="2"/>`).join('')
          + line('M130 120Q160 70 184 88', red, 5, 'stroke-dasharray="3 12"') + arrow(290, 100, 334, 138) + arrow(432, 220, 484, 220) + `<path d="M556 176C514 146 484 190 500 238S548 288 556 270 598 286 614 238 598 146 556 176Z" fill="#d9483b"/>` + line('M556 174q-2-24 14-36', brown, 8) + `<path d="M572 146q22-20 40 0-20 16-40 0Z" fill="${green}"/>` + text(100, 464, '花') + text(360, 464, '另一朵花') + text(556, 340, '果實', 32, red) },
      { title: '昆蟲送我們的東西', lead: '蠶吐絲，蜜蜂做蜂蜜和蜂蠟，胭脂蟲可以做紅色色素。', act: '看看身上和書包裡，有沒有哪一樣可能來自昆蟲？',
        alt: '蠶繭變成絲巾，蜂巢變成蜂蜜和蠟燭，胭脂蟲變成紅色色素',
        art: [20, 172, 324].map(y => box(20, y, 600, 138)).join('') + `<ellipse cx="108" cy="88" rx="54" ry="32" fill="#fffdf4" stroke="#cdbb8a" stroke-width="5"/>` + line('M72 76q34 18 72 0M68 94q38 20 80 2', '#cdbb8a', 4) + arrow(190, 88, 254, 88) + `<path d="M300 50q50 24 100 0l10 74q-60 26-120 0Z" fill="#c9a3cf" stroke="#8f6799" stroke-width="5"/>` + text(520, 100, '蠶絲', 38)
          + cell(82, 226, 26) + cell(128, 226, 26) + cell(105, 266, 26) + arrow(190, 242, 254, 242) + `<rect x="288" y="206" width="66" height="78" rx="14" fill="${gold}" stroke="#b57a17" stroke-width="5"/><rect x="284" y="192" width="74" height="18" rx="5" fill="${brown}"/><rect x="394" y="222" width="28" height="62" rx="5" fill="#fff3cf" stroke="#cdbb8a" stroke-width="4"/><path d="M408 218q-14-18 0-34q14 16 0 34Z" fill="${red}"/>` + text(520, 254, '蜂蜜、蜂蠟', 33)
          + [[84, 396], [120, 380], [120, 412]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="19" ry="14" fill="#a8455c"/>` + line(`M${x - 8} ${y - 10}v20M${x + 4} ${y - 12}v24`, '#7d2c41', 3)).join('') + arrow(190, 394, 254, 394) + `<path d="M352 344q-44 54 0 88q44-34 0-88Z" fill="${red}"/>` + text(520, 406, '紅色色素', 34) },
      { title: '向昆蟲學設計', lead: '白蟻丘會換氣，像在呼吸，給了建築師靈感。有些蝴蝶的藍色不是顏料，是翅膀上的小構造。', act: '說一句：我想發明＿＿，因為＿＿會＿＿。',
        alt: '白蟻丘的通風給建築靈感，蝴蝶翅膀的藍色給色彩設計靈感',
        art: box(14, 14, 612, 220) + box(14, 246, 612, 220) + `<path d="M60 214Q74 110 112 96 122 44 148 60 176 40 182 104 222 126 232 214Z" fill="#c08a55" stroke="${brown}" stroke-width="5"/>` + line('M146 200V96', '#fff', 10) + arrow(146, 118, 146, 54, blue, 7) + arrow(254, 130, 330, 130) + `<rect x="386" y="60" width="180" height="150" rx="6" fill="#d8dfe2" stroke="${ink}" stroke-width="5"/>` + [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${402 + c * 40}" y="${84 + r * 40}" width="26" height="24" fill="#8fb4c4"/>`).join('')).join('') + arrow(476, 58, 476, 26, blue, 6)
          + `<g transform="translate(146 356)"><path d="M-6 0Q-86-84-104-20T-6 20Q-70 40-54 74T-4 30M6 0Q86-84 104-20T6 20Q70 40 54 74T4 30" fill="#3f7fc4" stroke="${ink}" stroke-width="5"/>${line('M0-20V50M0-20q-10-26-24-32M0-20q10-26 24-32', dark, 7)}</g>` + arrow(268, 356, 336, 356) + ['#2f6fc0', '#4a9ad6', '#7cc4e8', '#b9e2f2'].map((c, i) => `<rect x="${376 + i * 52}" y="300" width="48" height="112" rx="8" fill="${c}"/>`).join('') },
      { title: '記下來才有新發現', lead: '把看到的樣子、動作和日期寫下來，「我覺得」就能變成可以研究的問題。', act: '說一句「我看到……」，再說一句「我想知道……」。',
        alt: '打開的觀察筆記，畫著甲蟲，寫著我看到和我想知道',
        art: `<path d="M40 70Q180 40 318 82V430Q180 390 40 420Z" fill="#fffdf2" stroke="${brown}" stroke-width="6"/><path d="M600 70Q460 40 322 82V430Q460 390 600 420Z" fill="#fffdf2" stroke="${brown}" stroke-width="6"/>` + beetle(178, 210, .95, { horn: true }) + text(178, 384, '7 月 12 日', 27, brown) + text(462, 140, '我看到', 34, red) + line('M380 172h166M380 208h130', '#b9ae90', 6) + text(462, 280, '我想知道', 34, '#3f6b80') + line('M380 312h166M380 348h110', '#b9ae90', 6) }
    ],
    c08: [
      { title: '第一招：顏色像背景', lead: '這叫保護色。蛾還是蛾的樣子，只是顏色跟樹皮很像。', act: '找到的人先把手放在頭上，不要說出來。',
        alt: '樹皮上停著一隻顏色跟樹皮很像的蛾', art: tree(30, 20, 580, 440) + moth(400, 280, 1.05, '#8a6849', '#6b4e36') },
      { title: '第二招：長得像別的東西', lead: '這叫擬態。竹節蟲像樹枝，葉脩像葉子，連形狀都會騙人。', act: '用身體擺出樹枝的樣子，停五秒，看誰最像。',
        alt: '竹節蟲像樹枝，葉脩像葉子',
        art: box(14, 14, 612, 210, '#eef3e4', '#cfdcbf') + line('M40 150Q200 100 600 130M210 116l-50-62M470 124l60-60', '#7a6a3f', 15) + stick(330, 92, .95, -3) + text(560, 206, '竹節蟲', 29) + box(14, 238, 612, 228, '#eef3e4', '#cfdcbf')
          + [[90, 340, -20], [500, 330, 30]].map(([x, y, r]) => at(x, y, 1.15, `<path d="M-60 0Q-20-56 62 0Q-20 56-60 0Z" fill="#8dc04a" stroke="#4d7c2b" stroke-width="4"/>${line('M-60 0H54M-20 0l22-22M-20 0l22 22', '#e4eebb', 4)}`, r)).join('') + photo('a09', 200, 246, 210, 212) + text(560, 446, '葉脩', 29) },
      { title: '第三招：故意讓你看到', lead: '這叫警戒色。鮮豔的顏色在說「別吃我」。不過鮮豔不一定有毒，有的只是在學樣子。', act: '老師說昆蟲，用這招的就站起來說「別吃我！」',
        alt: '黃黑條紋的胡蜂會螫人，食蚜蠅沒有螫針卻學牠的花紋',
        art: box(14, 30, 300, 420, '#fdeecb', '#ecc983') + box(326, 30, 300, 420, '#fdeecb', '#ecc983') + at(164, 190, 1.25, `<g fill="#e8d3a6" stroke="${brown}" stroke-width="3"><ellipse cx="-20" cy="-34" rx="13" ry="44" transform="rotate(-50 -20 -34)"/><ellipse cx="-2" cy="-38" rx="13" ry="44" transform="rotate(-22 -2 -38)"/></g><path d="M-92 14Q-60-24-14-2Q-10 12-20 20-62 34-92 14Z" fill="${gold}"/>${line('M-66-4q-6 14 0 28M-46-9q-6 18 0 34M-28-7q-4 14 0 28', dark, 9)}<ellipse cx="14" cy="4" rx="26" ry="20" fill="${dark}"/><circle cx="50" cy="2" r="16" fill="${gold}"/><ellipse cx="54" cy="-2" rx="6" ry="9" fill="${dark}"/>${line('M52-12q6-18 24-20M4 22l-8 24M18 22l4 24M30 20l14 20', dark, 4)}${line('M-92 14l-14 4', dark, 4)}`)
          + at(476, 190, 1.2, `<ellipse cx="-16" cy="-32" rx="16" ry="48" fill="#e3f0f6" stroke="${blue}" stroke-width="3" transform="rotate(-52 -16 -32)"/><ellipse cx="-34" cy="8" rx="44" ry="21" fill="${gold}"/>${line('M-56-8q-6 16 0 32M-36-12q-6 20 0 40M-16-10q-5 18 0 36', dark, 8)}<ellipse cx="14" cy="4" rx="22" ry="20" fill="#6b5430"/><circle cx="46" cy="2" r="18" fill="#8c3b2a"/>${line('M58-10l8-10M8 22l-6 22M20 22l6 22', dark, 4)}`)
          + text(164, 330, '胡蜂', 36) + text(164, 380, '真的會螫人', 28, red) + text(476, 330, '食蚜蠅', 36) + text(476, 380, '沒有螫針', 28, red) + text(476, 418, '學胡蜂的花紋', 27) },
      { title: '連動作都在演戲', lead: '竹節蟲會左右搖晃，像被風吹動的樹枝。', act: '老師當風。風來了輕輕搖，風停了就不動。',
        alt: '竹節蟲左右搖晃，旁邊有風吹的線條',
        art: line('M320 470V300M320 380l-90-70M320 340l100-80', '#7a6a3f', 16) + `<g opacity=".28">${stick(320, 190, 1.3, -20)}</g>` + stick(320, 190, 1.3, 0) + `<g opacity=".28">${stick(320, 190, 1.3, 18)}</g>` + line('M30 60q50-26 96 0t96 0M30 100q40-20 76 0t76 0', blue, 7) + arrow(470, 360, 560, 330) + arrow(170, 360, 80, 330) }
    ]
  };
})();
