---
name: cinematic-camera
description: grand-landmark 專案的電影運鏡手法與剪輯規範（供 Claude、Gemini、Muse 等多個協作 Agent 共用）。當使用者要求設計鏡頭、製作新地點影片片段、組合多種運鏡，或使用 Director v2 JSON / tools/render-video.js 算圖匯出時使用。
---

# 電影運鏡手法與剪輯規範（grand-landmark）

本專案內建 **Director v2** 語意化運鏡引擎（`js/director.js`）、**運鏡手法組合器**（`js/camera-grammar.js`）與無外部依賴算圖 CLI（`tools/render-video.js`）。
所有鏡頭設計以**通用電影攝影與剪輯語言**為基準，不模仿特定受版權保護的作品畫面。

## 1. 八大通用運鏡手法（單選或多選串接）

| 代碼 | 名稱 | 鏡頭語言與適用情境 | Director v2 對應 | 建議秒數 |
| :--- | :--- | :--- | :--- | :---: |
| `push_in` | **俯瞰推近** | 高空確立基地幾何與街廓後緩慢推近（如馬蹄形平面開場） | `fly`（高處 → 近景，`ease: smooth`） | 6–8s |
| `courtyard_glide` | **穿越天井／迴廊** | 低空平滑滑過中庭、拱門或廊道，營造空間臨場感 | `orbit` / 低空 `fly` | 6–8s |
| `timelapse_lock` | **同機位時代切換** | 機位完全鎖定不動，讓年份由過去流向現代，最適合疊年份卡 | `hold` + `year: [y0, y1]` | 8–12s |
| `hero_orbit` | **環繞揭示** | 等半徑弧線繞行主體，交代立面細節與前後量體關係 | `orbit`（`angle: 45–180`） | 6–10s |
| `contrast_track` | **對照橫移** | 等高水平平移，把兩種對立／並存空間放進同一鏡（如文化市場 ↔ 菜市場） | `fly` 水平平移（`arc: 0–8`） | 6–8s |
| `crane_reveal` | **垂直拉升收尾** | 由地面或天井緩慢升空，收尾帶出整座城市脈絡 | `rocket` | 6–8s |
| `dolly_zoom` | **空間壓縮** | 主體大小不變、背景透視拉開或壓縮，製造戲劇轉折 | `dolly_zoom` | 5–7s |
| `align_two` | **雙地標智慧對齊** | 自動計算同時看清前景與背景兩地標的最佳角度（如北門＋101） | `align` | 6–8s |

## 2. 攝影與剪輯專業原則

1. **景別遞進與 30° 原則**：相鄰鏡頭避免同景別微調角度硬切；建議至少改變 **30° 方位角**，或依「大遠景建立（Establishing）→ 中景主體（Medium）→ 局部特寫（Detail）→ 拉升收尾（Context）」推進。
2. **動量延續（Momentum Continuity）**：連續運鏡之間使用 `ease: "smooth"` 與適當 `blend`（預設 `0.8s`）；需要明確轉折或年份對比時才用 `cut: true` 硬切。
3. **剪輯友善頭尾（Static Handles）**：提供給剪輯師的乾淨片段，建議每段前後各留 **1 秒靜止頭尾**（`head-hold` / `tail-hold`），且**不內嵌年份卡與 UI 字幕**，方便後製自由上字、淡入淡出或做 J-cut / L-cut。
4. **對比蒙太奇（Juxtaposition）**：歷史建築題材善用「**新舊共存**」與「**文化 vs 常民日常**」對照（例如新富町文化市場 ↔ 東三水街市場、臺大醫院舊館紅磚古蹟 ↔ 東址現代高樓）。
5. **構圖與安全框（9:16 vs 16:9）**：
   - 產出 `aspect: "both"`（直式 `1080×1920` ＋ 橫式 `1920×1080`）。
   - 主體置於畫面中央略偏上，避開短影音介面頂部標題與底部字幕／時間軸遮擋區。
6. **節奏控制**：建立鏡頭 `6–8s`、時代切換 `8–12s`、特寫細節 `5–7s`、拉升收尾 `6–8s`。直式短影音整體可比橫式緊湊約 20%。

## 3. 多 Agent 協作與交付流程

1. **建模或修改地標前**：先查 `AGENTS.md`，開新分支（`claude/...`、`gemini/...`），完成後以無頭 Chrome 驗證關鍵年代與視角（確認無 `CITYFAR.B` / `CITYWH.N` / `GY.out` 通用方塊遮擋，屋頂實心不空心）。
2. **產生影片**：使用 `tools/render-video.js <script.json> --aspect both --res 1080 --fps 30 --entry taipei --gpu`（內建 WebCodecs H.264，免裝 ffmpeg；Windows 上若有 GPU 加速，每段直＋橫雙出約 30–40 秒）。
3. **交付影片**：依 Sean 習慣上傳至 **`origin/videos`** 分支（如 `<主題>/01-<名稱>-1080x1920-clean.mp4` 與 `-1920x1080-clean.mp4`），並在回覆中附上 `https://github.com/sunhome1220/grand-landmark/raw/videos/...` 直接下載連結。
4. **網頁端整合**：使用者可在「🎥 運鏡手法」面板（`js/camera-grammar.js`）多選排序 8 種手法、切換 1 秒靜止頭尾與乾淨模式，一鍵複製或下載 Director v2 JSON。
