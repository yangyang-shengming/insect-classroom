# 備課昆蟲架

[開啟教師網站](https://yangyang-shengming.github.io/insect-classroom/) · [新手帶課時間表](https://yangyang-shengming.github.io/insect-classroom/lesson-timeline.html) · [手作工坊](https://yangyang-shengming.github.io/insect-classroom/#workshop) · [補習班選課](https://yangyang-shengming.github.io/insect-classroom/schools.html)

老師可從木櫃首頁選八堂課的教案與投影，點選當天拿到的生物，或依材料包進入手作工坊。首次備課可按「使用說明」。工坊收錄 11 款可旋轉的 3D 積木，並附原廠說明書照片。

在[課堂遊戲](https://yangyang-shengming.github.io/insect-classroom/#games)按「開啟遊戲」會另開學生端，原本選的課會保留。也可按「顯示 QR Code」投影，讓學生直接掃描進入該遊戲。遊戲需連網。

## 本機預覽

使用 Node.js 24，在儲存庫根目錄執行以下指令。

```sh
node build.mjs
```

雙擊 `dist/index.html` 即可離線備課。也可以在本機開啟靜態伺服器，例如 `python -m http.server 8000 --directory dist`。社群分享及聯絡連結需要網路。

## 教材編輯位置

| 要修改的內容 | 檔案 |
| --- | --- |
| 木櫃首頁、新手導覽、活體圖鑑、手作工坊與 11 款組裝動畫 | `index.html` |
| 課堂遊戲入口、封面與 QR Code | `index.html` 的 `classroomGames`、`games/`。更換學生網址時須同步更新對應的 QR Code。 |
| 原廠說明書與蚊子組裝實拍 | `insect-shelf/craft/` |
| 八堂教案與知識投影 | `lessons.js`、`app.js`、`library.js` |
| 《大自然的清道夫》示範教案與補給站 | `sample.js`、`hub.js` |
| 《大自然的清道夫》新手帶課時間表（課長、年級、人數） | `lesson-timeline.html` |
| 陪孩子觀察昆蟲的教師手冊（網頁與列印版） | `insect-observation.html`、`insect-observation.pdf` |
| 蝸牛與蚊子的另一套課堂圖解 | `kits/` 內的模型資料、照片，以及 `brick-geometry.js`、`brick-guide.js`、`brick-orbit.js`、`brick-workshop.*` |
| 補習班選課與課程洽詢入口 | `schools.template.html` |

## 協作與發布

從 `main` 開分支，編輯上表中的原始檔，提交 Pull Request。GitHub Actions 會建置並檢查教師站。確認教學動作、對位和投影內容後合併到 `main`，同一套檢查通過即自動把 `dist/` 發布到 GitHub Pages。可從 [Actions](https://github.com/yangyang-shengming/insect-classroom/actions/workflows/pages.yml) 查看結果。

若要在自己的電腦跑同一套檢查，請安裝 Chrome 或 Chromium，執行 `npm ci`、`node build.mjs`、`npm test`。可用 `CHROME_PATH` 指定瀏覽器執行檔。

此公開儲存庫供教師教材協作。Three.js 的授權隨附於 `insect-shelf/vendor/three.LICENSE.txt`。
