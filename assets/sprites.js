let inGallery=false,pickTask=null,artwork=null,startFromCode=false,versionPNG=0
const rootSprites=()=>P.meta.startsWith('assets/')?'assets/sprites/':'sprites/'
const textures=()=>Object.keys(P.bin).filter(k=>k.startsWith(rootSprites())&&/\.png$/i.test(k)).sort()
const texName=k=>k.split('/').pop().slice(0,-4)
const subjects=()=>all.filter(a=>!['科技','方法'].includes(a.cat)&&/^[\w.-]+$/.test(a.id))
function findSprite(id){return textures().find(k=>texName(k)===id)||rootSprites()+id+'.png'}
function gallery(){
 if(ready)flush()
 ready=false;F=null;current=null;inGallery=true;startFromCode=false;index();show('project')
 $('projectName').textContent=P.name;$('viewName').textContent='贴图库'
 $('add').hidden=true;$('textureActions').hidden=false
 for(let k of ['libraryTab','filesTab','texturesTab'])$(k).classList.toggle('active',k==='texturesTab')
 $('filter').value='';$('filter').placeholder='搜索贴图名或关联内容'
 $('cards').className='textures';$('cats').replaceChildren();$('project').querySelector('main').scrollTop=0
 listPNG()
}
function listPNG(){
 let q=$('filter').value.toLowerCase(),cards=$('cards')
 cards.replaceChildren()
 let sub=subjects().sort((a,b)=>b.id.length-a.id.length)
 for(let k of textures()){
 let id=texName(k),a=sub.find(a=>a.id===id||id.startsWith(a.id+'-')||[1,2,3].some(i=>a.id+i===id))
 if(!(k+' '+(a?.name||'')).toLowerCase().includes(q))continue
 let d=document.createElement('button');d.className='texture'
 let img=new Image();img.loading='lazy';img.src='data:image/png;base64,'+P.bin[k]
 let name=document.createElement('b'),info=document.createElement('small')
 name.textContent=(a?.name||id)+(a&&id!==a.id?' · '+layerName(id.slice(a.id.length)):'')
 info.textContent=id+'.png'
 d.append(img,name,info);d.onclick=()=>openPNG(k,false,a?.id);cards.append(d)
 }
 if(!cards.children.length)empty('cards',q?'没有匹配的贴图':'导入 PNG 或新建像素画布')
}
function layerName(s){return new Map([['','主图'],['-top','顶部'],['-base','底座'],['-bottom','底部'],['-rotator','转子'],['-cell','颜色层']]).get(s)||s.replace(/^-/,'')}
function textureForCode(){
 flush();startFromCode=true
 let id=current.id,k=findSprite(id)
 if(!(k in P.bin)&&current.cat==='矿物')k=findSprite(id+'1')
 if(k in P.bin)openPNG(k,true,id);else menu('关联贴图',[['import','导入 PNG',()=>choosePNG(null,id)],['plus','新建画布',()=>newPNG(null,id)]])
}
function choosePNG(key=null,id=''){
 pickTask={key,id,p:P.id,from:pageId}
 try{Host.pickPNG()}catch(e){failure(e)}
}
async function decodePNG(data){
 let h=atob(data.slice(0,44)),v=new DataView(Uint8Array.from(h,c=>c.charCodeAt(0)).buffer)
 if(v.byteLength<24||v.getUint32(0)!==0x89504e47||v.getUint32(4)!==0x0d0a1a0a||v.getUint32(12)!==0x49484452)throw Error('请选择有效 PNG 文件')
 let w=v.getUint32(16),t=v.getUint32(20)
 if(!w||!t||w>2048||t>2048||w*t>4194304)throw Error('支持宽高各不超过 2048 像素的 PNG')
 const img=new Image();img.src='data:image/png;base64,'+data;await img.decode()
 return img
}
async function pickedPNG(raw){
 const req=pickTask;pickTask=null
 if(!req||req.p!==P?.id||pageId!==req.from)return
 let {data,name}=JSON.parse(raw),img=await decodePNG(data)
 if(req.key){
 if(!confirm('替换 '+texName(req.key)+'.png 为 '+img.width+' × '+img.height+' 的贴图？保存前可返回放弃。'))return
 return openPNG(req.key,startFromCode,artwork.base,data)
 }
 newPNG({name,data,img},req.id)
}
function newPNG(file,id='',slotSuffix=''){
 let objs=subjects()
 modal(file?'导入 PNG':'新建画布','<div id="inspect"></div>关联内容<select id="owner"></select>图层<select id="suffix"></select>文件名（不含 .png）<input id="slug" maxlength="110">'+(file?'':'<div class="row">宽<input type="number" id="pw" value="32">高<input type="number" id="ph" value="32"></div>')+'<button class="primary" id="openArt">预览并编辑</button>')
 let name=(id?'':file?.name||'').replace(/\.png$/i,'')
 const parent=$('owner'),suffix=$('suffix'),slug=$('slug')
 parent.add(new Option('独立贴图',''))
 for(let a of objs)parent.add(new Option(a.name+' · '+a.id,a.id))
 let best=objs.sort((a,b)=>b.id.length-a.id.length).find(a=>name===a.id||name.startsWith(a.id+'-')||[1,2,3].some(j=>name===a.id+j))
 if(id&&!objs.some(a=>a.id===id))parent.add(new Option(id,id))
 parent.value=id||best?.id||''
 for(let s of ['','-top','-base','-bottom','-cell','-rotator','1','2','3'])suffix.add(new Option(layerName(s)+(s?'  ('+s+')':''),s))
 suffix.value=slotSuffix||(best?name.slice(best.id.length):'')
 const rename=()=>{suffix.disabled=!parent.value;slug.value=parent.value?parent.value+suffix.value:name||'sprite-1'}
 parent.onchange=()=>{suffix.value=objs.find(a=>a.id===parent.value)?.cat==='矿物'?'1':'';rename()}
 suffix.onchange=rename;rename();if(!id&&name)slug.value=name
 if(file){$('inspect').append(file.img,file.img.naturalWidth+' × '+file.img.naturalHeight+' px')}
 $('openArt').onclick=()=>{
 let n=slug.value.trim()
 if(!/^[A-Za-z0-9_\u3400-\u9fff-][A-Za-z0-9_.\u3400-\u9fff-]*$/.test(n))return alert('请使用中英文、数字、短横线或下划线')
 let k=findSprite(n),w=file?file.img.naturalWidth:+$('pw').value,h=file?file.img.naturalHeight:+$('ph').value
 if(![w,h].every(d=>Number.isInteger(d)&&d>0&&d<=2048))return alert('宽高须为 1–2048 的整数')
 if(P.bin[k]&&!confirm('已有同名贴图。保存时会替换原图，继续？'))return
 const from=pageId==='work'||(pageId==='paint'&&startFromCode)
 box.close();openPNG(k,from,parent.value||n,file?.data||'',w,h)
 }
}
const canvas=$('bitmap'),ctx=canvas.getContext('2d',{willReadFrequently:true}),stage=$('stage'),viewport=$('viewport')
let tx=0,ty=0,scale=1,grid=true,mix=false,tool='pen',gesture=null,lastPoint=null,pointers=new Map()
const palette=['#ffffff','#b6c5df','#475475','#141b2d','#80f5d1','#3fa5f4','#ae97ff','#ff8195','#ffbb60','#ffee8e','#99ef74']
for(let col of palette){
 let b=document.createElement('button');b.style.background=col;b.title=col;b.onclick=()=>{useColor(col);if(!['pen','fill'].includes(tool))selectBrush('pen')};$('colors').append(b)
}
function useColor(col){$('color').value=col;$('tone').style.background=col;for(const b of $('colors').children)b.classList.toggle('selected',b.title.toLowerCase()===col.toLowerCase())}
$('color').oninput=()=>useColor($('color').value)
useColor('#80f5d1')
for(let [k,l] of Object.entries({pen:'画笔',erase:'橡皮',fill:'填充',sample:'取色',hand:'移动'})){
 let b=document.createElement('button');b.innerHTML=icon(k)+l;b.dataset.brush=k;b.onclick=()=>selectBrush(k);$('brushes').append(b)
}
function selectBrush(k){tool=k;for(let b of $('brushes').querySelectorAll('button'))b.classList.toggle('active',b.dataset.brush===k)}
async function openPNG(k,from=false,base=texName(k),data=undefined,w=32,h=32){
 const origin=pageId,serial=++versionPNG,source=data===undefined?P.bin[k]:data
 const im=source?await decodePNG(source):null
 if(serial!==versionPNG||origin!==pageId)return
 if(ready)flush()
 startFromCode=from;show('paint')
 canvas.width=im?.naturalWidth||w;canvas.height=im?.naturalHeight||h
 if(im)ctx.drawImage(im,0,0)
 artwork={k,base,source,dirty:data!==undefined,pixelsChanged:false,undo:[],redo:[],lim:Math.min(48,Math.max(1,Math.floor(16777216/(canvas.width*canvas.height*4))))}
 $('spriteName').textContent=texName(k)+'.png'
 $('slot').textContent=layerName(texName(k).slice(base.length))||'主图'
 $('dims').textContent=canvas.width+' × '+canvas.height
 for(let img of viewport.querySelectorAll('img'))img.remove()
 pointers.clear();lastPoint=gesture=null;mix=false;selectBrush('pen');refreshPaint();fitView()
}
function refreshPaint(){
$('undoP').disabled=!artwork.undo.length;$('redoP').disabled=!artwork.redo.length
 $('gridBtn').classList.toggle('lit',grid);$('combine').classList.toggle('lit',mix)
 $('spriteName').classList.toggle('changed',artwork.dirty)
}
function historyPNG(dir){
 const a=artwork,src=dir<0?a.undo:a.redo,dst=dir<0?a.redo:a.undo
 if(!src.length)return
 dst.push(ctx.getImageData(0,0,canvas.width,canvas.height));ctx.putImageData(src.pop(),0,0)
 a.dirty=a.pixelsChanged=true;refreshPaint()
}
function snapshot(){
 const a=artwork;a.redo=[];a.undo.push(ctx.getImageData(0,0,canvas.width,canvas.height))
 if(a.undo.length>a.lim)a.undo.shift()
 a.dirty=a.pixelsChanged=true;refreshPaint()
}
function pngData(){return artwork.source&&!artwork.pixelsChanged?artwork.source:canvas.toDataURL('image/png').split(',')[1]}
function savePNG(stay=false){
 let a=artwork,data=pngData()
 if(!data)return failure('无法写入 PNG')
 P.bin[a.k]=data;store(P);a.dirty=false;refreshPaint()
 if(!stay){exitPaint();notice('贴图已保存')}
}
function exitPaint(){
 if(artwork?.dirty&&!confirm('放弃尚未保存的贴图修改？'))return
 versionPNG++;artwork=null;pointers.clear()
 if(startFromCode){show('work');cm.refresh();startFromCode=false}
 else gallery()
}
function imageMenu(){
 menu(texName(artwork.k)+'.png',[['import','从手机替换 PNG',()=>choosePNG(artwork.k)],['backup','导出当前图层',()=>Host.save(texName(artwork.k)+'.png',pngData())],['layers','管理关联图层',layersMenu],['erase','清空当前图层',()=>{if(confirm('清空本层？可撤销。')){snapshot();ctx.clearRect(0,0,canvas.width,canvas.height)}}],['delete','删除贴图',()=>{if(confirm('确认从项目中删除该 PNG？')){delete P.bin[artwork.k];artwork.dirty=false;store(P);exitPaint()}}]])
}
function siblings(){
 let b=artwork.base
 return [...new Set([...textures(),artwork.k])].filter(k=>k===artwork.k||['','-base','-bottom','-top','-cell','-rotator'].some(s=>texName(k)===b+s)).sort((x,y)=>rank(x)-rank(y))
}
function rank(k){return ({'-base':0,'-bottom':1,'':2,'-rotator':3,'-cell':4,'-top':5})[texName(k).slice(artwork.base.length)]??2}
function proceed(fn){
 if(artwork.dirty){if(!confirm('切换图层前保存当前修改？'))return;savePNG(true)}
 fn()
}
function layersMenu(){
 let a=artwork
 menu('关联图层',siblings().map(k=>['image',layerName(texName(k).slice(a.base.length))+' · '+texName(k)+(k===a.k?' ✓':''),()=>{if(a.k!==k)proceed(()=>openPNG(k,startFromCode,a.base))}]).concat([['plus','添加独立图层',()=>proceed(()=>{newPNG(null,a.base,'-top');$('pw').value=canvas.width;$('ph').value=canvas.height})]]))
 $('body').insertAdjacentHTML('beforeend','<p>各图层分别导出为 PNG。预览按底座、底部、主图、转子、颜色层、顶部叠加。游戏中需有对应的绘制代码。</p>')
}
function toggleMix(){
 for(let el of viewport.querySelectorAll('img'))el.remove()
 if(!mix&&siblings().length===1){layersMenu();return}
 mix=!mix
 if(mix)for(let k of siblings()){
 if(k===artwork.k)continue
 let im=new Image();im.src='data:image/png;base64,'+P.bin[k];im.style.zIndex=rank(k);im.onload=()=>{im.style.width=100*im.naturalWidth/canvas.width+'%';im.style.height=100*im.naturalHeight/canvas.height+'%'};viewport.append(im)
 }
 canvas.style.zIndex=rank(artwork.k);refreshPaint()
}
function fitView(){scale=1;tx=ty=0;place()}
function toggleGrid(){grid=!grid;place();refreshPaint()}
function place(){
 let factor=Math.max(.001,Math.min((stage.clientWidth-32)/canvas.width,(stage.clientHeight-32)/canvas.height))*scale
 let w=canvas.width*factor,h=canvas.height*factor
 tx=Math.min(w*.5,Math.max(-w*.5,tx));ty=Math.min(h*.5,Math.max(-h*.5,ty))
 Object.assign(viewport.style,{width:w+'px',height:h+'px',transform:'translate3d('+tx+'px,'+ty+'px,0)'})
 $('fit').textContent=Math.round(scale*100)+'%'
 let guide=$('guides');guide.hidden=!grid||factor<4;guide.style.opacity=Math.min(.95,factor/11)
 guide.style.backgroundSize=factor+'px '+factor+'px'
}
new ResizeObserver(()=>{if(artwork)place()}).observe(stage)
function coord(e){
 const r=canvas.getBoundingClientRect()
 return [Math.floor((e.clientX-r.left)*canvas.width/r.width),Math.floor((e.clientY-r.top)*canvas.height/r.height)]
}
function bucket(x,y){
 const w=canvas.width,h=canvas.height,im=ctx.getImageData(0,0,w,h),buf=new Uint32Array(im.data.buffer),start=x+w*y,old=buf[start]
 ctx.fillStyle=$('color').value;ctx.fillRect(x,y,1,1)
 const val=new Uint32Array(ctx.getImageData(x,y,1,1).data.buffer)[0]
 if(old===val)return
 const ids=new Int32Array(w*h);let n=0
 function add(i){if(buf[i]===old){buf[i]=val;ids[n++]=i}}
 add(start)
 while(n){let i=ids[--n];if(i%w)add(i-1);if(i%w!==w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w)}
 ctx.putImageData(im,0,0)
}
function stroke(e,first){
 const [x,y]=coord(e)
 if(x<0||y<0||x>=canvas.width||y>=canvas.height){lastPoint=null;return}
 if(tool==='sample'){if(first){let v=ctx.getImageData(x,y,1,1).data;useColor('#'+[...v.slice(0,3)].map(n=>n.toString(16).padStart(2,'0')).join(''));selectBrush('pen');gesture={stop:true}}return}
 if(tool==='fill'){if(first){snapshot();bucket(x,y);gesture={bucket:true,stop:true}}return}
 if(!lastPoint)snapshot()
 let [u,v]=lastPoint||[x,y],steps=Math.max(1,Math.abs(u-x),Math.abs(v-y))
 ctx.fillStyle=$('color').value
 for(let i=0;i<=steps;i++){let xx=Math.round(u+(x-u)*i/steps),yy=Math.round(v+(y-v)*i/steps);if(tool==='erase')ctx.clearRect(xx,yy,1,1);else ctx.fillRect(xx,yy,1,1)}
 lastPoint=[x,y]
}
stage.onpointerdown=e=>{
 if(!artwork)return
 e.preventDefault();stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 if(pointers.size===2){
 let [a,b]=pointers.values()
 if((lastPoint||gesture?.bucket)&&artwork.undo.length){ctx.putImageData(artwork.undo.pop(),0,0);refreshPaint()}
 lastPoint=null;gesture={x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.max(1,dist(a,b)),tx,ty,scale}
 }else if(pointers.size===1){
 if(tool==='hand')gesture={x:e.clientX,y:e.clientY,tx,ty};else stroke(e,true)
 }
}
stage.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 pointers.set(e.pointerId,e)
 if(gesture?.stop||pointers.size>2)return
 if(pointers.size===2&&gesture?.d){
 let [a,b]=pointers.values(),r=stage.getBoundingClientRect(),g=gesture
 scale=Math.min(32,Math.max(.5,g.scale*dist(a,b)/g.d))
 tx=g.tx+(a.clientX+b.clientX)/2-g.x+(g.x-r.left-r.width/2-g.tx)*(1-scale/g.scale)
 ty=g.ty+(a.clientY+b.clientY)/2-g.y+(g.y-r.top-r.height/2-g.ty)*(1-scale/g.scale);place()
 }else if(gesture){tx=gesture.tx+e.clientX-gesture.x;ty=gesture.ty+e.clientY-gesture.y;place()}
 else stroke(e,false)
}
stage.onpointercancel=stage.onpointerup=e=>{pointers.delete(e.pointerId);lastPoint=null;gesture=pointers.size?{stop:true}:null}
function colorPicker(){
 modal('选择颜色','<canvas id="toneField" width="540" height="280"></canvas><input id="hue" type="range" min="0" max="359" step="1"><div class="row"><span id="chip"></span><input id="hex" maxlength="7" aria-label="十六进制颜色"></div><button class="primary" id="setColor">使用此颜色</button>')
 let picker=$('toneField'),g=picker.getContext('2d'),h=$('hue'),text=$('hex'),chip=$('chip'),x=0,y=0
 function load(s){
 const [r,b,c]=s.slice(1).match(/../g).map(v=>parseInt(v,16)/255),mx=Math.max(r,b,c),mn=Math.min(r,b,c),d=mx-mn
 h.value=d?((mx===r?(b-c)/d:mx===b?2+(c-r)/d:4+(r-b)/d)*60+360)%360:0
 x=mx?d/mx:0;y=1-mx;paint(false);chip.style.background=s
 }
 function paint(update=true){
 g.fillStyle='hsl('+h.value+',100%,50%)';g.fillRect(0,0,540,280)
 for(let [dx,dy,a,b] of [[540,0,'white','#ffffff00'],[0,280,'#00000000','black']]){
 let gr=g.createLinearGradient(0,0,dx,dy);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,540,280)
 }
 if(update){
 const rgb=g.getImageData(Math.min(539,x*540),Math.min(279,y*280),1,1).data
 text.value='#'+Array.from(rgb.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('');chip.style.background=text.value
 }
 g.beginPath();g.arc(540*x,280*y,12,0,Math.PI*2);g.strokeStyle='#0007';g.lineWidth=8;g.stroke();g.strokeStyle='white';g.lineWidth=4;g.stroke()
 }
 picker.onpointerdown=e=>{picker.setPointerCapture(e.pointerId);pick(e)}
 function pick(e){let r=picker.getBoundingClientRect();x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));paint()}
 picker.onpointermove=e=>{if(picker.hasPointerCapture(e.pointerId))pick(e)}
 text.value=$('color').value;load(text.value)
 text.oninput=()=>{if(/^#[0-9a-f]{6}$/i.test(text.value))load(text.value)}
 h.oninput=()=>paint()
 $('setColor').onclick=()=>{if(!/^#[0-9a-f]{6}$/i.test(text.value))return alert('请输入 #RRGGBB 格式的颜色');useColor(text.value);if(!['pen','fill'].includes(tool))selectBrush('pen');box.close()}
}
