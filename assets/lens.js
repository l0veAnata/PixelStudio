// The wallpaper stays underneath every control. A signed-distance field models
// the rounded face of each lens; Chromium samples the actual live backdrop.
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('keyboard')})
document.addEventListener('pointerdown',()=>document.body.classList.remove('keyboard'),true)
const glassRoot=document.documentElement
const looks={day:['日光','sun'],night:['夜色','moon'],grid:['网格','focus']}
let look=Object.prototype.hasOwnProperty.call(looks,localStorage.appearance)?localStorage.appearance:'day'
let refraction=localStorage.refraction==null?68:Math.min(100,Math.max(0,+localStorage.refraction||0))
function wallpaper(theme){
 const canvas=document.getElementById('silk'),g=canvas.getContext('2d')
 if(theme==='grid'){canvas.hidden=true;return}
 canvas.hidden=false
 const w=canvas.width=750,h=canvas.height=1280,colors=theme==='day'?
 // the light and shaded edges of each sheet
 [[221,241,236,169,225,237],[188,224,243,184,177,208],[164,190,238,207,185,216],[226,195,226,248,211,199],[246,214,204,255,228,208]]:
 [[104,165,169,30,118,138],[60,137,160,57,88,133],[54,100,143,76,85,126],[85,92,148,106,132,163],[71,97,141,98,132,166]]
 const img=g.createImageData(w,h),buf=img.data
 let seed=1358
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
 for(let i=0;i<w;i++){
  const x=i/w,xx=x*x,xxx=x*xx
  let bounds=[.341-.244*x+.102*xx-.204*xxx,.50-.237*x+.095*xx-.198*xxx,.716-.222*x+.014*xx-.178*xxx,.98-.31*x+.106*xx-.232*xxx]
  let row=colors.map(c=>[0,1,2].map(k=>c[k]*(1-x)+x*c[k+3]))
  for(let j=0;j<h;j++){
   let y=j/h,t=0
   while(t<3&&y>bounds[t]+.04)t++
   const d=y-bounds[t],a=smooth(d/(t===0?.03:t===1?.017:.005)+.5)
   const glow=8*Math.exp(-Math.abs(d)*49)-8*Math.exp(-Math.abs(d-.028)*25)
   const grain=((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5)*2.6
   const k=(j*w+i)*4
   for(let u=0;u<3;u++)buf[k+u]=row[t][u]*(1-a)+row[t+1][u]*a+glow+grain
   buf[k+3]=255
  }
 }
 g.putImageData(img,0,0)
}
function setLook(theme,animate=true){
 look=theme;localStorage.appearance=theme
 glassRoot.dataset.light=theme
 const key=document.getElementById('lightKey')
 key.innerHTML=icon(theme==='night'?'moon':theme==='grid'?'focus':'sun')
 key.title=looks[theme][0]
 wallpaper(theme)
 if(animate&&typeof reduce==='function'&&!reduce())document.getElementById('sky').animate([{opacity:.62},{opacity:1}],{duration:350})
 if(window.Host&&Host.appearance)Host.appearance(theme)
 document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===look)))
}
function cycleAppearance(){setLook(look==='night'?'day':'night')}
setLook(look,false)

const lensCache=new Map(),lensNS='http://www.w3.org/2000/svg'
let seqLens=0
function opticalMap(w,h,r,depth){
 // Explicit image dimensions are important on Android WebView.
 const key=[w,h,r,depth].join('/')
 if(lensCache.has(key))return lensCache.get(key)
 const svg=(tag,attrs)=>{
  const node=document.createElementNS(lensNS,tag)
  for(const k in attrs)node.setAttribute(k,attrs[k])
  return node
 }
 const id='lens'+(++seqLens),c=document.createElement('canvas'),scale=Math.min(1,390/Math.max(w,h))
 const W=c.width=Math.max(1,Math.round(w*scale)),H=c.height=Math.max(1,Math.round(h*scale))
 const ctx=c.getContext('2d'),out=ctx.createImageData(W,H),p=out.data
 const edge=Math.min(r*.93,Math.min(w,h)*.29,18),power=depth*Math.min(29,edge*1.47)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)*w/W-w/2,v=(y+.5)*h/H-h/2
  const qx=Math.abs(u)-(w/2-r),qy=Math.abs(v)-(h/2-r)
  const dx=Math.max(qx,0),dy=Math.max(qy,0)
  const len=Math.sqrt(dx*dx+dy*dy)
  const d=r-len-Math.min(0,Math.max(qx,qy))
  let nx=len?dx/len:qx>qy?1:0,ny=len?dy/len:qx>qy?0:1
  const a=Math.max(0,1-Math.max(0,d)/edge)
  // A convex bevel and a slightly magnifying center. Keep enough headroom
  // for the outer normal to turn smoothly around all four corners.
  const bend=a*a*(.83-.095*a)
  let m=(y*W+x)*4
  p[m]=127.5-122*(nx*Math.sign(u)*bend+.066*u/w)
  p[m+1]=127.5-122*(ny*Math.sign(v)*bend+.066*v/h)
  p[m+3]=255
 }
 ctx.putImageData(out,0,0)
 const f=svg('filter',{id,x:0,y:0,width:w,height:h,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'})
 const im=svg('feImage',{x:0,y:0,width:w,height:h,preserveAspectRatio:'none',result:'lensMap'})
 im.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',c.toDataURL())
 const dis=svg('feDisplacementMap',{in:'SourceGraphic',in2:'lensMap',xChannelSelector:'R',yChannelSelector:'G',scale:power*2*refraction/100})
 f.append(im,dis);document.getElementById('shapes').append(f)
 const lens={id,f,dis,power}
 lensCache.set(key,lens)
 return lens
}
const lensSelector=[
 '.hero','.item','.actions button','.front button','header button','.heading button','.item button','.texture',
 '#cats button','.dockGlass','.pill','#under button','#paintLine button','#zoomRead','#bar button',
 '#box button:not(.switch):not(.plain):not(.segment button)','#box .sampleLens','.lensButton','#project .search','.choiceGrid button'
].join(',')
const registrations=new WeakSet()
function lensFor(el){
 let w=el.offsetWidth,h=el.offsetHeight
 if(!w||!h||w>1080||h>520)return
 let radius=getComputedStyle(el).borderTopLeftRadius
 const r=Math.round(Math.min(w/2,h/2,radius.endsWith('%')?h/2:parseFloat(radius)||12))
 let depth=el.classList.contains('sampleLens')?1.04:el.matches('.hero,.item,.texture')?.84:.75
 let l=opticalMap(w,h,r,depth)
 if(el.dataset.lens!==l.id){
  el.dataset.lens=l.id
  el.style.setProperty('--distort','url("#'+l.id+'")')
 }
}
const lensSize=new ResizeObserver(changes=>{
 for(const {target} of changes)if(target.isConnected)lensFor(target)
 if(lensCache.size>84){
  const used=new Set([...document.querySelectorAll('[data-lens]')].map(e=>e.dataset.lens))
  for(const [k,v] of lensCache)if(!used.has(v.id)){v.f.remove();lensCache.delete(k)}
 }
})
function watchLens(el){
 if(!registrations.has(el)){lensSize.observe(el);registrations.add(el)}
}
function trackLenses(root){
 if(root.nodeType!==1||root.namespaceURI===lensNS)return
 if(root.matches(lensSelector))watchLens(root)
 for(let el of root.querySelectorAll(lensSelector))watchLens(el)
}
trackLenses(document.body)
new MutationObserver(changes=>{
 for(const m of changes)for(const n of m.addedNodes)trackLenses(n)
}).observe(document.body,{childList:true,subtree:true})
function sliderFill(el){
 el.style.setProperty('--value',100*(+el.value-Number(el.min))/(Number(el.max)-Number(el.min))+'%')
}
function changeDepth(s){
 refraction=+s.value;localStorage.refraction=s.value
 document.getElementById('strength').textContent=s.value+'%'
 sliderFill(s)
 for(const l of lensCache.values())l.dis.setAttribute('scale',l.power*2*refraction/100)
}
function controlCenter(){
 modal('偏好设置',`
 <div class="choiceGrid">${Object.entries(looks).map(([k,[label,glyph]])=>'<button data-choice="'+k+'" aria-pressed="'+(look===k)+'" onclick="setLook(this.dataset.choice)">'+icon(glyph)+label+'</button>').join('')}</div>
 <div id="sample" aria-label="玻璃折射预览"><span>Pixel</span><div class="sampleLens" title="拖动透镜">${icon('travel')}</div></div>
 <div class="lineLabel">玻璃折射 <b id="strength">${refraction}%</b></div>
 <input id="depth" type="range" min="0" max="100" value="${refraction}" aria-label="玻璃折射" oninput="changeDepth(this)">
 <div class="prefsLine">${icon('motion')}<span class="fill">界面动效</span><button class="switch" role="switch" id="animateSwitch" aria-label="界面动效" aria-checked="${!reduce()}"><i>${icon('check')}</i></button></div>
 <div class="prefsLine">${icon('code')}<span class="fill">默认语言</span><div class="segment" id="defaultCode"><span class="pill"></span><button>中文</button><button>Java</button></div></div>
 <button onclick="fontSize()">${icon('tune')}编辑字号<span class="fill"></span>${zoomValue()} px ${icon('next')}</button>
 <button onclick="help()">${icon('help')}使用说明与版本<span class="fill"></span>${icon('next')}</button>`)
 box.dataset.control='true'
 sliderFill($('depth'))
 const seg=$('defaultCode'),sw=$('animateSwitch')
 function prefLang(key){
  seg.classList.toggle('right',key==='java')
  ;[...seg.querySelectorAll('button')].forEach((b,i)=>{b.classList.toggle('active',i===Number(key==='java'));b.onclick=()=>{localStorage.mode=i?'java':'zh';prefLang(localStorage.mode)}})
 }
 prefLang(localStorage.mode)
 dragChoice(seg,seg.firstElementChild)
 const toggle=on=>{localStorage.motion=on?'full':'less';sw.setAttribute('aria-checked',String(on));motionPref()}
 sw.onclick=()=>toggle(reduce())
 horizontalDrag(sw,f=>{sw.style.setProperty('--lever',f*24+'px')},f=>{
  sw.style.removeProperty('--lever')
  if(f!=null)toggle(f>.5)
 })
 const track=$('sample'),lens=track.lastElementChild
 let grip=null
 const release=()=>{grip=null;lens.classList.remove('held');lens.style.transform='translate3d(0,0,0)'}
 lens.onpointerdown=e=>{
  grip={x:e.clientX,y:e.clientY};lens.classList.add('held');lens.setPointerCapture(e.pointerId)
 }
 lens.onpointermove=e=>{
  if(!grip)return
  const dx=(track.clientWidth-lens.offsetWidth)/2-3,dy=(track.clientHeight-lens.offsetHeight)/2-3
  const x=Math.min(dx,Math.max(-dx,e.clientX-grip.x)),y=Math.min(dy,Math.max(-dy,e.clientY-grip.y))
  lens.style.transform='translate3d('+x+'px,'+y+'px,0) scale(1.045)'
 }
 lens.onpointerup=lens.onpointercancel=release
}
// Leave taps and keyboard activation native. A horizontal drag takes over
// only after crossing slop, so vertical scrolling and taps remain distinct.
function horizontalDrag(track,move,end){
 let anchor=null,dragging=false,cancelClick=false
 const fraction=e=>{let r=track.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))}
 track.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  anchor=e;dragging=false;cancelClick=false
 })
 track.addEventListener('pointermove',e=>{
  if(!anchor||e.pointerId!==anchor.pointerId)return
  if(!dragging&&Math.abs(e.clientX-anchor.clientX)<5)return
  if(!dragging){dragging=true;track.setPointerCapture(e.pointerId);track.classList.add('dragging')}
  move(fraction(e))
 })
 function done(e){
  if(!anchor||e.pointerId!==anchor.pointerId)return
  anchor=null
  if(!dragging)return
  dragging=false;cancelClick=true;track.classList.remove('dragging')
  end(e.type==='pointercancel'?null:fraction(e))
  setTimeout(()=>{cancelClick=false},120)
 }
 track.addEventListener('pointerup',done);track.addEventListener('pointercancel',done)
 track.addEventListener('click',e=>{if(cancelClick&&e.detail){e.preventDefault();e.stopImmediatePropagation()}},true)
}
function dragChoice(track,glass){
 const keys=()=>Array.from(track.querySelectorAll('button'))
 horizontalDrag(track,f=>{
  const n=keys().length
  glass.style.setProperty('--pull',Math.min(n-1,Math.max(0,n*f-.5))*100+'%')
 },f=>{
  glass.style.removeProperty('--pull')
  const k=keys()
  if(f!=null)k[Math.min(k.length-1,Math.floor(f*k.length))]?.click()
 })
}
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest('button,.item')
 if(!el||el.disabled||!el.animate||reduce())return
 const b=el.getBoundingClientRect()
 const x=Math.min(1,Math.max(0,(e.clientX-b.left)/b.width)),y=Math.min(1,Math.max(0,(e.clientY-b.top)/b.height))
 el.style.setProperty('--tap-x',100*x+'%');el.style.setProperty('--tap-y',100*y+'%')
 let touch=el.closest('footer,.segment')?.querySelector('.dockGlass,.pill')||el
 const close=['.item','.texture'].some(k=>el.matches(k))
 const depth=close?.985:.941
 const orientation='perspective(420px) rotateX('+((.5-y)*5)+'deg) rotateY('+((x-.5)*6)+'deg)'
 if(touch===el)el.animate([{transform:'none'},{transform:orientation+' scale('+depth+')',offset:.23},{transform:'scale(1.012)',offset:.64},{transform:'none'}],{duration:365,easing:'cubic-bezier(.28,.71,.3,1)'})
 else touch.animate([{scale:'1'},{scale:'1.07 .96',offset:.27},{scale:'.98 1.03',offset:.68},{scale:'1'}],{duration:380,easing:'ease-out'})
})
