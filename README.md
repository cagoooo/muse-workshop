# Muse 研習：讓 AI 助理幫老師跑腿

桃園市龍潭區石門國民小學・阿凱老師的 Muse 入門實作研習。

- 研習簡報：<https://cagoooo.github.io/muse-workshop/>（手機、平板自動切成閱讀版；電腦按 `R` 可切換）
- Muse 指令組合器：<https://cagoooo.github.io/muse-workshop/builder/>

## 結構

| 路徑 | 說明 |
|---|---|
| `index.html` | 研習簡報（34 張，單檔，圖片內嵌） |
| `builder/index.html` | Muse 指令組合器（單檔，80 個情境） |
| `sw.js`、`sw-register.js`、`version.json` | Service Worker 與「有新版本」提示（簡報與組合器各一套，作用範圍分開） |
| `.github/workflows/deploy.yml` | 推到 `main` 自動部署到 GitHub Pages，並把 `__BUILD_VERSION__` 蓋成「提交時間＋提交雜湊」 |

版本提示預覽：網址後面加 `?swdemo=1`。

「加到手機主畫面」（`builder/install.js`）：Android 與電腦 Chrome 直接跳系統安裝視窗；iPhone 與 LINE 內建瀏覽器改顯示圖文步驟。預覽各情況：網址後面加 `?installdemo=ios`、`android`、`line`、`desktop`。

Made with ❤️ by [阿凱老師](https://cagoooo.github.io/Akai/)
