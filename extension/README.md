# ShowMe • 1.0.0

Record clicks on one web page. Edit once and export a README with relative image links and a self-contained HTML walkthrough. No accounts, remote services or build step.

## 在 Chrome 試用
1. 解壓縮 ShowMe-Chrome-1.0.0.zip。開啟 chrome://extensions，啟用「開發人員模式」，按「載入未封裝項目」，選擇含 manifest.json 的資料夾。將 ShowMe 釘選到工具列。
2. 開啟沒有私人資訊的 HTTP(S) 示範頁面。打開擴充功能按 Start recording，確認出現 REC。每隔約一秒點一次按鈕。重新載入、整頁跳轉或關閉錄製分頁會結束本次錄製。
3. 再打開面板按 Stop & edit 結束。編輯標題、步驟文字，用 ↑ 調整順序或 Delete 刪除。Preview 可試看。逐張檢查後勾選確認，下載 ZIP 或嘗試列印成 PDF。
4. 解壓縮後開啟 guide.html，或把 README.md 和 images 放進同一個新資料夾。避免覆蓋既有 README。用 Discard session 清除原始錄製，再開始下一次。關閉其他編輯分頁可清掉其記憶體副本。
5. 編輯後等候 Saved in this browser session，再重新開啟。若出現 Unsaved，請先匯出。避免同時開啟多個編輯器。原始錄製放在 chrome.storage.session，瀏覽器重啟或擴充重新載入會清除。下載的檔案需自行保管。

## Limits
- Only top-frame primary pointer presses. No typing, scroll steps, automatic redaction or cross-document recording. Form controls are skipped, but ALL visible page content and button labels may be captured, including private data. Use synthetic data only.
- Keep the tab visible. Images may reflect the next UI state. Fast clicks or failed screenshots produce text-only steps. Up to 25 steps, sometimes fewer due to memory. A ! badge signals a capture error. Check the last step.
- Chrome permissions are activeTab, scripting and storage. No persistent host access. ZIP uses bundled fflate (see fflate-LICENSE.txt). Check DISTRIBUTION.md in the toolkit before redistribution.


## 0.2.0 · Chrome 116+
- Retake tab：先將示範頁切到需要的畫面，在編輯器選擇重拍，再於 Chrome 分享視窗只選一個分頁。只取一幀，會取代該步的舊圖、標記與遮罩，保留說明文字。
- Mask area：拖曳框選後確認。黑框直接寫入圖片，可重複操作。Remove image 可只保留說明。逐張檢查標題、步驟文字和所有畫面，遮罩不影響舊的預覽或下載副本。
- 測試以模擬影像串流驗證重拍、停止串流、遮罩、重整及匯出。Chrome 原生分頁選擇器、工具列權限和列印仍待實機驗收。


## 0.3.0 · Studio
點縮圖跳到步驟，編輯說明會同步更新側欄。Dark / Light 只改工作區。Guide style 可選 Iris、Midnight、Apricot，會改變編輯器圖片背景和 HTML 教學配色，不影響 Markdown。Preview 開啟當下版本，修改後請重新開啟。Export 前逐張檢查，手動勾選確認。面板 Open studio 可重新開啟本次草稿。


## 0.4.0 · Motion studio
更新前先匯出舊草稿，重新載入擴充功能會清除工作階段。選 Export，檢查圖片、標題及文字後勾選確認，點 Motion studio。每步可選 2、3 或 5 秒。GIF 為 640×360、10 fps 循環播放。WebM 為 1280×720 無聲即時錄製，請保持分頁可見，切到背景會取消錄影。Close 可中止。兩種檔案獨立下載，不包含於文件 ZIP。
動畫由截圖合成，游標路徑由點擊座標推算，未保存真實滑鼠路徑。沒有座標時使用中央縮放，純文字步驟顯示字卡。過長文字會截斷，請先預覽。長教學建議分段以減少記憶體使用。GIF encoder: gifenc (see gifenc-LICENSE.md).




## 可攜式草稿

更新擴充功能前先匯出舊版文件，舊版工作階段不會自動轉成草稿。新版本在 Export 檢查內容後選 Save draft，產生 .showme.json。沒有錄製時可用面板 Open saved draft 進入 Studio，再選 Open draft。編輯器已有步驟時不允許覆寫。請先另存，確認檔案後再清除現有工作階段。

僅開啟可信來源的檔案。草稿最多 25 步、8 MB，包含未加密的截圖與文字。舊備份不會套用之後新增的遮罩。一般文件 ZIP 無法直接當草稿載入。

## 繁中與英文
在工具列選「開啟草稿或範例」→「載入範例」。切換語言不會翻譯或覆蓋已編輯的文字。匯出教學的導覽會跟隨目前介面語言。新錄製使用開始錄製時的語言。點選 Export 後確認沒有敏感資訊，才能儲存或下載檔案。
## 1.0.0 動畫工作室

勾選已檢查畫面後按「動畫工作室」，選擇 16:9 橫式、1:1 方形或 9:16 直式，再選「瀏覽器外框」或「極簡」。有點擊位置的直式步驟會同時呈現全頁及局部放大圖。重拍截圖沒有座標，因此只會顯示全頁。影片為無聲。錄製時請保持分頁可見。若瀏覽器不支援 H.264 MP4，請使用 WebM。比例與外框只套用於本次動畫，不會保存至草稿。GIF 尺寸為影片寬高的一半。
## 品牌配色
在「教學配色」選擇六款主題，或按色塊選取品牌色。HTML 教學、GIF、MP4 與 WebM 共用配色。Markdown 使用閱讀器預設樣式。自訂色會寫入草稿，建議用 0.9.5 以上版本開啟。新增的顏色不會套用至舊下載檔。

## 免安裝編輯與時間軸
以桌面 Chrome 開啟 Studio.html，按「新建教學」清空範例。按「匯入圖片」或拖放圖片到虛線區。可混用 PNG、JPEG 和 WebP，每張上限 20 MB，長邊最多保留 1440 像素，透明處會轉白並儲存為 JPEG。每份最多 25 步、草稿上限 8 MB。拖曳左側縮圖或按上下箭頭排序。新增文字步驟可做片頭、片尾。

每步可固定 1–5 秒或套用動畫工作室預設值，並選擇自動運鏡、只縮放或靜態畫面。點時間軸分段或拖曳滑桿預覽。匯出會從頭開始。固定秒數與動畫會保存到草稿，全域預設秒數、比例與外框僅適用本次工作階段。

關閉或重新整理前，請先匯出 → 儲存草稿。離線版現可直接開啟草稿。錄製和分頁重拍仍需擴充功能。
關閉或重新整理前，請先匯出 → 儲存草稿。離線版現可直接開啟草稿。錄製和分頁重拍仍需擴充功能。
## 編輯器與匯出
首頁提供 Start blank 與範例入口。草稿容量顯示十進位 MB，含文字及 JPEG 資料。總秒數依各步設定與動畫工作室的預設時間計算。刪除步驟後可用「復原刪除」找回最近一個被刪除的步驟，限同一份草稿且最多 25 步。此功能不能復原遮罩、圖片移除或重拍。

離線版有未儲存內容時會向瀏覽器要求離開提醒。瀏覽器可能略過提示。按下儲存草稿並發出下載請求後提醒即解除，請確認檔案實際下載成功才關閉頁面。
