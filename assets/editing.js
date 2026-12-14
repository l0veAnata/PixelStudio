// Keep CodeMirror's selection when the toolbar is touched.
$('bar').addEventListener('mousedown',e=>e.preventDefault())
function copyText(s){
 if(!s)return notice('没有可复制的文本')
 Host.writeClip(s)
}
function copyCode(){
 copyText(cm.somethingSelected()?cm.getSelection():cm.getValue())
}
let pendingClip=null,clipSerial=0
function pasteCode(){
 if(ime)return notice('请先完成输入法选词')
 cm.state.completionActive?.close()
 pendingClip={id:++clipSerial,doc:cm.getDoc(),p:P,f:F,a:current,mode:cn,value:cm.getValue(),start:cm.getCursor('from'),end:cm.getCursor('to')}
 Host.readClip(clipSerial)
}
function acceptClip(payload){
 const k=payload.indexOf('|'),s=payload.slice(k+1),r=pendingClip
 if(!r||Number(payload.slice(0,k))!==r.id)return
 pendingClip=null
 if(!ready||box.open||r.p!==P||r.f!==F||r.a!==current||r.mode!==cn||r.doc!==cm.getDoc()||r.value!==cm.getValue())return notice('编辑位置已变化，请重新粘贴')
 if(!s)return notice('剪贴板中没有可读取的文字')
 cm.setSelection(r.start,r.end)
 cm.replaceSelection(s.replace(/\r\n?/g,'\n'),'end','paste')
 cm.focus();cm.scrollIntoView(cm.getCursor())
}
function selectText(){
 const value=cm.getValue(),start=cm.indexFromPos(cm.getCursor('from')),end=cm.indexFromPos(cm.getCursor('to'))
 modal('选取代码','<small>长按拖动系统选区，可直接复制。点「使用选区」回到编辑器后可粘贴替换。</small><textarea id="plainCode" readonly spellcheck="false"></textarea><button id="selectFull">全选</button><button id="takeRange">使用选区</button>')
 const t=$('plainCode')
 t.value=value;t.setSelectionRange(start,end)
 t.scrollTop=Math.max(0,cm.getCursor('from').line*24-60)
 $('selectFull').onclick=()=>{t.focus();t.select()}
 $('takeRange').onclick=()=>{
  const a=t.selectionStart,b=t.selectionEnd
  box.close();cm.setSelection(cm.posFromIndex(a),cm.posFromIndex(b));cm.scrollIntoView(cm.getCursor())
 }
}
function itemIds(){
 if(ready)sync()
 const prev=lang
 index()
 const items=all.filter(a=>a.cat==='物品'&&a.id)
 if(ready)lang=prev
 modal('物品 ID · '+items.length,'<input id="idFilter" placeholder="搜索名称、ID 或变量"><small>贴图用 ID，建造要求用变量。局部变量仅在声明后的有效范围内可用。</small><div id="idRows"></div>')
 const q=$('idFilter'),rows=$('idRows')
 q.oninput=()=>{
  rows.replaceChildren()
  for(const a of items){
   const v=a.variable,z=v?translate(v,true,lang):''
   if(![a.name,a.id,v,z].join(' ').toLowerCase().includes(q.value.trim().toLowerCase()))continue
   const d=document.createElement('div');d.className='entry'
   const add=(tag,str,fn)=>{const e=document.createElement(tag);e.textContent=str;if(fn)e.onclick=fn;d.append(e);return e}
   add('b',a.name);add('code',a.id)
   add('small',(v?'中文 '+z+'　Java '+v:'未识别变量')+' · '+a.file.split('/').pop()+' L'+a.line)
   add('button','复制 ID',()=>copyText(a.id))
   if(v)add('button','复制变量',()=>copyText(ready&&isCN()?z:v))
   if(v&&ready&&java())add('button','插入变量',()=>insert(isCN()?z:v))
   rows.append(d)
  }
  if(!rows.children.length)rows.textContent='未找到匹配的物品，当前支持直接用 new Item 声明的字符串 ID。'
 }
 q.oninput()
}
