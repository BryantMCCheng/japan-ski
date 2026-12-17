# 日本雪場即時雪況（GitHub Pages 版）

全日本 31 座主要雪場的今日營業與纜車、官方積雪與新雪、雪票、交通、
未來 7 日降雪預報與官方即時影像。純靜態網頁，免費放在 GitHub Pages，
朋友拿到連結就能開，不需登入。

## 檔案

| 檔案 | 說明 |
| --- | --- |
| `index.html` | 網頁本體（含初始雪況快照，離線打開也能看） |
| `data.json` | 雪況資料，由 GitHub Actions 定時更新，網頁開啟時讀取 |
| `assets/` | 照片 |
| `scripts/update-data.mjs` | 抓雪況的腳本（Node 20+，無需安裝套件） |
| `.github/workflows/update-snow.yml` | 定時更新設定 |

## 上架步驟

1. 在 GitHub 建立一個**公開** repo，例如 `japan-ski`（不要勾選自動建立 README）。
2. 在本資料夾執行（把 `你的帳號` 換成你的 GitHub 帳號）：

   ```bash
   git init
   git add .
   git commit -m "日本雪場即時雪況"
   git branch -M main
   git remote add origin https://github.com/你的帳號/japan-ski.git
   git push -u origin main
   ```

3. repo **Settings → Pages**：Source 選 **Deploy from a branch**，
   Branch 選 `main`、資料夾選 `/ (root)`，Save。
   約一分鐘後網址為 `https://你的帳號.github.io/japan-ski/`。
4. repo **Settings → Actions → General → Workflow permissions**：
   選 **Read and write permissions**，Save（讓自動更新能把新資料寫回 repo）。
5. **Actions** 分頁 →「更新雪況資料」→ **Run workflow** 手動跑一次確認成功。

## 自動更新

GitHub Actions 每天日本時間 07:17、13:17、19:17 執行
`scripts/update-data.mjs`，抓 Japan Ski Map 彙整的各雪場官方報告與
Open-Meteo 天氣，寫回 `data.json` 並 commit，Pages 隨即重新發布。
即時影像是官方 YouTube 直播嵌入，永遠是當下畫面。
收藏存在各自瀏覽器的本機儲存，不同步、不需登入。

公開 repo 的 Pages 與 Actions 都免費。repo 若 60 天沒有任何活動，
GitHub 會暫停排程，到 Actions 分頁重新啟用即可
（自動 commit 本身也算活動，一般不會被停）。

## 資料來源

- 雪況、票價與鏡頭索引：[Japan Ski Map](https://japanskimap.com/zh-tw/)
  （其資料來自各雪場官方頁）
- 氣溫、風速與降雪預報：[Open-Meteo](https://open-meteo.com/) 氣象模式估計

季初尚未開幕或當天未發布官方報告的雪場顯示「暫無今日報告」，
不以推測數字填充。實際狀況請以各雪場官方公告為準。

## 本機手動更新

```bash
node scripts/update-data.mjs   # 更新 data.json
```
