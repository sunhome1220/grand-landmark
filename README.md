# Grand Landmark（僑蓮雄鋒 3D 完工及周邊圖）

板橋江子翠「僑蓮雄鋒」3D 完工示意模型與周邊地標檢視（Three.js）。

- 公開網址：https://sunhome1220.github.io/grand-landmark/

## 檔案結構

- `index.html`：主頁面與控制列
- `css/style.css`（基本）、`css/panels.css`（面板、標籤）、`css/layout.css`（手機與橫拿版面，最後載入）
- `data/terrain.js`、`data/geo.js`：地形高程、YouBike 與戶別資料
- `js/loadbar.js`：載入進度條（開頁、時間軸、更新版本、用到才載入的資料共用）和每個檔案的中文名稱；新增檔案時在名稱表補一行，沒補會直接顯示檔名
- `js/boot-cache.js`：更新時先顯示剛才的畫面、把年份比對的結果存在瀏覽器（改到的物件才重算）
- `js/`：依 `index.html` 的順序載入，前面的檔案不能在載入當下用到後面檔案的東西
- 文化路二段、雄鋒西南側 11 棟舊大樓的外牆與屋頂：`js/wenhua-towers.js`（依據、推估處在檔頭；取代 `data/near1k.js` 同編號的素色輪廓，看過去年份時整棟收起來）
- 龍山寺前的艋舺公園（2026/10 改造後）：`js/bangka-park.js`；改造前（2005–2025）：`js/bangka-park-old.js`；更早的水池、公園、龍山商場、綠地：`js/bangka-park-hist.js`（依據、推估處在檔頭；照年份自動換，搜尋面板也能手動切換）
- 時間軸模式：`js/timeline.js`（切換、控制列、標籤）開頁就載入；`js/gy-core.js`、`gy-temple.js`、`gy-town.js`、`gy-river.js`、`gy-land.js`（兩個地點共用的陸地與遠山，輪廓在 `data/qingland.js`）、`gy-today.js`（建模）、`gy-light.js`（上午、黃昏、夜間）、`timeline-rec.js`（錄影模式：路徑、播放控制、手動運鏡、字卡）與 `timeline-out.js`（把取景框合成 1080 寬的影片檔，MediaRecorder）、`timeline-fly.js`（空拍機：手把與鍵盤操作）、`timeline-shot.js`（運鏡參數：檢查、網址 `?mode=time&shots=名稱` 或 `~壓縮內容`、貼上、依序錄；內建的幾組與欄位說明在 `data/shots.js`，新的運鏡需求加在那裡）第一次進入時間軸才載入，不寫在 `index.html`，但要留在 `tools/bump_version.js` 清單。史實與示意的區分寫在各檔開頭
- 時間軸的「台北城」（和貴陽街是同一個場景、同一個年份，切換只換視角；各自的年代刻度是 `GY.uE`、`FC.uE`）：`js/fc-place.js`（年代、事件、標籤、視角，開頁就載入）；`data/cityfc.js`（城內今天的大樓與街道，官方 LoD1 與 Overture 產生）、`js/fc-core.js`（座標、城牆、城門）、`fc-ximen.js`（舊西門路口今天的大樓、捷運 4 號出口、廣場）、`fc-north.js`＋`data/fcnorth.js`（北門細節與門額、鐵道部、臺北郵局、北門西側和北側的房子；一般模式靠近台北城時也會單獨載入這幾個檔，顯示四座城門）、`fc-town.js`（官署、廟、街屋、田、三線路）、`fc-west.js`（鐵路、歷代車站、中華商場、北門高架橋、北門廣場）、`fc-today.js`（今天的場景、隱藏主頁粗略方塊）、`fc-rec.js`（夜燈、錄影鏡頭與字卡）和貴陽街一起載入，也要留在 `tools/bump_version.js` 清單。網址 `?mode=time&place=fc`；分享連結多一個 `gp=fc`，沒有就是貴陽街
  - 建築與基地：`core`、`podium`、`tower`、`site`、`facades`、`roofs`
  - 周邊：`surroundings`、`skyline`、`terrain`、`fireworks`、`traffic`、`river` 等
  - 室內：`interior-plans`（格局）、`interior-mep`（管線）、`interior-core`（材質與設定）、`interior-furniture／fixtures／storage／doors／lobby`（各步驟），`interior-build` 依序呼叫，共用物件是 `ROOM`
  - 氣流：`vent`、`airflow-base／field／cook／smoke／legend`、`airflow`，共用物件是 `AIRX`
  - 操作：`labels`、`views`、`panels`、`lighting`、`hq`、`install`、`stage`、`walk`、`airflow-ui`、`app`（主迴圈）
  - 搜尋建案：`find-items`、`find-sight`、`find-view`、`find`，共用物件是 `FINDX`；歷史頁（`taipei/` 與時間軸模式）的搜尋是 `history-find`
  - 淡江大橋、河口兩岸、新北跨河煙火：`danjiang`（鏡頭靠近才載入 `data/danjiang.js`）
  - 可拖曳的空拍機（3D 頁與歷史頁共用，螢幕搖桿／鍵盤／手把，飛行中可換年代、可搜尋）：`js/drone.js`、`css/drone.css`；錄影模式的手把空拍機是另一支 `timeline-fly`
  - 空拍機飛行遊戲（計時賽、送貨賽、挑戰連結，只有 3D 頁）：`js/drone-game.js`、`css/drone-game.css`；加任務改 `SPOT`、`JOBS`（順序就是連結裡的代號，只能往後加）
  - 空拍機小地圖：`js/drone-map.js`、`css/drone-map.css`、`img/minimap.png`（從 3D 場景正上方拍的底圖，改了路或河要重拍）
  - 101 點燈自訂文字：`js/light101.js`、`css/light101.css`（官方規則與推估處在檔頭；要亮哪幾面改 `FACES`）；3D 頁、歷史頁、時間軸模式共用，時間軸裡 101 完工後的夜間才亮

建築的開工、完工時間寫在 `data/dates.js`（來源與推估規則在檔頭），`js/years.js` 依年份顯示未開工、施工中、完工；四張實景照量到的工地進度在同檔的 `YRO`。一般房子的完工年在 `data/years-old.js`（內政部實價登錄、新北市使用執照），由 `js/years-old.js` 在第一次看過去的年份時載入；查不到的照現況顯示。

單一程式檔以 30 KB 左右為原則，明顯超過就依功能拆開；`vent`、`interior-plans`、`southwest`、`hq` 內容單一，暫不拆（`data/` 是工具產生的資料，不受此限）。新增檔案要加進 `index.html`（歷史頁也用到的，再加進 `taipei/index.html`）；版本號由 `tools/bump_version.js` 自動涵蓋 `css/`、`data/`、`js/` 的檔案。
- `og.png`：分享預覽圖
- `version.js`：版本號與更新提示（由工具產生，勿手動修改）

## 本機預覽

```bash
python -m http.server 8000
```
開啟 `http://localhost:8000/`。

## 改版同步版本號

修改程式後執行以下任一指令，自動更新 `version.js`、`js/filever.js` 與網頁的 `?v=` 快取參數。每個檔案各有自己的版本（最後修改的版本號-內容指紋），沒改的檔案版本不變，使用者更新時只下載有改的。程式裡之後才載入的檔案，網址用 `fileUrl('js/…')` 取得：

```bash
node tools/bump_version.js 2026-xx-xx.xxxx "更新說明"
# 或
NOTE="更新說明" bash tools/sync.sh
# NOTE 會自動加進 data/changelog.js（頁面的「更新紀錄」），請用一句白話寫這次多了什麼
```

## 版權

© 2026 Wang, Sean（sunhome77777@gmail.com），保留一切權利。公開原始碼不代表開放授權，詳見 [COPYRIGHT.md](COPYRIGHT.md)。
