# 備課昆蟲架

[開啟教師網站](https://yangyang-shengming.github.io/insect-classroom/) · [新手帶課時間表](https://yangyang-shengming.github.io/insect-classroom/lesson-timeline.html) · [手作工坊](https://yangyang-shengming.github.io/insect-classroom/#workshop) · [補習班選課](https://yangyang-shengming.github.io/insect-classroom/schools.html)

老師可從木櫃首頁選八堂課的教案與投影，點選當天拿到的生物，或依材料包進入手作工坊。第一次教某一堂，先看該堂的「第一次教」小抄。首次使用可按「使用說明」。孩子課後可以玩「蟲蟲偵探」複習，紀錄只存在自己的裝置。工坊收錄 11 款可旋轉的 3D 積木，並附原廠說明書照片。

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
| 原廠說明書與蚊子組裝實拍 | `insect-shelf/craft/` |
| 八堂教案與知識投影 | `lessons.js`、`app.js`、`library.js` |
| 《大自然的清道夫》示範教案與補給站 | `sample.js`、`hub.js` |
| 一鍵上課：一段一段告訴老師現在唸什麼、做什麼、還剩幾分鐘 | `class.html`、`class-plan.js` |
| 八堂新手帶課時間表（課長、年級、人數），分鐘數和帶法和一鍵上課共用 | `lesson-timeline.html`、`class-plan.js`、`lesson-plans.js` |
| 從零開始：沒教過的老師怎麼準備第一堂 | `start.html` |
| 開課準備：填人數，算好材料和要印的張數 | `prep.html`，材料取自 `lessons.js` |
| 臨場怎麼說：十種上課狀況 | `moments.html` |
| 全班學習紀錄：一班一張，記下每個孩子會了什麼 | `record.html`，八項取自 `lesson-plans.js` |
| 八堂「第一次教」小抄（給沒有昆蟲背景的老師），下方有可以改、一鍵複製的家長訊息 | `first-time.html`、`first-time.js`，家長訊息取自 `review.js` 的 `parent` 和 `home` |
| 學生課後複習「蟲蟲偵探」（題目、難字注音、音效、偵探章、集滿八章的破案獎狀） | `review.js`（題目）、`review-play.js`、`recheck.js`（舊案重查和蟲蟲祕密）、`review.html`，選項小圖在 `slide-art.js` 的 `cards`，名字要和選項一樣 |
| 小小昆蟲家證書：貼上名單，一人印一張，老師蓋章 | `certificate.html`，八項取自 `lesson-plans.js` |
| 八堂投影的圖解和「動一動」 | `slide-art.js` |
| 孩子的學習單（每堂一張 A4，附解答版） | `worksheets.js`（題目）、`worksheet.html` |
| 八張動物圖卡（正面圖和問題，背面答案） | `cards.html` |
| 第 6 堂動手做「標本怎麼裝」（五個步驟，可印一張 A4） | `specimen.html`，圖在 `slide-art.js` |
| 給家長的聯絡簿小卡（一張 A4 八張，含複習頁 QR code） | `take-home.html`、`review-codes.js`，文字來自 `review.js` |
| 陪孩子觀察昆蟲的教師手冊（網頁與列印版） | `insect-observation.html`、`insect-observation.pdf` |
| 蝸牛與蚊子的另一套課堂圖解 | `kits/` 內的模型資料、照片，以及 `brick-geometry.js`、`brick-guide.js`、`brick-orbit.js`、`brick-workshop.*` |
| 補習班選課與課程洽詢入口 | `schools.template.html` |

## 協作與發布

從 `main` 開分支，編輯上表中的原始檔，提交 Pull Request。GitHub Actions 會建置並檢查教師站。確認教學動作、對位和投影內容後合併到 `main`，同一套檢查通過即自動把 `dist/` 發布到 GitHub Pages。可從 [Actions](https://github.com/yangyang-shengming/insect-classroom/actions/workflows/pages.yml) 查看結果。

若要在自己的電腦跑同一套檢查，請安裝 Chrome 或 Chromium，執行 `npm ci`、`node build.mjs`、`npm test`。可用 `CHROME_PATH` 指定瀏覽器執行檔。

此公開儲存庫供教師教材協作。Three.js 的授權隨附於 `insect-shelf/vendor/three.LICENSE.txt`。
