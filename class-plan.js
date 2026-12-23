// 一堂課怎麼分時間、每一段怎麼帶。帶課時間表和「一鍵上課」共用這一份。
window.CLASS_PLAN = (() => {
const phases = {
  opening: ['開場暖身，亮出成品', '#ba8148'],
  build: ['作品時間', '#ac9038'],
  knowledge: ['知識講解', '#5e784c'],
  observe: ['昆蟲互動 · 找一個新發現', '#ac713b'],
  closing: ['洗手收尾 · 帶走作品與發現', '#71928a']
};
const grades = {
  low: {
    label: '低年級', ages: '一、二年級', focus: '先指給同伴看，再用一句話說出來。積木每次只示範一個動作。',
    time: {60:{opening:6,build:31,knowledge:8,observe:10,closing:5},90:{opening:10,build:43,knowledge:12,observe:17,closing:8}},
    opening: '請孩子指一指最想親手拼的部位，指完就發材料。',
    observe: '請孩子找一個部位，用手指出位置，再說「我看到……」。',
    build: '老師拼一個動作就停，讓孩子跟做，再指一指剛裝好的位置。',
    closing: '拿回作品時，請孩子說「我今天認得了……」。',
    again: '第二輪換同伴指出特徵，請孩子依描述找出來。',
    extend: '分兩段組裝，中間把半成品舉到同一方向，比一比再繼續。'
  },
  middle: {
    label: '中年級', ages: '三、四年級', focus: '找出兩個部位的差異，說明自己從哪裡看出來。',
    time: {60:{opening:5,build:30,knowledge:10,observe:10,closing:5},90:{opening:8,build:42,knowledge:16,observe:16,closing:8}},
    opening: '請孩子看著成品猜「你覺得要從哪裡開始拼？」聽一個答案就開工。',
    observe: '找一個能比較的特徵，例如前後腿或身體兩端。請孩子描述差異，讓搭檔指出對應位置。',
    build: '先照圖找件，裝好一個部位就從側面核對接點有沒有裝反。',
    closing: '請孩子拿回作品，對搭檔說一句今天想告訴家人的發現。',
    again: '第二輪交換角色，從另一個角度核對剛才的描述。',
    extend: '留一次同桌互查，讓對方依你的說明找到一個接點。'
  },
  high: {
    label: '高年級', ages: '五、六年級', focus: '把看到的證據和推論分開，讓別人能檢查你的說法。',
    time: {60:{opening:5,build:27,knowledge:12,observe:11,closing:5},90:{opening:7,build:38,knowledge:18,observe:19,closing:8}},
    opening: '讓孩子看成品猜哪個接點最容易裝反，把這個問題留到動手時驗證。',
    observe: '分兩欄記錄「我直接看到的」和「我據此推測的」。請同伴圈出一項仍需要其他證據的推測。',
    build: '先讀圖預測一個接點的方向，再動手組。請同伴旋轉模型，從另一側核對並解釋判斷依據。',
    closing: '請孩子用一句「我本來以為……，後來我看到……」分享，再拿回作品。',
    again: '讓搭檔讀紀錄、提出一個追問，再回到盒前或圖卡上找線索。',
    extend: '把一個容易裝反的步驟寫成一句提示，請同伴照著核對。'
  },
  mixed: {
    label: '混齡', ages: '跨年級同班', focus: '同看一件作品、一張圖。孩子可以先指出線索，也可以進一步解釋；每個人都要親手觀察和組裝。',
    time: {60:{opening:7,build:30,knowledge:9,observe:9,closing:5},90:{opening:10,build:40,knowledge:15,observe:17,closing:8}},
    opening: '舉起成品問「你最先注意到什麼？」孩子可以用手指，也可以說出特徵。',
    observe: '請孩子選一個起點：「指出你看到的部位」或「用線索推測它的用途」。看同一張圖，也能提出不同深度的答案。',
    build: '大小孩子坐在一起，大的幫忙找下一件，小的自己接上去。每個人都要親手拼自己的作品。',
    closing: '拿回作品後，孩子可以說「我發現……」，也可以補一句「我的線索是……」。',
    again: '第二輪由剛才聽描述的人先指出新線索，再請搭檔接著說。',
    extend: '拼好後把作品轉向，讓剛才找件的人示範怎麼核對接點。'
  }
};
// 普通班沿用樣課配時。小班、大班將同一堂課的分鐘數移到實際需要的環節。
const classSizes = {
  small: {
    label: '未滿 5 人', grouping: '共坐一桌。只有一位孩子時，老師當搭檔，讓孩子親手操作。',
    adjust: {60:{observe:-1,closing:-1,build:2},90:{observe:-2,closing:-1,build:3}},
    observe: '把盒子或圖卡放在桌中央，每個孩子輪流選一處給老師看。',
    build: '每人拼自己的一份。零件放在手邊的小盤，老師逐一看接點，再讓孩子接下一件。',
    closing: '老師先收好觀察盒，帶孩子洗手。'
  },
  medium: {
    label: '5–14 人', grouping: '每組 2–3 人。先讓每個人有一輪操作，再請孩子示範給同組看。',
    adjust: {60:{},90:{}},
    observe: '每次一組看盒，其餘先看圖卡。當天只有圖卡，各組就同時開始。',
    build: '每人拼自己的一份，旁邊的人幫忙對圖。都裝好這一步，再一起做下一步。',
    closing: '老師收好觀察盒，各組依序洗手。'
  },
  large: {
    label: '15 人以上', grouping: '每桌約 4–5 人。尾段觀察時每桌先看圖卡，老師帶同一盒活體巡桌。',
    adjust: {60:{knowledge:-3,observe:1,closing:2},90:{knowledge:-4,observe:2,closing:2}},
    observe: '全桌先用圖卡找線索，老師帶觀察盒到桌時再核對。當天只有圖卡，就翻到另一張找同一個部位。',
    build: '每人拼自己的一份。先裝好的幫旁邊的人對圖，全桌都跟上，再做下一步。',
    closing: '老師收好觀察盒，按桌分批洗手，洗好回座再拿作品。'
  }
};
const kitOf = id => window.TEACHER_DATA.builds.find(kit => kit.lesson === id);
function linksFor(id) {
  const plan = window.LESSON_PLANS[id];
  return {
    opening: ['./first-time.html#' + id, '開場白照著唸'],
    build: plan.make ? plan.make.link : ['./index.html#workshop/' + id, '開' + kitOf(id).title + '的組裝圖解'],
    knowledge: ['./materials.html#' + (id === 'c01' ? 'c01/knowledge' : 'knowledge/' + id) + '/project/' + plan.page, '投影第 ' + plan.page + ' 頁'],
    observe: id === 'c01' ? ['./materials.html#c01/animals', '選今天的生物或觀察圖卡'] : ['./materials.html#' + id + '/live', '看這一堂的觀察任務和安全提醒']
  };
}

// 每一段的帶法，一項是一件事。時間表接成一段，「一鍵上課」一項一行。
function stepsFor(id, {level, group, duration, lesson}) {
  const plan = window.LESSON_PLANS[lesson.id], make = plan.make, grade = grades[level], size = classSizes[group], extended = duration === 90;
  switch (id) {
    case 'opening':
      return [lesson.no === 1 ? '第一堂課先自我介紹、訂班規：「零件放盤裡，觀察輪流看。」' : '簡短問好，複習約定：「零件放盤裡，觀察輪流看。」',
        plan.recall ? '回想上一堂：「' + plan.recall[0] + '」答案：' + plan.recall[1] : '',
        '唸完開場白，展示今天的成品，有標本也拿給孩子看一眼。', make ? make.open : grade.opening].filter(Boolean);
    case 'build':
      return [make ? make.first : '', make ? make[level] : '帶孩子唸一次口訣：「' + kitOf(lesson.id).chant + '」。', make ? '' : kitOf(lesson.id).real, make ? '' : grade.build, make ? '' : size.build, extended ? (make ? make.extend : grade.extend) : ''].filter(Boolean);
    case 'knowledge':
      return ['讓孩子把完成的作品放好。', plan.ask, plan.check, plan[level]].filter(Boolean);
    case 'observe':
      return [plan.look, grade.observe, size.observe, '每人發一張學習單，輪到自己看時先畫下來。沒印就畫在白紙上，下面的小任務帶回家寫。', extended ? grade.again : ''].filter(Boolean);
    case 'closing':
      return [size.closing, grade.closing];
  }
}

const minutesFor = ({level, group, duration}) => Object.keys(phases).map(id => grades[level].time[duration][id] + (classSizes[group].adjust[duration][id] ?? 0));
const nameOf = (id, lesson) => {
  const plan = window.LESSON_PLANS[lesson.id];
  return phases[id][0] + (id === 'knowledge' ? ' · ' + plan.know : id === 'build' ? ' · ' + (plan.make ? plan.make.name : kitOf(lesson.id).title) : '');
};
return {phases, grades, classSizes, kitOf, linksFor, stepsFor, minutesFor, nameOf};
})();
