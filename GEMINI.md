---
description: grand-landmark 專案開發、版號同步與啟動驗證規範
---

# grand-landmark 專案規範

- 本專案已獨立於 `games` 之外，所有新功能與修復只修改 `grand-landmark`，不要回頭改動 `games/qiaolian`。
- `index.html` 中所有由 `js/hq.js`、`js/install.js` 等綁定的彈窗與 UI 元素（如 `#hqm`、`#a2hs`、`#a2hs-m`）必須放在 `<script>` 標籤之前。
- 跨檔案共用的頂層 `const`/`let`（如 `MM`、`decoCat`）必須宣告於首次被存取之前，避免 TDZ `ReferenceError`。
- 在 Windows PowerShell 5.1 執行 `node tools/bump_version.js` 時，務必傳入明確時間戳記（如 `yyyy-MM-dd.HHmm`），不可傳入空字串 `""`。
- 推送前先執行 `node --check` 與啟動驗證，確認無 JS 執行期錯誤且 `#load` 正常移除。
- 修改完成並通過語法與啟動驗證後，直接 `commit` 並 `push` 到 `origin/main`，不必再額外詢問確認（但仍不可更動或暫存 `js/games.code-workspace`）。
- 收到非單純小修的請求時，不要直接動手修改；先簡短確認理解並說明修改計畫，並使用可點選按鈕（`ask_question`）讓使用者一鍵確認後再執行。

## 上線前畫面檢查（防閃爍、防空心）
- 新增或修改大樓後，除了啟動檢查，也要跑 `tools/check-render.js`（可用 `0/3`、`1/3`、`2/3` 分三份同時跑）。任何一棟出現「要修」就不要上線。
- 用 `on()` 只貼外牆時，一定要另外用 `prism()` 蓋屋頂，否則從頂樓往下看會看到大樓內側。
- 防閃爍的深度規則在 `js/core.js` 開頭，全頁材質共用；自寫著色器的材質要保留 `#include <color_fragment>` 與 logdepthbuf 片段才會生效。
