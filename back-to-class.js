// 從「一鍵上課」開出來的分頁，怎麼回到上課畫面。
// 平常的頁面在最上面多一顆按鈕；投影和組裝畫面用原本的「返回」、「關閉」。
(() => {
  if (window.name !== 'insect-show') return;
  window.backToClass = () => {
    try { window.opener?.focus(); } catch { /* 上課那一頁已經關了 */ }
    window.close();
    // 有些手機不讓網頁關分頁，就在這一頁接著上，進度是同一份。
    setTimeout(() => { location.href = 'class.html'; }, 300);
  };
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'back-to-class';
  button.textContent = '← 回到上課畫面';
  button.onclick = window.backToClass;
  const style = document.createElement('style');
  style.textContent = '#back-to-class{display:block;width:100%;min-height:52px;padding:10px 20px;border:0;background:#f5d98a;color:#2b2413;font:700 1.05rem/1.4 system-ui,sans-serif;text-align:left;cursor:pointer}#back-to-class:focus-visible{outline:3px solid #2b2413;outline-offset:-5px}.presenting #back-to-class{display:none}@media print{#back-to-class{display:none!important}}';
  document.head.append(style);
  document.body.prepend(button);
})();
