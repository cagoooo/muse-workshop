# Meta Muse AI 教師研習簡報與指令組合器（讓 AI 助理幫老師跑腿）

桃園市龍潭區石門國民小學・阿凱老師製作的繁體中文 Meta Muse 入門實作研習教材與免費提示詞工具，協助班導師、科任老師與行政同仁安全上手 AI 助理（非 Meta 官方產品）。

## 快速入口

- 📑 **研習簡報（34 張）**：<https://cagoooo.github.io/muse-workshop/>（手機、平板自動切成閱讀版；電腦按 `R` 可切換、`F` 全螢幕、`N` 顯示講者備註）
- 🧸 **Muse 指令組合器（80 個情境）**：<https://cagoooo.github.io/muse-workshop/builder/>（免費免登入，100% 瀏覽器本機組合，不傳送個資）
- 🎬 **石門國小研習完整影片（YouTube，含繁中字幕與 27 段章節）**：<https://www.youtube.com/watch?v=BM9z1edWZiE>（[從 46:24 直接看指令組合器實作](https://www.youtube.com/watch?v=BM9z1edWZiE&t=2784s)）
- 📝 **教學長文與三個可直接複製的範例**：<https://cagoooo.github.io/Akai/blog/muse-workshop-155-ai-assistant-for-teachers/>
- 🧰 **阿凱老師教育科技創新專區 #155 工具卡**：<https://cagoooo.github.io/Akai/tool/155/>

## 核心亮點

- **四塊積木下指令公式**：目標、範圍、格式、限制（加上選填的定時排程），讓老師不必背複雜提示詞語法
- **80 個教學與生活情境**：
  - **班導師（16 個）**：家長通知單、回覆家長訊息、班級獎勵與班規、期末評語範本、校外教學專區等
  - **科任老師（28 個）**：出題練習題、分層學習單、評量規準 rubric、找教學素材，以及國英數自社藝音體資健綜本土語專屬情境
  - **行政・處室（12 個）**：公文重點、會議紀錄整理、校網活動報導、教具三家賣場比價、滿意度問卷等
  - **生活日常（24 個）**：每日行程簡報、一週晚餐菜單與採買、週末親子出遊、拍照問說明書與洗標等
- **純本機隱私與安全界線**：指令組合器不連網、不送出任何文字，按「存起來」只存在目前瀏覽器；簡報完整示範如何關閉 AI 模型訓練、不放學生個資，以及寄信／購買前先由本人核對

## 常見問題（FAQ）

**Q：指令組合器免費嗎？會消耗 Meta Muse 的額度嗎？**  
A：簡報與指令組合器完全免費、免登入，只在瀏覽器本機拼出提示詞文字，不會消耗任何 AI 額度；貼到 Meta Muse 執行時才適用 Meta 當下的免費或訂閱額度。

**Q：這些提示詞只能用在 Meta Muse 嗎？**  
A：不會受限，「目標、範圍、格式、限制」四段式提示詞同樣適用於 ChatGPT、Gemini 與 Claude。

**Q：學校想辦一節課或 90 分鐘的教師研習，可以直接用這份簡報嗎？**  
A：可以直接投影使用，簡報內附 90 分鐘時程表與每頁講者備註（按 `N` 開啟），若只有一節課也可直接帶老師用指令組合器練習「家長通知單」與「公文重點」。

## 專案結構

| 路徑 | 說明 |
|---|---|
| `index.html`、`assets/` | 研習簡報（34 張投影片、閱讀版、常見問答與獨立圖片資產） |
| `builder/index.html`、`builder/assets/` | Muse 指令組合器（80 個情境、靜態情境目錄與常見問答） |
| `llms.txt`、`sitemap.xml` | 給搜尋引擎與 AI 助理讀取的索引與網站地圖 |
| `sw.js`、`sw-register.js`、`version.json` | Service Worker 與「有新版本」提示（簡報與組合器各一套，作用範圍分開） |
| `.github/workflows/deploy.yml` | 推到 `main` 自動部署到 GitHub Pages，並把 `__BUILD_VERSION__` 蓋成「提交時間＋提交雜湊」 |

版本提示預覽：網址後面加 `?swdemo=1`。

「加到手機主畫面」（`builder/install.js`）：Android 與電腦 Chrome 直接跳系統安裝視窗；iPhone 與 LINE 內建瀏覽器改顯示圖文步驟。預覽各情況：網址後面加 `?installdemo=ios`、`android`、`line`、`desktop`。

Made with ❤️ by [阿凱老師](https://cagoooo.github.io/Akai/) ・桃園市龍潭區石門國民小學
