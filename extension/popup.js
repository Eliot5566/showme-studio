const action=document.querySelector('button')
async function renderPopup(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true})
 const {guide,active}=await chrome.storage.session.get(['guide','active'])
 const valid=/^https?:/.test(tab.url)
 document.querySelector('h2').textContent=active?'Recording · '+guide.steps.length+' steps':guide?'Draft · '+guide.steps.length+' steps':'Record a walkthrough'
 document.querySelector('p').textContent=active?'Finish to review screenshots and edit captions.':guide?'Export or discard this session before starting another.':valid?'Clicks capture the full visible page. Use demo data only. Page navigation ends recording.':'Open a regular web page and click the toolbar icon to grant access.'
 action.textContent=active?'Stop & edit':guide?'Open studio':'Start recording'
 for(const el of [action,document.querySelector("h2"),document.querySelector("p")])el.textContent=tr(el.textContent)
 if(chinese()&&guide)document.querySelector("h2").textContent=(active?"錄製中":"草稿")+" · "+guide.steps.length+" 步"
 action.disabled=!valid&&!guide
 action.onclick=async()=>{
   action.disabled=true
   try{
     await chrome.runtime.sendMessage({command:'toggle',id:tab.id,zh:chinese()})
     window.close()
   }catch{
     document.querySelector('p').textContent=tr('Reopen ShowMe from the toolbar and try again.')
     action.disabled=false
   }
 }
}
renderPopup()
bindLanguage(renderPopup)

chrome.storage.session.get(['guide','active']).then(({guide,active})=>{
 const load=document.getElementById('load')
 load.hidden=!!guide||!!active
 load.onclick=()=>chrome.runtime.openOptionsPage()
})
