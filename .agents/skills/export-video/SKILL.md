---
name: export-video
description: 產生、算圖並匯出 grand-landmark 的 3D 影片（歷史時間軸、台北城、僑蓮雄鋒），上傳到 videos 分支並回覆下載連結。使用者說「做影片、錄影、匯出 MP4、Shorts、運鏡、給我影片連結」時使用。
---

# 產生影片並給下載連結

交付的是**可以下載的連結**，不是「影片在我電腦的某個資料夾」。照順序做完 5 步。指令都在 repo 根目錄執行，需要 Node 22 以上和 Chrome 或 Edge。

## 1. 寫運鏡腳本
- 鏡頭怎麼設計、怎麼剪接，先讀 `skills/cinematic-camera/SKILL.md`。
- 先讀 `DIRECTOR_PROMPT.md`（Director v2 的欄位、運鏡種類、地標名稱），把需求寫成 JSON。範例：`.agents/skills/export-video/examples/beimen-push-in.json`。
- 已經有內建運鏡時不用重寫，看 `data/shots.js`，用 `--preset <名稱>`。
- 使用者沒指定時：1080p、30 fps、直式和橫式都做（`"aspect": "both"`）。
- 要給人剪輯的素材做「乾淨版」：不寫 `card` 和 `labels`，頭尾各加一段 1 秒的 `hold`（`"drift": "none"`），方便接剪輯。要字幕標籤時另外算一版，`file` 加 `-labels`。
- `file` 用英文小寫、數字和連字號，例如 `01-push-in`，下載連結才不會變成一長串亂碼。工具會自動加上 `_16x9`、`_9x16`。
- 年份和史實以程式裡已有的為準，不要自己編字卡內容。

## 2. 先試算，親眼看過再正式算
```
node tools/render-video.js script.json --fps 1 --gpu --out ../gl-renders/preview
```
`--fps 1` 是每秒只算一格，很快。有 ffmpeg 時可拼成一張圖來看：
```
ffmpeg -y -i ../gl-renders/preview/01-push-in_16x9.mp4 -vf "scale=640:-1,tile=3x2" -frames:v 1 ../gl-renders/preview/sheet.png
```
直式和橫式都要看，確認：
- **年代對**：1884 年應該是農田、城牆和紅色城門。看到現代馬路和大樓就是算錯場景，不要往下做。
- 主角在畫面裡、沒被擋住，鏡頭沒穿進房子或地面。
- 房子沒有半沉、樹沒有浮空、夜景不會太暗。低解析度看不出來，所以試算也用 1080。

不對就改腳本再試算。

## 3. 正式算圖
```
node tools/render-video.js script.json --gpu --out ../gl-renders/final
```
- 輸出放 repo 外面，不要把影片加進 `main` 或功能分支。
- 沒裝 ffmpeg 也可以，工具會自動改用瀏覽器編碼。
- 沒有顯示卡就拿掉 `--gpu`，會慢很多。Linux 容器要加 `--no-sandbox`，找不到瀏覽器時加 `--chrome <路徑>`。
- 時間太久會被中斷時，直式、橫式分開跑（`--aspect 9:16`、`--aspect 16:9`），在背景執行並看進度，不要重複啟動同一支。
- 看到 `❌` 或 `PAGEERR` 就是失敗，先查原因。

算完抽一張中間和最後的畫面再看一次，並確認秒數、尺寸符合需求。

## 4. 上傳並取得連結
影片放在 `videos` 分支，每個主題一個英文資料夾（已有 `taipei-1945`、`xiezhai`、`zhongshan`）。這個分支和網站無關，推上去不會改到網站。
```
node .agents/skills/export-video/scripts/publish.js <主題資料夾> ../gl-renders/final/01-push-in-1920x1080-clean.mp4 ../gl-renders/final/01-push-in-1080x1920-clean.mp4
```
上傳前先改檔名，和影片區現有的一致：`<編號>-<名稱>-<寬>x<高>-clean.mp4`，有字幕標籤的版本結尾用 `-labels`。
程式會上傳、逐一確認連結真的能下載，再印出連結。
- 在要走代理的雲端環境，指令前加 `NODE_USE_ENV_PROXY=1`，不然會確認不到連結。
- **影片區是公開的**，有連結的人都能下載。畫面含個人資料或未授權素材時先問 Sean，不要上傳。
- GitHub 單檔上限 100 MB。超過就縮短秒數、分段，或用 ffmpeg 提高 `-crf`（例如 20）重新壓縮。
- 同名檔案預設不會覆蓋。Sean 要換掉舊版時才加 `--replace`，其他情況換檔名（`-v2`）。
- 不要 force-push `videos`，也不要把它合併到 `main`。

## 5. 回覆使用者
每支影片一行：名稱、比例、秒數、檔案大小、下載連結。連結要用程式印出來而且確認過的，不要自己拼。沒上傳成功就直說，並附上錯誤訊息。

上傳 YouTube、寄信或發佈到其他地方都不在這個 skill 裡，要 Sean 另外同意。
