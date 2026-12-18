# 築夢人生

以台灣營造業為背景的文字放置經營遊戲：從工程行一路做到甲等綜合營造業。

- 網頁版：https://franklin7086.github.io/zhumeng/
- 問題回報：https://github.com/FrankLin7086/zhumeng/issues
- 隱私權政策：privacy.html

## 檔案結構

| 路徑 | 內容 |
|---|---|
| `index.html` | 整個遊戲（單一檔案） |
| `manifest.webmanifest`、`sw.js`、`icons/` | 可安裝到手機桌面、離線遊玩 |
| `privacy.html` | 隱私權政策（Google Play 上架必填） |
| `app/` | Android App（Capacitor 包裝，內含遊戲檔） |
| `.github/workflows/android.yml` | 在 GitHub 上產生 Google Play 用的 `.aab` |

## 改版流程

1. 修改 `index.html`，同時把 `VERSION` 和 `sw.js` 裡的 `CACHE` 改成新版本號。
2. 推上 GitHub，網頁版約 1 分鐘後更新。
3. 要更新 App：Actions → 「Android App 打包」→ Run workflow，輸入版本名稱；完成後下載 `zhumeng-aab`，上傳到 Google Play Console。

## 開發測試

網址後面加 `?dev=1`，「公司」分頁最下面會出現快轉與「直接升到下一階段」。

## Android 上傳金鑰（GitHub Secrets）

| Secret | 內容 |
|---|---|
| `KEYSTORE_BASE64` | 上傳金鑰檔（.jks）的 base64 |
| `KEYSTORE_PASSWORD` | 金鑰庫密碼 |
| `KEY_ALIAS` | 金鑰別名 |
| `KEY_PASSWORD` | 金鑰密碼 |

金鑰檔請另外備份在安全的地方。Google Play 啟用「Play 應用程式簽署」後，遺失上傳金鑰可向 Google 申請重設，但會耽誤更新。
