const $=id=>document.getElementById(id)
const isColor=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)
function palette(style='iris'){
 if(!isColor(style))return {background:mats[style],ink:['ink','berry','lagoon'].includes(style)?'#ffffff':'#201c42'}
 const rgb=style.slice(1).match(/../g).map(v=>parseInt(v,16))
 const lum=rgb.reduce((sum,v,i)=>{
   const n=v/255
   return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
 },0)
 const dark=lum<.179
 const end='#'+rgb.map(v=>Math.round(v*.62+(dark?0:255*.38)).toString(16).padStart(2,'0')).join('')
 return {background:'linear-gradient(135deg,'+style+','+end+')',ink:dark?'#ffffff':'#000000'}
}
const mats={mint:'linear-gradient(135deg,#ccffe1,#82ddc9)',lagoon:'linear-gradient(135deg,#074a69,#112447)',berry:'linear-gradient(135deg,#771f61,#271238)',iris:'linear-gradient(125deg,#d6caff,#b2dafb)',ink:'linear-gradient(135deg,#30365c,#0f1022)',sand:'linear-gradient(135deg,#ffdfae,#ffa989)'}
function theme(dark){
 document.body.classList.toggle('dark',dark)
 $('theme').textContent=tr(dark?'Light':'Dark')
 localStorage.mode=dark?'dark':'light'
}
theme(localStorage.mode==='dark')
$('theme').onclick=()=>theme(!document.body.classList.contains('dark'))
$('export').onclick=()=>$('publish').scrollIntoView()
function styleGuide(){
 const style=guide.style||'iris'
 const custom=isColor(style)
 $('style').value=custom?'custom':style
 if(custom)$('tint').value=style
 const {background,ink}=palette(style)
 $('hex').textContent=custom?style.toUpperCase():''
 document.body.style.setProperty('--mat',background)
 document.body.style.setProperty('--guide-ink',ink)
}
$('style').onchange=()=>{guide.style=$('style').value==='custom'?$('tint').value:$('style').value;styleGuide();change()}
$('tint').oninput=()=>{guide.style=$('tint').value;styleGuide();change(false)}
$('tint').onchange=()=>change()
function rail(){
 styleGuide()
 $('rail').replaceChildren()
 guide.steps.forEach((s,i)=>{
   const b=document.createElement('button')
   if(s.src){const im=new Image();im.loading="lazy";im.draggable=false;im.src=s.src;b.append(im)}
   b.append((i+1)+'  '+s.text)
   b.onclick=()=>$('list').children[i].scrollIntoView()
   draggableStep(b,i);$('rail').append(b)
   const frame=$('list').children[i].querySelector('.frame')
   if(frame){
     const mat=document.createElement('div')
     mat.className='mat';frame.replaceWith(mat);mat.append(frame)
   }
 })
 highlight()
}
function highlight(){
 const steps=Array.from($('list').children)
 if(!steps.length)return
 const chosen=steps.findIndex(el=>el.getBoundingClientRect().bottom>innerHeight*.4)
 Array.from($('rail').children).forEach((b,i)=>b.classList.toggle('selected',i===(chosen<0?steps.length-1:chosen)))
}
addEventListener('scroll',highlight)

