---
description: grand-landmark 專案開發、版號同步與啟動驗證規範
---

# grand-landmark 專案規範

- 本專案已獨立於 `games` 之外，所有新功能與修復只修改 `grand-landmark`，不要回頭改動 `games/qiaolian`。
- `index.html` 中所有由 `js/hq.js`、`js/install.js` 等綁定的彈窗與 UI 元素（如 `#hqm`、`#a2hs`、`#a2hs-m`）必須放在 `<script>` 標籤之前。
- 跨檔案共用的頂層 `const`/`let`（如 `MM`、`decoCat`）必須宣告於首次被存取之前，避免 TDZ `ReferenceError`。
- 在 Windows PowerShell 5.1 執行 `node tools/bump_version.js` 時，務必傳入明確時間戳記（如 `yyyy-MM-dd.HHmm`），不可傳入空字串 `""`。
- 推送前先執行 `node --check` 與啟動驗證，確認無 JS 執行期錯誤且 `#load` 正常移除。
