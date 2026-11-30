(() => {
  'use strict';

  // A frame describes the result of this step. The model's numbered take/use
  // lists stay in the original instructions. Staged parts are still on the
  // table, including pieces picked up early. Each group is joined together
  // on the table and moves as one unit until the later attachment step.
  function frame(chapter, title, checkpoint, focusParts, options = {}) {
    const { note = '', stagedParts = [], groups = [] } = options;
    return { chapter, title, checkpoint, focusParts, note, stagedParts, groups };
  }

  const head = '頭部與觸角';
  const body = '身體與尾巴';
  const shell = '蝸牛殼';

  const snail = {
    steps: [
      frame(head, '找出黃色頭部底座', '拿起 1 號，轉到和照片相同的方向，找出頂端留給觸角底盤的位置。', [1]),
      frame(head, '放上兩個觸角底盤', '2、3 號並排在頭頂，兩個圓形底盤各留一個位置。', [2, 3]),
      frame(head, '插入兩根黑色觸角', '每根都把較大的圓端插進底盤。從正面看，頭頂伸出兩根黑色觸角。', [4, 5]),
      frame(head, '裝上橘色眼座', '把 6、7 號裝在頭部前方。從正面看，橘色底板露出兩個並排的凸點。', [6, 7]),
      frame(head, '把兩顆眼睛裝在正面', '8、9 號各裝一邊。兩顆眼睛和頭頂的觸角都能從正面看見。', [8, 9]),
      frame(body, '把身體接到頭後方', '先找到眼睛所在的前方，再把 10 號放到另一側，對照照片中的斜面方向。', [10]),
      frame(body, '對照實物找黃色連接件', '照片朝外的一面有兩個凸點。把黃件翻過來看凹面，對照藍箭頭找到頭下的接合處。', [14], {
        note: '原稿寫「一面凹、一面兩個洞」，便條提醒 11、14 號可能對調。照片只拍到凸點面，請用當批材料核對第 7、10 步。'
      }),
      frame(body, '補上橘色斜坡', '把 12 號翻到看得見斜面，裝進頭部下方照片標出的缺口。', [12]),
      frame(body, '接上尾巴前的黃色連接件', '13 號兩邊都有凸起。先比對凸點的位置，再把它接到身體後方。', [13]),
      frame(body, '先接尾巴的第一件', '從剩下的黃件取出 11、15、16 號。這一步接上原稿標示的 11 號，15、16 號放在桌上。', [11], {
        stagedParts: [15, 16],
        note: '若這件無法接合，回看第 7 步的零件形狀，核對原稿 11、14 號與實物的對應。'
      }),
      frame(body, '完成尾巴的卡槽與斜面', '用桌上的 15、16 號依序接尾巴。C 形卡槽開口朝上，最後才接斜坡尾端。', [15, 16]),
      frame(shell, '在桌上排好四個棕色殼件', '找齊 17、18、19、20 號，把黃色身體放在旁邊，四件殼件先留在桌上。', [17, 18, 19, 20], {
        stagedParts: [17, 18, 19, 20]
      }),
      frame(shell, '把前兩件斜著扣合', '拿起 17 和 18 號，斜著對準兩個洞卡進去。19、20 號仍放桌上。', [17, 18], {
        stagedParts: [17, 18, 19, 20], groups: [[17, 18]]
      }),
      frame(shell, '用一個洞接上第三件', '把 19 號斜著扣進一個洞。轉一下手上的殼，對照照片確認這次用的是單孔。', [19], {
        stagedParts: [17, 18, 19, 20], groups: [[17, 18, 19]]
      }),
      frame(shell, '合上最後一件棕色外殼', '20 號對著孔位卡入。現在手上是一個完整的棕色殼，黃色身體仍在桌上。', [20], {
        stagedParts: [17, 18, 19, 20], groups: [[17, 18, 19, 20]]
      }),
      frame(shell, '把整個殼裝回背上', '用側面照片比對，棕色殼坐在黃色背部，頭和觸角露在前方。', [17, 18, 19, 20])
    ]
  };

  const trunk = '身體、眼睛與背部';
  const wings = '組翅與裝翅';
  const limbs = '六足與口器';

  const mosquito = {
    steps: [
      frame(trunk, '從尾端往前接身體', '排好 1 至 5 號，按照片從身體後端接到前端。對照側面，成排的圓形部位朝下。', [1, 2, 3, 4, 5]),
      frame(trunk, '加長身體的前端', '6 至 8 號接在前一步的前端。新舊兩段的下緣對齊，尾端的斜面仍在另一頭。', [6, 7, 8]),
      frame(trunk, '裝上頭部的兩顆眼睛', '9、10 號各裝一邊。把頭轉向自己，能看到兩顆並排的眼睛。', [9, 10]),
      frame(trunk, '在背上加裝接翼座', '找到眼睛後方的背部，將 11 號接在身體上方，留出兩側的裝翼位置。', [11]),
      frame(wings, '在桌上拼出兩片翅膀', '12 和 13 號拼一片，14 和 15 號拼另一片。桌上應有兩個獨立的翼件。', [12, 13, 14, 15], {
        stagedParts: [12, 13, 14, 15], groups: [[12, 13], [14, 15]],
        note: '兩片合起來是一對飛行翅。真蚊的後翅特化成平衡棒。'
      }),
      frame(wings, '把兩片翅膀接上背部', '拿上一步拼好的兩片，各接到背部的一側。從上方看，左右各有一片飛行翅。', [12, 13, 14, 15]),
      frame(limbs, '把六隻腳裝在身體下方', '16 至 21 號依照片朝同一方向安裝。從左右兩側各數三隻，合起來有六隻腳。', [16, 17, 18, 19, 20, 21]),
      frame(limbs, '將口器裝到最前端', '22 號接在頭前。從側面看，細長口器朝前伸出，翅膀和六隻腳都留在身體上。', [22])
    ]
  };

  window.BRICK_GUIDES = { snail, mosquito };
})();
