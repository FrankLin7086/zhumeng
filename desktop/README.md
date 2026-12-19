# 築夢人生 桌面版

把網頁版用 Electron 包成 Windows 程式，之後上 Steam 用。

## 打包
GitHub → Actions →「桌面版打包」→ Run workflow。完成後在該次執行頁面下載 `zhumeng-win-x64`（zip）。
解壓縮後執行 `ZhumengRensheng.exe`。存檔在使用者的 AppData，與網頁版、手機版互不相通（可用存檔碼搬移）。

## 上 Steam 還需要（要 Frank 本人處理）
1. Steamworks 開發者帳號與 Steam Direct 上架費（每款 100 美元）。
2. 商店頁素材：膠囊圖、截圖、宣傳片、說明文字。
3. 用 SteamPipe 上傳這個 zip 的內容；成就與雲端存檔要另外接 Steamworks SDK（尚未接）。
4. 程式尚未做程式碼簽章，Windows 第一次執行會跳出 SmartScreen 提示。
