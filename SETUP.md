# ShowMe 1.0.0 · 本機 MCP 與 CLI

使用 Node.js 22+。在解壓後的套件根目錄執行以下命令。第三行會真的跑一次範例並在 mcp-check-* 保留測試輸出。

~~~powershell
npm.cmd ci
npm.cmd run browser
npm.cmd test
node config.mjs
~~~

最後一行會印出符合目前安裝位置的兩份設定，不改動任何檔案。第一段 TOML 可合併至 Codex 的 config.toml，第二段 JSON 可合併到 Claude Code 專案的 .mcp.json。保留既有伺服器設定。重新載入用戶端後確認出現 showme。使用 stdio，不需開網路連接埠。直接啟動請用 node server.mjs，避免 npm 額外輸出到標準輸出。

## 第一次試用

向已連線的 Agent 提出以下要求。

> 用 examples/digest.json 製作可離線使用的三步教學，交付圖文和展示影片。確認三步順序正確、圖片完整、影片可以播放，再提供本機連結。

- validate 只驗證資料結構及來源，不驗證網頁元素。generate 啟動一個背景工作，每個伺服器一次處理一件，逾時十分鐘。請勿重送。status 回傳 running、failed 或 complete，若 complete 可附 preview 整數從 1 開始取回單張 JPEG。只有同一個伺服器工作階段能查詢 id。不要將敏感圖片傳入模型。
- 預設只允許內建示範。如需自有測試站，在設定的 env 加入 SHOWME_ORIGIN，例如 http://127.0.0.1:3000，不能帶路徑或尾端斜線。flow.url 可帶路徑。只適用可信任且可重設的本機 HTTP 測試站，操作會實際點擊。此限制不等於網路隔離。下方 CLI 的網址規則獨立於 MCP。
- 設定範例將結果放到 drafts/工作ID/guide，輸入保留於同層 flow.json。未提供 SHOWME_OUTPUT 則放在使用者 Documents/ShowMe。請避免在版本庫提交草稿。輸出包含未經人工檢查的完整畫面與文字，發布前應逐張審查。未提供自動發布功能。

# ShowMe CLI 1.0.0

使用 Node.js 22+。解壓後在含 package.json 的目錄開啟 PowerShell，依序執行。首次安裝需要網路，無須 API Key 或 Chrome 擴充功能。

~~~powershell
npm.cmd ci
npm.cmd run browser
npm.cmd run demo
~~~

打開 showme-output/guide.html。README.md 連結 images/ 與 demo.gif，請一起保留。guide.zip 是精簡文件包，不含影片或動圖。demo.webm 是無聲影片。再次執行時請指定新目錄。

## 自訂流程

~~~json
{"url":"http://localhost:3000/settings","title":"修改偏好設定","style":"ink","steps":[
 {"text":"開啟設定","click":"#settings","mask":[".profile"]},
 {"text":"切換佈景","click":"#theme"}
]}
~~~

存為 flow.json 後執行 node cli.mjs flow.json new-guide。父目錄須存在，輸出目錄須不存在。失敗會保留不完整的資料夾。stdout 最後一行為 JSON，過程及錯誤寫入 stderr。驗證指令 node verify.mjs 會自建本機測試站並保留 check-* 測試結果。

- 支援 1–25 個點擊步驟。每一步先截圖再實際點擊，最後一次操作的結果不會額外截圖。每個 click 是唯一 Playwright 定位字串。使用穩定的 CSS 或 data-testid。每一步都需列出該畫面所有需遮罩的選擇器，找不到指定遮罩會報錯。文字及標題需自行檢查。
- 預設每步兩秒。錄製視窗 1280×720，橫式 GIF 640×360。只處理合成示範資料，不支援登入、文字輸入或多分頁。
- 目前只接受本機 HTTP 或內建 example.invalid 示範。外部資源可能被阻擋。只對可信任且可重設的測試站執行，點擊會真的修改網站狀態。請勿將此工具當作網路隔離環境。
- 在此資料夾開啟 Codex 或 Claude Code，要求「依 examples/digest.json 生成新教學，驗證產物，保留本機草稿」。提供 AGENTS.md 與 CLAUDE.md 指引。可選用上方 MCP 服務。
- extension 是 Chrome 與 CLI 共用的渲染程式。第三方授權見 extension/*LICENSE*。





## 動畫工作室

勾選已檢查畫面後按「動畫工作室」，選擇 16:9 橫式、1:1 方形或 9:16 直式，再選「瀏覽器外框」或「極簡」。有點擊位置的直式步驟會同時呈現全頁及局部放大圖。重拍截圖沒有座標，因此只會顯示全頁。影片為無聲。錄製時請保持分頁可見。若瀏覽器不支援 H.264 MP4，請使用 WebM。比例與外框只套用於本次動畫，不會保存至草稿。GIF 尺寸為影片寬高的一半。
CLI 範例：node cli.mjs examples/portrait.json portrait-output。CLI 和 MCP 都支援 ratio（wide、square、tall）、frame（browser、plain）和 mp4（布林值）。預設 wide、browser、false。啟用 mp4 後會額外輸出 demo.mp4。若編碼器不支援，保留 WebM 並回報錯誤。
## 品牌配色
在「教學配色」選擇六款主題，或按色塊選取品牌色。HTML 教學、GIF、MP4 與 WebM 共用配色。Markdown 使用閱讀器預設樣式。自訂色會寫入草稿，建議用 0.9.5 以上版本開啟。新增的顏色不會套用至舊下載檔。
CLI 與 MCP 的 style 可指定 iris、ink、sand、mint、lagoon、berry 或六位十六進位色碼（例如 "#5034cf"）。本機展示頁可試色，再點 Use … in Studio 進入編輯器。

## 免安裝編輯與時間軸
以桌面 Chrome 開啟 Studio.html，按「新建教學」清空範例。按「匯入圖片」或拖放圖片到虛線區。可混用 PNG、JPEG 和 WebP，每張上限 20 MB，長邊最多保留 1440 像素，透明處會轉白並儲存為 JPEG。每份最多 25 步、草稿上限 8 MB。拖曳左側縮圖或按上下箭頭排序。新增文字步驟可做片頭、片尾。

每步可固定 1–5 秒或套用動畫工作室預設值，並選擇自動運鏡、只縮放或靜態畫面。點時間軸分段或拖曳滑桿預覽。匯出會從頭開始。固定秒數與動畫會保存到草稿，全域預設秒數、比例與外框僅適用本次工作階段。

關閉或重新整理前，請先匯出 → 儲存草稿。離線版現可直接開啟草稿。錄製和分頁重拍仍需擴充功能。
## 編輯器與匯出
首頁提供 Start blank 與範例入口。草稿容量顯示十進位 MB，含文字及 JPEG 資料。總秒數依各步設定與動畫工作室的預設時間計算。刪除步驟後可用「復原刪除」找回最近一個被刪除的步驟，限同一份草稿且最多 25 步。此功能不能復原遮罩、圖片移除或重拍。

離線版有未儲存內容時會向瀏覽器要求離開提醒。瀏覽器可能略過提示。按下儲存草稿並發出下載請求後提醒即解除，請確認檔案實際下載成功才關閉頁面。

## 從 0.9.x 升級
更新前先另存並核對草稿。保留前版原始資料夾和未修改的備份，停用前版後載入新資料夾，再開啟草稿確認步驟、文字、遮罩與秒數。獨立資料夾可能產生不同擴充功能 ID。若需要回復，請停用新版，重新啟用舊資料夾，開啟先前備份。詳細限制見 RELEASE.md。
