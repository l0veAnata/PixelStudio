function reduce(){return localStorage.motion?localStorage.motion==='less':matchMedia('(prefers-reduced-motion: reduce)').matches}
function motionPref(){document.documentElement.classList.toggle('still',reduce())}
motionPref()
let pageId
function pageTransition(id){
 const order=['home','project','work','paint'],prev=pageId
 pageId=id
 for(let k of order)$(k).hidden=k!==id
 if(prev===id)return
 document.body.dataset.page=id
 if(!reduce()&&$(id).animate)$(id).animate([{opacity:.32,transform:'translate3d('+(order.indexOf(id)<order.indexOf(prev)?-15:18)+'px,6px,0)'},{opacity:1,transform:'none'}],{duration:290,easing:'cubic-bezier(.15,.72,.2,1)'})
}
const zoomValue=()=>Number(localStorage.font)||15
function setZoom(size,pin){
 size=Math.min(42,Math.max(8,Math.round(size*2)/2))
 localStorage.font=size
 cm.getWrapperElement().style.fontSize=size+'px';cm.refresh()
 if(pin){let p=cm.charCoords(pin.pos,'window');cm.scrollTo(null,cm.getScrollInfo().top+p.top-pin.y)}
 $('zoomRead').textContent=size+' px'
 if($('zoomKnob')){$('zoomKnob').value=size;$('zoomText').textContent=size+' px';sliderFill($('zoomKnob'))}
}
function zoomDialog(){
 modal('代码缩放','<div class="row"><button onclick="setZoom(zoomValue()-1)">A−</button><b class="fill" id="zoomText"></b><button onclick="setZoom(zoomValue()+1)">A＋</button></div><input type="range" min="8" max="42" step="0.5" id="zoomKnob" oninput="setZoom(+this.value)"><p>双指在代码上捏合或张开，即可缩放。字号会自动记住。</p><button onclick="setZoom(15)">恢复默认字号</button>')
 setZoom(zoomValue())
}
const dist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
let pinch=null,frame=0
const fingers=new Map(),pad=$('pad')
pad.addEventListener('pointerdown',e=>{
 if(!ready||e.pointerType!=='touch')return
 fingers.set(e.pointerId,e)
 if(fingers.size!==2)return
 for(let id of fingers.keys())try{pad.setPointerCapture(id)}catch{}
 cm.state.completionActive?.close()
 const [a,b]=fingers.values(),x=(a.clientX+b.clientX)/2,y=(a.clientY+b.clientY)/2
 const pos=cm.coordsChar({left:x,top:y},'window')
 pinch={pos,off:cm.charCoords(pos,'window').top-y,size:zoomValue(),d:Math.max(10,dist(a,b))}
},{capture:true})
window.addEventListener('pointermove',e=>{
 if(!pinch||!fingers.has(e.pointerId)||fingers.size!==2)return
 fingers.set(e.pointerId,e)
 const [a,b]=fingers.values(),y=(a.clientY+b.clientY)/2
 const size=pinch.size*dist(a,b)/pinch.d,pin={pos:pinch.pos,y:y+pinch.off}
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{if(ready&&pageId==='work'&&Math.round(size*2)/2!==zoomValue())setZoom(size,pin)})
},true)
for(let n of ['pointercancel','pointerup'])window.addEventListener(n,e=>{
 fingers.delete(e.pointerId)
 if(!fingers.size)pinch=null
},true)
for(let n of ['touchstart','touchmove'])pad.addEventListener(n,e=>{
 if(pinch||e.touches.length>=2){if(e.cancelable)e.preventDefault();e.stopPropagation()}
},{passive:false,capture:true})
$('pad').addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();setZoom(zoomValue()-Math.sign(e.deltaY))}},{passive:false})
for(const dock of document.querySelectorAll('footer')){
 let glass=document.createElement('div')
 glass.className='dockGlass'
 dock.append(glass)
 const update=()=>{
 let idx=[...dock.querySelectorAll('button')].findIndex(b=>b.classList.contains('active'))
 glass.style.setProperty('--slide',idx*100+'%');glass.hidden=idx<0
 }
 // Dialog actions briefly move the same selection lens, then restore it.
 dock.addEventListener('click',e=>{
  const key=e.target.closest('button')
  if(!key||!box.open)return
  const n=[...dock.querySelectorAll('button')].indexOf(key)
  glass.style.setProperty('--slide',n*100+'%')
  box.addEventListener('close',update,{once:true})
 })
 dragChoice(dock,glass)
 new MutationObserver(update).observe(dock,{subtree:true,childList:true,attributeFilter:['class']})
 update()
}

dragChoice($('switcher'),$('switcher').querySelector('.pill'))
