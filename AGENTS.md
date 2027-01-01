# grand-landmark 專案規範

## 多個 AI 一起改這個 repo（Claude、Gemini，Sean 2026/12/30 同意）
1. **不直接推 `main`。** 一律從最新的 `origin/main` 開新分支（`claude/…`、`gemini/…`），做完推上分支並開 PR。
2. **上線要 Sean 同意。** 合併到 `main` 就會更新網站，Sean 說可以才合併；一次同意只算那一次。
3. **同一時間盡量只有一邊在改。** 動工前先執行 `git fetch origin`，並看有沒有還沒合併的 PR 和它改了哪些檔案；會改到同一批檔案時，先問 Sean 誰先做。
4. **兩邊同時做時先分檔案**，例如一邊改錄影（`js/timeline-*.js`），另一邊改台北城建物（`js/fc-*.js`）。
5. **分支不要放好幾天。** 做完就請 Sean 決定要不要合併。
6. **版本號最後才更新。** `tools/bump_version.js`（`tools/sync.sh`）會改 `version.js`、`js/filever.js`、`data/changelog.js`、`index.html`、`taipei/index.html`，請在合併前、已併入最新 `main` 之後才跑，並附上 NOTE。
   `sw.js` 會把帶 `?v=` 的檔案存在使用者的瀏覽器，同一個 `?v=` 不會再下載（每個檔案各有自己的 `?v=`，由工具產生）；沒更新版本號就合併，看過網站的人會一直拿到舊程式。
7. **這五個檔案衝突時**：版本號、`?v=` 和 `js/filever.js` 以 `main` 為準，再重跑一次版本更新；`data/changelog.js` 兩邊的紀錄都要留；`index.html` 若有版本號以外的修改，要手動保留。
8. **不 force-push、不改寫別人的分支，也不要用舊檔案整份覆蓋新檔案。** 看不懂的修改先查 `git log`，不要直接還原。

## 開發與驗證
- 本專案已獨立於 `games` 之外，所有新功能與修復只修改 `grand-landmark`，不要回頭改動 `games/qiaolian`。
- `index.html` 中所有由 `js/hq.js`、`js/install.js` 等綁定的彈窗與 UI 元素（如 `#hqm`、`#a2hs`、`#a2hs-m`）必須放在 `<script>` 標籤之前。
- 跨檔案共用的頂層 `const`/`let`（如 `MM`、`decoCat`）必須宣告於首次被存取之前，避免 TDZ `ReferenceError`。
- 在 Windows PowerShell 5.1 執行 `node tools/bump_version.js` 時，務必傳入明確時間戳記（如 `yyyy-MM-dd.HHmm`），不可傳入空字串 `""`。
- 推送前先執行 `node --check` 與啟動驗證，確認無 JS 執行期錯誤且 `#load` 正常移除。
- 不可更動或暫存 `js/games.code-workspace`。
- 收到非單純小修的請求時，不要直接動手修改；先簡短確認理解並說明修改計畫，並使用可點選按鈕（`ask_question`）讓使用者一鍵確認後再執行。

## 上線前畫面檢查（防閃爍、防空心）
- 新增或修改大樓後，除了啟動檢查，也要跑 `tools/check-render.js`（可用 `0/3`、`1/3`、`2/3` 分三份同時跑）。任何一棟出現「要修」就不要上線。
- 用 `on()` 只貼外牆時，一定要另外用 `prism()` 蓋屋頂，否則從頂樓往下看會看到大樓內側。
- 防閃爍的深度規則在 `js/core.js` 開頭，全頁材質共用；自寫著色器的材質要保留 `#include <color_fragment>` 與 logdepthbuf 片段才會生效。

## 共用運鏡與剪輯 Skill
- 設計影片分鏡、組合運鏡手法或使用 `tools/render-video.js` 匯出片段前，先閱讀 [skills/cinematic-camera/SKILL.md](skills/cinematic-camera/SKILL.md)（涵蓋 8 大通用運鏡手法、剪輯節奏、1 秒靜止頭尾、乾淨匯出與 `videos` 分支交付規範）。

## 產生影片並給連結
- 要做影片、匯出 MP4 或給影片下載連結時，先讀 `.agents/skills/export-video/SKILL.md` 並照步驟做：寫腳本、試算看畫面、正式算圖、上傳到 `videos` 分支、回覆連結。運鏡設計看上一節的 cinematic-camera，這份管算圖、檢查和交付。
