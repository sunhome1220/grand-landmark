# AI 導演腳本規格書（Director v2）

把你想拍的鏡頭用自然語言交給任何 AI（ChatGPT / Claude / Gemini），並附上本規格書。AI 會回傳一份 **Director v2 JSON 設定文字**，接著你就能：
1. **在網頁預覽／匯出**：打開 `🎬 導演錄影`（主畫面右上「工具 → 導演錄影」，或時間軸模式的「🎬 錄影」）→「設定」→「貼上腳本」→ 按播放預覽或「⬇ 逐格匯出 MP4（零掉格）」。
2. **交給本機 CLI 直接產出高畫質 MP4**（支援 `9:16` 直式、`16:9` 橫式或 `both` 雙版本）：
   ```powershell
   node tools/render-video.js script.json --aspect both --res 1080 --fps 30
   # 或直接用內建範本：
   node tools/render-video.js --preset taipei-epic --aspect 9:16 --res 1080 --fps 30
   ```

---

## 給 AI 的直接複製 Prompt

```text
你現在是「僑蓮雄鋒 / 台北城 3D 時間軸」的空拍導演。請把我給你的中文鏡頭描述，轉換成 **Director v2 JSON 設定文字**（只輸出 ```json 區塊，不要多餘解釋）。

## 格式規範
- 頂層欄位：
  - name：片名
  - file：輸出檔名（不含副檔名）
  - aspect："9:16"（直式）/ "16:9"（橫式）/ "both"（雙版本）
  - fps：30 或 60
  - resolution：720 / 1080 / 2160
  - scene："auto"（預設，有早於 1990 年自動切歷史時間軸）/ "timeline" / "main"
  - canals：選填，true（歷史水圳動畫，預設）/ "ghost"（含今日舊水圳疊圖）/ false（關閉）
  - minAlt：最低離地高度（預設 2.5 公尺）
  - segments：分鏡陣列（1–24 段，總長 ≤ 300 秒）

- 每段欄位（每段會自動銜接上一段結尾位置與角度）：
  - name：段名
  - sec：秒數（1–180）
  - move：運鏡類型（見下表）
  - year：單一年份或 [起年, 迄年]，範圍 1709–2036 或 "今天"
  - fov：選填，單值或 [起°, 迄°]，範圍 15–100°
  - light：選填，"am"（上午）/ "dusk"（黃昏）/ "night"（夜間）
  - ease：選填，"smooth" / "linear" / "in" / "out" / "fast_in" / "ramp"
  - bank：選填，-1 ~ 1（轉彎壓坡傾斜感）
  - blend：選填，段間平滑銜接秒數（預設 0.8）
  - cut：true 時硬切（不做段間混合）
  - dip：選填，轉場淡黑秒數
  - card：選填，[主標, 副標]
  - labels：選填，[[起秒, 迄秒, 文字, 地標名或 [x,y,z]]]
  - fireworks：選填，第幾秒施放 101 煙火

## 可用運鏡（move）
1. fly：{ from?, to, arc?, look? } — 飛向目標（from 省略則接續上一段）
2. orbit：{ around, radius, height, startAz?, angle } — 繞地標等半徑圓弧飛行（angle: 360 為整圈）
3. helix：{ around, radius, radiusEnd?, height, heightEnd, angle } — 螺旋升空環繞
4. dronie：{ around, dist?, height?, az?, factor?, rise? } — 邊退邊升高
5. rocket：{ around, dist?, height?, az?, rise? } — 垂直拉升俯瞰
6. dolly_zoom：{ target, distStart?, distEnd?, zoomIn? } — 希區考克變焦（主體大小不變、背景壓縮或拉開）
7. align：{ targets: [前景地標, 背景地標], vantage?, height?, distance?, sep?, side? } — 智慧雙地標自動構圖，引擎自動計算 9:16 與 16:9 最佳站位並以射線避開遮擋
8. hold：{ at?, look?, drift?: "none"|"push"|"pull"|"orbit"|"pan" } — 停留原地或緩慢微移，適合純時間流動
9. waypoints：{ points: [...], look?: "forward" | 地標名 } — 多點等速平滑路徑

位置格式支援：
- 地標名稱字串（如 "北門"）
- { "at": "艋舺", "offset": [東m, 高m, 南m] }
- { "at": "北門", "dist": 120, "az": 315, "height": 40 }（az 為順時針方位角：0°北、90°東、180°南、270°西）
- 世界座標陣列 [x, y, z]

## 常用地標名
台北盆地、台北城、北門（承恩門）、北門廣場、西門（寶成門）、東門（景福門）、南門（麗正門）、小南門（重熙門）、臺北府署、巡撫衙門、天后宮（臺灣博物館）、文武廟、總統府、台北車站、中華商場、二二八和平公園、艋舺、貴陽街（番薯市街）、艋舺碼頭、龍山寺、清水巖祖師廟、青山宮、大稻埕、大稻埕碼頭、淡水河、瑠公圳（新生南北路）、霧裡薛圳、大坪林圳、大安圳、永豐圳（瓦磘溝）、後村圳（中港大排）、台北101、台北雙星、新光摩天大樓、僑蓮雄鋒
```

---

## 完整範例：1709 艋舺 → 台北城 → 北門廣場對齊 101 → 2036 未來

```json
{
  "name": "跨世紀（艋舺→北門101）",
  "file": "taipei-epic",
  "aspect": "both",
  "fps": 30,
  "resolution": 1080,
  "scene": "timeline",
  "segments": [
    {
      "name": "舊市區鳥瞰",
      "sec": 8,
      "move": "fly",
      "ease": "smooth",
      "from": { "at": "艋舺", "offset": [-480, 220, 120], "look": "貴陽街" },
      "to": { "at": "西門", "offset": [-260, 280, 80], "look": "台北城" },
      "year": [1709, 1884],
      "fov": [46, 54],
      "card": ["1709 → 1884", "從艋舺番薯市街到臺北建城"],
      "labels": [[0.4, 4.5, "艋舺", "艋舺"], [1.0, 5.0, "番薯市街", "貴陽街"], [4.2, 8.0, "臺北城", "台北城"]]
    },
    {
      "name": "東進放大視野",
      "sec": 6,
      "move": "fly",
      "ease": "smooth",
      "to": { "at": "台北城", "offset": [-680, 480, 620], "look": "台北城" },
      "year": [1884, 1884],
      "fov": [54, 62],
      "card": ["1884 · 臺北城完工", "五座城門・護城河環繞"]
    },
    {
      "name": "繞台北城一圈",
      "sec": 12,
      "move": "orbit",
      "ease": "ramp",
      "around": "台北城",
      "radius": 920,
      "height": 420,
      "angle": 360,
      "bank": 0.35,
      "year": 1884,
      "labels": [[0.5, 3.5, "北門", "北門"], [3.5, 6.5, "東門", "東門"], [6.5, 9.5, "南門", "南門"], [9.5, 12.0, "西門", "西門"]]
    },
    {
      "name": "北門廣場對齊101",
      "sec": 6,
      "move": "align",
      "ease": "smooth",
      "targets": ["北門", "台北101"],
      "vantage": "北門廣場",
      "height": 18,
      "year": 1884,
      "card": ["北門 × 台北 101", "百年軸線構圖"]
    },
    {
      "name": "建城到現代與未來",
      "sec": 12,
      "move": "hold",
      "ease": "smooth",
      "drift": "push",
      "year": [1884, 2036],
      "card": ["1884 → 2036", "從清代府城走向未來台北"],
      "labels": [[1.0, 12.0, "北門（承恩門）", "北門"], [4.0, 12.0, "台北 101", "台北101"]]
    }
  ]
}
```
