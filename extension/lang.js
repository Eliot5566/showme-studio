const offline=!!document.getElementById("offline-guide")
const messages={
'Undo delete':'復原刪除','Draft size':'草稿大小','Start with New guide or edit the sample below.':'按「新建教學」從空白開始，或直接編輯下方範例。',
'Add an image or a text step to begin.':'先匯入圖片或新增文字步驟。',
'Over 8 MB. Remove images to save a draft. ZIP is still available.':'超過 8 MB，請減少圖片後再儲存草稿。仍可下載 ZIP。',
'Review screenshots and captions before export.':'匯出前請檢查所有截圖及說明。',
'2s default':'預設 2 秒','3s default':'預設 3 秒','5s default':'預設 5 秒','Timeline':'時間軸',
'Replace current edits with this draft?':'用選取的草稿取代目前內容嗎？',
'New guide':'新建教學','+ Images':'＋ 匯入圖片','+ Text':'＋ 文字步驟','Drop images here · Drag thumbnails to reorder':'將圖片拖放到這裡 · 拖曳縮圖可排序','Drag to reorder':'拖曳以排序','Untitled guide':'未命名教學','Describe this step':'請輸入步驟說明','Maximum 25 steps.':'最多 25 個步驟。','Discard edits and start a new guide?':'要捨棄目前的編輯並建立新教學嗎？','Use valid PNG, JPEG or WebP images up to 20 MB each. No images added.':'請選擇每張不超過 20 MB 的 PNG、JPEG 或 WebP。這批圖片未加入。',
'Mint':'薄荷綠','Lagoon':'深海藍','Berry':'莓果紫','Custom':'自訂','Brand color':'品牌色',
'Browser':'瀏覽器外框','Minimal':'極簡','Aspect ratio':'畫面比例','Frame':'外框','MP4 unavailable in this browser':'此瀏覽器不支援 MP4','Encoding failed. Try WebM or GIF.':'編碼失敗，請改用 WebM 或 GIF。',
'Offline demo · Save a draft before closing or refreshing.':'離線編輯 · 重新整理或關閉前請儲存草稿。',
'Reset example':'重設範例','Reset all edits to the example?':'要捨棄修改並還原範例嗎？',
'Changes in memory only':'變更僅保留在目前頁面',
'Dark':'深色','Light':'淺色','▶ Preview':'▶ 預覽','Export ↓':'匯出 ↓','Open draft':'開啟草稿','Discard session':'捨棄草稿','GUIDE STYLE':'教學配色','Iris':'鳶尾紫','Midnight':'午夜藍','Apricot':'杏桃色',
'Export guide':'匯出教學','I checked every screenshot and caption for private data.':'我已逐一檢查截圖和說明文字，確認沒有敏感資訊。',
'Motion studio ↗':'動畫工作室 ↗','Motion studio':'動畫工作室','Save draft':'儲存草稿','Download ZIP':'下載 ZIP','Print / PDF':'列印 / PDF',
'ZIP includes README.md, images and a standalone HTML guide.':'ZIP 內含 README.md、圖片與可離線瀏覽的 HTML 教學。',
'Close':'關閉','Replay':'重播','2s / step':'每步 2 秒','3s / step':'每步 3 秒','5s / step':'每步 5 秒',
'Delete':'刪除','Move up':'向上移動','Guide title':'教學標題','Guide style':'教學配色','Step caption':'步驟說明','Seconds per step':'每個步驟秒數',
'Retake tab':'重拍分頁','Mask area':'遮罩','Remove image':'移除圖片','Drag to cover · Cancel':'拖曳框選 · 取消',
'Saved in this browser session':'已儲存至本次工作階段','Unsaved changes. Export before closing.':'變更尚未儲存，關閉前請匯出。',
'Select a browser tab, not a screen or window.':'請選擇瀏覽器分頁，請勿選擇整個畫面或視窗。',
'Replace this image? All previous masks on this step will be lost.':'要替換這張圖片嗎？原有遮罩將會消失。',
'Permanently cover this area in the current step?':'確定要永久遮住這個區域嗎？',
'Delete this recording and close the editor?':'要捨棄這份草稿並關閉編輯器嗎？',
'Draft restored':'草稿已還原','Draft exceeds 8 MB. Export a ZIP or reduce image count.':'草稿超過 8 MB，請匯出 ZIP 或減少圖片數量。',
'Draft exceeds the 8 MB import limit.':'草稿超過 8 MB 匯入上限。','Invalid ShowMe draft. No changes made.':'草稿格式不正確，未變更任何資料。',
'Finish or discard the current recording before opening a file.':'請先完成或捨棄目前的錄製。',
'Text only · capture missed or rate limited':'純文字步驟 · 截圖失敗或點擊過快',
'Recording. Click the extension again to finish.':'錄製中，請從工具列停止錄製。',
'Retake replaces a screenshot using a tab you choose. Mask area permanently covers pixels. Check captions separately.':'重拍可替換截圖，遮罩會永久覆蓋圖片內容。請另外檢查說明文字。',
'Open a saved .showme.json file, or use the toolbar to record a demo page. Discard an empty session before recording.':'可開啟 .showme.json 草稿，或在示範網頁使用工具列錄製。若有空白草稿，請先捨棄。',
'Encoding GIF · ':'正在製作 GIF · ','Recording · keep this tab visible · ':'錄影中，請停留在此分頁 · ','Preview · ':'預覽 · ','No video frames. Try GIF.':'未錄到影片，請試用 GIF。',
'Preview complete':'預覽完成','Download requested':'已開始下載','Preparing…':'準備中…','Recording cancelled. Keep this tab visible.':'已取消錄影。請停留在此分頁。',
'← Back':'← 上一步','Next →':'下一步 →','Restart':'重新開始',
'Open saved draft':'開啟草稿或範例','Record a walkthrough':'錄製操作教學','Start recording':'開始錄製','Stop & edit':'停止並編輯','Open studio':'開啟編輯器',
'Finish to review screenshots and edit captions.':'停止後可檢查截圖及修改文字。','Export or discard this session before starting another.':'開始新錄製前請先匯出並捨棄目前的草稿。',
'Clicks capture the full visible page. Use demo data only. Page navigation ends recording.':'每次點擊會擷取分頁可見範圍。請使用示範資料，換頁會結束錄製。',
'Open a regular web page and click the toolbar icon to grant access.':'請開啟一般網頁，點擊工具列圖示授權。',
'Reopen ShowMe from the toolbar and try again.':'請從工具列重新開啟 ShowMe 後再試。',
'Try a three-step guide':'試編三步教學','Edit a caption, preview the guide, then export a GIF or save a draft.':'先改一段說明、預覽教學，再匯出 GIF 或儲存草稿。',
'Load example':'載入範例','Example ready':'已載入範例','Start here':'從這裡開始'
}
if(offline&&new URLSearchParams(location.search).get('lang')==='zh-TW')localStorage.uiLang='zh-Hant'
const chinese=()=>localStorage.uiLang?localStorage.uiLang==='zh-Hant':/^zh($|-)/i.test(navigator.language)
const tr=key=>chinese()&&Object.hasOwn(messages,key)?messages[key]:key
const languageButton=document.getElementById('language')
const originals=[]
function rememberUI(node){
 const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
   const text=walker.currentNode, key=text.data.trim()
   if(Object.hasOwn(messages,key))originals.push(()=>{text.data=' '+tr(key)+' '})
 }
 for(const el of node.querySelectorAll('[aria-label]')){
   const key=el.getAttribute('aria-label')
   originals.push(()=>el.setAttribute('aria-label',tr(key)))
 }
}
function renderLanguage(){
 document.documentElement.lang=chinese()?'zh-Hant':'en'
 languageButton.textContent=chinese()?'EN':'繁中'
 originals.forEach(f=>f())
}
rememberUI(document.body)
renderLanguage()
function bindLanguage(update){
 languageButton.onclick=()=>{
   localStorage.uiLang=chinese()?'en':'zh-Hant'
   renderLanguage();update()
 }
 addEventListener('storage',e=>{if(e.key==='uiLang'){renderLanguage();update()}})
}
