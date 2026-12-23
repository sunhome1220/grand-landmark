# Grand Landmark（僑蓮雄鋒 3D 完工及周邊圖）

板橋江子翠「僑蓮雄鋒」3D 完工示意模型與周邊地標檢視（Three.js）。

- 公開網址：https://sunhome1220.github.io/grand-landmark/

## 檔案結構

- `index.html`：主頁面與控制列
- `css/style.css`：樣式
- `data/terrain.js`、`data/geo.js`：地形高程、YouBike 與戶別資料
- `js/core.js`、`js/tower.js`、`js/surroundings.js`、`js/interior-plans.js`、`js/interior-core.js`、`js/daylight.js`、`js/app.js`：3D 場景、室內格局、日照與互動程式（依序載入）
- `og.png`：分享預覽圖
- `version.js`：版本號與更新提示（由工具產生，勿手動修改）

## 本機預覽

```bash
python -m http.server 8000
```
開啟 `http://localhost:8000/`。

## 改版同步版本號

修改程式後執行以下任一指令，自動更新 `version.js` 與 `index.html` 的 `?v=` 快取參數：

```bash
node tools/bump_version.js 2026-xx-xx.xxxx "更新說明"
# 或
NOTE="更新說明" bash tools/sync.sh
# NOTE 會自動加進 data/changelog.js（頁面的「更新紀錄」），請用一句白話寫這次多了什麼
```
