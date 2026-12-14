const $=s=>document.getElementById(s),box=$('box'),cm=CodeMirror($('pad'),{lineNumbers:true,lineWrapping:true,indentUnit:4,mode:'text/x-java',inputStyle:'textarea',extraKeys:{'Ctrl-Space':()=>hint()}})
let db,P,F,loading,timer,stamp,building,projects=[]
function notice(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2300)}
function modal(t,html){$('close').hidden=!!building;$('heading').textContent=t;$('body').innerHTML=html;if(!box.open)box.showModal();box.scrollTop=0;box.removeAttribute('data-control')}
function failure(e){
 const wasBuilding=building;building=null
 let msg=String(e),match=msg.match(/([^\n:]+\.java):(\d+)\s+(.+)/)
 let file=match&&P&&Object.keys(P.txt).find(n=>match[1].trim().endsWith(n))
 modal(wasBuilding?'编译未通过':'操作未完成','<p id="reason"></p><pre id="err"></pre>')
 $('err').textContent=msg
 if(!file)return
 let line=Number(match[2]),note='请检查这一行以及上一行的拼写和括号。'
 if(/cannot be resolved|undefined/i.test(match[3]))note='名称未定义，请核对译名、拼写或导入的类。'
 if(/Type mismatch/.test(match[3]))note='类型不匹配，请检查这里需要整数、小数还是其他类型。'
 if(/insert ";"|insert ';'/.test(match[3]))note='请检查行末是否缺少分号。'
 $('reason').textContent=note
 let b=document.createElement('button');b.textContent='定位到 '+file.split('/').pop()+' 第 '+line+' 行';b.className='primary'
 b.onclick=()=>{box.close();edit(file);cm.setCursor(line-1,0);cm.scrollIntoView(cm.getCursor(),85);cm.focus()}
 $('body').prepend(b)
}
onunhandledrejection=e=>failure(e.reason)
function draw(unit){
 let c=document.createElement('canvas');c.width=c.height=32;let g=c.getContext('2d')
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 if(unit){
 for(let i=0;i<2;i++){g.save();if(i){g.translate(32,0);g.scale(-1,1)}
 for(let j=0;j<7;j++){rect(1+j*2,21-j*2,3,6+j,'#243449');rect(2+j*2,20-j*2,2,5,'#71b5ab');rect(3+j*2,20-j*2,1,3,'#d2fff0')}
 rect(10,12,6,14,'#354f65');rect(12,7,4,15,'#81dfc9');rect(14,3,2,15,'#d5fff1');rect(13,24,3,5,'#ffbb56');g.restore()}
 }else{
 rect(0,0,32,32,'#243541');rect(2,2,28,28,'#446675');rect(2,2,28,3,'#8caea9');rect(4,5,24,21,'#6a9095');rect(6,7,20,17,'#385561')
 for(let j=-7;j<=7;j++){let d=8-Math.abs(j);rect(16-d,15+j,2*d,1,j<0?'#95f6cb':'#4eb68f')}
 for(let x of [3,26])for(let y of [3,26])rect(x,y,3,3,'#243541')
 }
 return c
}
const req=indexedDB.open('studio',1)
req.onupgradeneeded=()=>req.result.createObjectStore('projects',{keyPath:'id'})
req.onerror=()=>failure(req.error)
req.onsuccess=()=>{db=req.result;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',home,{once:true});else home()}
function table(){return db.transaction('projects','readwrite').objectStore('projects')}
function store(p){p.time=Date.now();let t=table();t.put(p);t.transaction.onabort=()=>failure('保存失败，请立即备份');t.transaction.oncomplete=()=>{if(P===p&&ready)$('status').textContent=isCN()?'已保存 · 自动转回 Java':'已保存'}}
let current=null,lang,cn=true,viewFiles=false,cat='',all=[],prefix='',suffix='',original='',ready=false
const java=()=>!!F&&F.endsWith('.java'),isCN=()=>java()&&cn
const encode=s=>isCN()?translate(s,true,lang):s
const decode=s=>isCN()?translate(s,false,lang):s
function show(id){pageTransition(id)}
function menu(title,items){
 modal(title,'')
 for(let [key,label,fn] of items){let b=document.createElement('button');b.innerHTML=icon(key);b.append(label);b.onclick=()=>{box.close();fn()};$('body').append(b)}
}
function settings(){controlCenter()}
function fontSize(){zoomDialog()}
function applyFont(){setZoom(zoomValue())}
function help(){modal('像素助手 · Beta 0.3.3','<p>在偏好设置中选择日光、夜色或网格外观，调整折射强度。底部选中块可以横向拖动。</p><p>代码区双指捏合调整字号，轻触底部字号可重置。贴图库可直接导入 PNG，点代码页的图片图标可为当前对象更换贴图。画布支持双指缩放和平移。各层保存为独立贴图，实际显示由模组代码决定。</p><p>先打开示例，选择青玉墙，把生命值改成 800。点 Java 查看实际源码，再点中文继续编辑。打包和备份会自动使用 Java 原文。</p><p>中文视图支持中文语法、常用字段及全角标点。引号内是资源 ID 或显示文本，保持原文。点编辑器右上角的更多，可为陌生标识符自定义译名。反引号保护与译名重名的原始标识符。</p><p>内容库按常见注册语句分段。方法可能被多个对象共用。源文件可查看全部代码、编辑未识别的写法。编号、包名和资源路径需相互匹配。</p><p>支持带 mod.json 和 Java 源码的 ZIP。仅导入可信源码，卸载前先备份。离线编译针对 Mindustry 160.8、Java 7，不解析 Gradle 依赖。云雀需在沙盒中生成。</p><small>CodeMirror • JSZip • Eclipse ECJ • Android dx • Mindustry / Arc API<br>许可及构建说明见源码包。</small>')}
function home(){
 P=null;F=null;current=null;ready=false;show('home')
 const q=table().getAll();q.onsuccess=()=>{projects=q.result.sort((a,b)=>b.time-a.time);listHome()}
}
function searchHome(){$('findHome').hidden=!$('findHome').hidden;$('findHome').value='';listHome();if(!$('findHome').hidden)$('findHome').focus()}
function row(parent,title,sub,badge,key,fn,more,src){
 let d=document.createElement('div');d.className='item';d.innerHTML='<div class="thumb"></div><div class="fill"><b></b><small></small></div>'
 let th=d.firstChild
 if(src){let im=new Image();im.src='data:image/png;base64,'+src;th.append(im)}else th.innerHTML=icon(key)
 d.querySelector('b').textContent=title;d.querySelector('small').textContent=sub
 if(badge){let e=document.createElement('span');e.className='badge';e.textContent=badge;d.append(e)}
 if(more){let b=document.createElement('button');b.setAttribute('aria-label','项目操作');b.innerHTML=icon('more');b.onclick=e=>{e.stopPropagation();more()};d.append(b)}
 else d.insertAdjacentHTML('beforeend',icon('next'))
 d.style.setProperty('--i',Math.min(5,$(parent).childElementCount));d.onclick=fn;$(parent).append(d)
}
function empty(id,s){$(id).innerHTML='<div class="empty">'+icon('box')+s+'</div>'}
function listHome(){
 let q=$('findHome').value.trim().toLowerCase(),a=projects.filter(p=>p.name.toLowerCase().includes(q))
 $('count').textContent=a.length;$('list').replaceChildren()
 if(!a.length)empty('list',q?'没有匹配的项目':'还没有项目<br><small>新建模组，或打开上方示例开始编辑</small>')
 for(let p of a){
 let k=Object.keys(p.bin).find(k=>k.endsWith('cloud.png')||k.endsWith('blast-furnace.png'))||Object.keys(p.bin).find(k=>k.endsWith('.png'))
 let date=new Date(p.time)
 row('list',p.name,(date.getMonth()+1)+'月'+date.getDate()+'日   ·   '+Object.keys(p.bin).filter(k=>k.endsWith('.png')).length+' 张贴图','','box',()=>openP(p),()=>options(p),p.bin[k])
 }
}
function options(p){menu(p.name,[...(P===p?[['box','物品 ID 清单',itemIds]]:[]),['backup','备份源码 ZIP',()=>backup(p)],['rename','修改项目名称',()=>{let s=prompt('修改工作台名称',p.name);if(s&&s.trim()){p.name=s.trim();store(p);if(P)$('projectName').textContent=p.name;else home()}}],['delete','删除项目',()=>{if(confirm('删除「'+p.name+'」？本地项目将无法恢复。')){table().delete(p.id);home()}}]])}
function back(){
 if(cm.state.completionActive){cm.state.completionActive.close();return true}
 if(box.open){if(!building)box.close();return true}
 if(!P)return false
 if(!$('paint').hidden){exitPaint();return true}
 if(inGallery){browse(false);return true}
 if(ready){flush();browse(viewFiles,true)}else home()
 return true
}
document.addEventListener('visibilitychange',()=>{if(P&&ready&&document.hidden)flush()})
box.oncancel=e=>{if(building)e.preventDefault()}
function openP(p){P=p;cn=localStorage.mode!=='java';browse(false)}
function index(){
 lang=language(P);all=[]
 let bundle=new Map(),mod=''
 try{mod=JSON.parse(P.txt[P.meta]).name}catch{}
 for(let f of Object.keys(P.txt).sort())if(/bundle(_zh(_CN)?)?\.properties$/.test(f)){
  for(let line of P.txt[f].split('\n')){
   const m=line.match(/^\s*\w+\.(.+)\.name\s*=\s*(.+)/)
   if(m)bundle.set(m[1],m[2].trim())
  }
 }
 for(let f in P.txt)if(f.endsWith('.java')){
  for(let a of sections(P.txt[f],f)){
   a.name=a.label||bundle.get(mod+'-'+a.id)||bundle.get(a.id)||lang.zh.get(a.id)||a.id||a.type
   if(a.cat==='科技')a.name='研究 · '+(all.find(t=>t.file===f&&t.variable===a.id)?.name||a.name)+'  L'+a.line
   a.img=P.bin[Object.keys(P.bin).find(k=>k.endsWith('/'+a.id+'.png')||k.endsWith('/'+a.id+'1.png'))]
   all.push(a)
  }
 }
}
function browse(files,keep=false){
 if(!keep)$('project').querySelector('main').scrollTop=0
 inGallery=false;$('texturesTab').classList.remove('active');$('textureActions').hidden=true;$('add').hidden=false;$('filter').placeholder='搜索名称、类型或 ID';$('cards').className='';
 ready=false;F=null;current=null;clearTimeout(stamp);viewFiles=files
 if(!keep){cat='';$('filter').value=''}
 index();show('project');$('projectName').textContent=P.name
 $('viewName').textContent=files?'源文件':'内容库'
 $('add').innerHTML=icon('plus')+(files?'新建文件':'添加内容')
 $('filesTab').classList.toggle('active',files);$('libraryTab').classList.toggle('active',!files)
 if(!all.some(a=>a.cat===cat))cat=''
 display()
}
function display(){
 if(inGallery)return listPNG()
 const q=$('filter').value.trim().toLowerCase()
 $('cards').replaceChildren()
 const nav=$('cats'),x=nav.scrollLeft;nav.replaceChildren()
 if(viewFiles){
 for(let n in P.txt)if(n.toLowerCase().includes(q))row('cards',n.split('/').pop(),n,'',n.endsWith('.java')?'code':'file',()=>edit(n))
 }else{
 let counts=new Map([['',all.length]])
 for(const a of all)counts.set(a.cat,(counts.get(a.cat)||0)+1)
 for(let [c,k] of counts){
 let b=document.createElement('button');b.textContent=(c||'全部')+' '+k;b.className=c===cat?'active':'';b.onclick=()=>{cat=c;display();$('cats').querySelector('.active')?.scrollIntoView({behavior:reduce()?'auto':'smooth',inline:'nearest',block:'nearest'})};nav.append(b)
 }
 nav.scrollLeft=x
 for(let a of all)if((!cat||cat===a.cat)&&[a.name,a.id,a.type,a.cat,lang.zh.get(a.type),a.file].join(' ').toLowerCase().includes(q)){
 row('cards',a.name,(a.cat==='方法'?'方法定义':lang.zh.get(a.type)||a.type)+' · '+a.id,a.cat,a.cat==='方法'?'code':a.cat==='科技'?'grid':'box',()=>edit(a.file,a),null,a.img)
 }
 }
 if(!$('cards').children.length)empty('cards',q?'没有匹配的结果':'暂无可识别的内容，可添加模板或打开源文件')
}
function sync(){
 if(ready&&P&&!loading){
 const v=cm.getValue()
 P.txt[F]=prefix+(v===original?originalRaw:toFile(v))+suffix
 }
}
let originalRaw='',indent=''
function toFile(v){
 let lines=decode(v).split('\n')
 return lines.map((l,i)=>i&&l?indent+l:l).join('\n')
}
function flush(){clearTimeout(stamp);if(ready&&P){sync();store(P)}}
function edit(file,a=null){
 if(ready)flush()
 F=file;current=a;lang=language(P)
 const s=P.txt[F]
 prefix=a?s.slice(0,a.start):'';suffix=a?s.slice(a.end):''
 show('work');ready=true;$('directTex').hidden=!a||['科技','方法'].includes(a.cat)
 $('title').textContent=a?a.name:file.split('/').pop()
 $('scope').textContent=(a?a.cat+'  /  '+file.split('/').pop()+'  ·  L'+a.line:'完整文件  /  '+file)+'  ▾'
 renderCode()
}
function renderCode(){
 loading=true
 if(cm.state.completionActive)cm.state.completionActive.close()
 originalRaw=P.txt[F].slice(prefix.length,P.txt[F].length-suffix.length)
 indent=current?(prefix.match(/(?:^|\n)([ \t]*)$/)?.[1]||''):''
 if(indent&&originalRaw.split('\n').slice(1).some(s=>s.trim()&&!s.startsWith(indent)))indent=''
 original=encode(originalRaw.split('\n').map((l,i)=>i&&l.startsWith(indent)?l.slice(indent.length):l).join('\n'))
 $('switcher').hidden=!java()
 $('switcher').classList.toggle('right',!cn);$('cnMode').classList.toggle('active',cn);$('javaMode').classList.toggle('active',!cn)
 cm.setOption('mode',isCN()?'zhmod':java()?'text/x-java':null)
 cm.setOption('firstLineNumber',current?.line||1)
 cm.setValue(original);cm.clearHistory();cm.scrollTo(0,0);applyFont();loading=false
 $('status').textContent=isCN()?'中文编辑 · 自动转回 Java':'本地自动保存'
}
function switchMode(next){
 if(cn===next)return
 const pos=cm.getCursor(),sc=cm.getScrollInfo()
 flush();cn=next;renderCode()
 cm.setCursor(pos);cm.scrollTo(sc.left,sc.top)
}
function fullFile(){let row=current?.line||1;edit(F);cm.setCursor(row-1,0);cm.scrollIntoView(cm.getCursor(),80)}
function scopeMenu(){menu('查看范围',[...(current?[['file','查看完整文件',fullFile]]:[]),['grid','返回内容库',()=>{flush();browse(false)}],['code','所有源文件',()=>{flush();browse(true)}]])}
function toolsMenu(){
 menu('编辑选项',[['box','物品 ID 清单',itemIds],['grid','切换内容或文件',scopeMenu],...(java()?[['rename','自定义中文译名',aliases]]:[]),['tune','设置字号',fontSize],['backup','备份源码 ZIP',()=>backup()],['help','使用说明',help]])
}
function aliases(){
 flush()
 const unmapped=[...new Set(lex(P.txt[F]).map(t=>t.v).filter(v=>ident.test(v)&&/[A-Za-z]/.test(v)&&!lang.zh.has(v)))]
 modal('项目译名','<p>为自定义类、字段或方法指定中文名称，所有 Java 文件同步生效。</p><select id="from"></select><input id="to" placeholder="输入不重复的中文名"><button class="primary" onclick="applyAlias()">保存译名</button>')
 for(let a of [...unmapped,...Object.keys(P.aliases||{})])$('from').add(new Option(a,a))
 if(!$('from').length)$('body').textContent='当前文件中的标识符均已有中文名称。'
 else{$('from').onchange=()=>{$('to').value=P.aliases?.[$('from').value]||''};$('from').onchange()}
}
function applyAlias(){
 let a=$('from').value,b=$('to').value.trim()
 if(!/^[\u3400-\u9fff]+$/.test(b)||(lang.en.has(b)&&lang.en.get(b)!==a)||lang.zh.has(b))return alert('请输入未使用的纯中文名称')
 P.aliases={...P.aliases,[a]:b};store(P);lang=language(P);box.close();renderCode()
}
CodeMirror.defineMode('zhmod',()=>({
 startState:()=>({block:false}),
 token(stream,state){
 if(state.block||stream.match('/*')){const i=stream.string.indexOf('*/',stream.pos);state.block=i<0;if(i<0)stream.skipToEnd();else stream.pos=i+2;return 'comment'}
 if(stream.match('//')){stream.skipToEnd();return 'comment'}
 if(stream.match(/^(?:"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|“[^”]*”?|‘[^’]*’?)/))return 'string'
 if(stream.match(/^(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?)[fFdDlL]?/))return 'number'
 if(stream.match(/^[\w$\u3400-\u9fff]+/)){
 const v=lang.en.get(stream.current())||stream.current()
 if(/^(public|static|final|private|protected|class|interface|new|return|extends|void|if|else|for|while|continue|break|int|boolean|float|double|long|package|import|this|super|try|catch|throw|throws|implements)$/.test(v))return 'keyword'
 if(/^(true|false|null)$/.test(v))return 'atom'
 if(/^[A-Z]/.test(v))return 'type'
 return stream.match(/^\s*[(（]/,false)?'property':null
 }
 return /[=+*<>]/.test(stream.next())?'operator':null
 }
}))
cm.on('change',()=>{if(ready&&!loading){$('status').textContent='保存中…';clearTimeout(stamp);stamp=setTimeout(flush,350)}})
cm.on('cursorActivity',()=>{$('loc').textContent='行 '+(cm.getCursor().line+(current?.line||1))+'   列 '+(cm.getCursor().ch+1)})
function create(){modal('创建 Java 模组','显示名称<input id=nm value="我的模组">模组 ID<input id=mid value="pixel-'+Date.now().toString(36)+'">初始内容<select id=type><option>建筑 + 单位</option><option>建筑 · 青玉墙</option><option>单位 · 云雀</option><option>空白工程</option></select><button class=primary onclick="make()">创建并编辑</button>')}
function demo(){create();$('nm').value='青玉与云雀';make()}
function sprite(p,id,u){p.bin[(p.meta.startsWith('assets/')?'assets/':'')+'sprites/'+id+'.png']=draw(u).toDataURL().split(',')[1]}
function make(){
 let name=$('nm').value.trim(),id=$('mid').value.trim(),t=$('type').selectedIndex
 if(!name||!/^([a-z][a-z0-9-]{1,45})$/.test(id))return alert('请填名称，ID 以小写字母开头，使用 2–46 位小写字母、数字或短横线')
 let p={name,id:Date.now(),meta:'assets/mod.json',txt:{},bin:{}},pkg='pixel.m'+id.replace(/-/g,'_')
 p.txt['src/'+pkg.replace('.','/')+'/Main.java']=head.replace('package pixel;', 'package '+pkg+';')+(t<2?wall:'')+(t===0||t===2?unit:'')+tail
 p.txt[p.meta]=JSON.stringify({name:id,displayName:name,author:'Astra',version:'1.0',minGameVersion:'160.8',main:pkg+'.Main',java:true},null,2)
 if(t<2)sprite(p,'jade-wall',false);if(t===0||t===2)sprite(p,'cloud',true)
 box.close();store(p);openP(p)
}
function valid(n){return n.length<240&&!n.startsWith('/')&&!n.includes('\\')&&!n.split('/').some(k=>!k||['..','.','__proto__','constructor','prototype'].includes(k))}
function addFile(){let n=prompt('新文件路径','src/Example.java');if(!n)return;if(!valid(n)||n in P.txt||n in P.bin)return failure('路径无效或已存在');P.txt[n]='';edit(n);store(P)}
function insert(s){box.close();cm.focus();cm.replaceSelection(s)}
function addContent(){
 if(viewFiles)return addFile()
 const choices=[]
 for(let f in P.txt)if(f.endsWith('.java')){
 const tok=lex(P.txt[f]).filter(t=>!/^\s|^\/\*|^\/\//.test(t.v))
 for(let i=0;i<tok.length;i++)if(tok[i].v==='loadContent'&&tok[i+1]?.v==='('&&tok[i+2]?.v===')'&&tok[i+3]?.v==='{'){
 let d=1
 for(let k=i+4;k<tok.length;k++){
 if(tok[k].v==='{')d++
 if(tok[k].v==='}'&&--d===0){choices.push({file:f,end:tok[k].i});break}
 }
 }
 }
 if(!choices.length)return failure('没有找到 loadContent() 方法，请在源文件中创建该方法。')
 modal('添加内容','目标文件<select id="dest"></select>模板<select id="kind"><option>建筑 · 墙体</option><option>单位 · 飞行</option><option>物品 · 材料</option><option>建筑 · 加工厂</option></select>内部 ID<input id="uid" value="part-'+(all.length+1)+'">中文名<input id="cn" value="新内容"><button id="generate" class="primary">添加并编辑</button>')
 choices.forEach((a,i)=>$('dest').add(new Option(a.file,i)))
 $('generate').onclick=()=>{
 let {file,end}=choices[$('dest').value],id=$('uid').value.trim(),name=$('cn').value.trim(),k=$('kind').selectedIndex
 if(!name||!/^[a-z][a-z0-9-]+$/.test(id)||all.some(a=>a.id===id)||Object.keys(P.bin).some(n=>n.endsWith('/'+id+'.png')))return alert('请输入名称及未使用的英文 ID')
 let src=[wall,unit,'        new Item("jade-wall", arc.graphics.Color.valueOf("76e0bd")) {{\n            localizedName = "青玉墙";\n            alwaysUnlocked = true;\n        }};','        new mindustry.world.blocks.production.GenericCrafter("jade-wall") {{\n            localizedName = "青玉墙";\n            requirements(Category.crafting, with(Items.copper, 35));\n            craftTime = 60f;\n            consumeItems(with(Items.coal, 2));\n            outputItem = new ItemStack(Items.graphite, 1);\n            alwaysUnlocked = true;\n        }};'][k]
 src=src.trimEnd().replace(k===1?'cloud':'jade-wall',id).replace(k===1?'"云雀"':'"青玉墙"',()=>JSON.stringify(name))
 let s=P.txt[file],imports=MainImports(s,src)
 s=s.slice(0,end).trimEnd()+'\n\n'+src+'\n    '+s.slice(end)
 const pkg=s.match(/^\s*package\s+[\w.]+\s*;/m),pos=pkg?pkg.index+pkg[0].length:0
 P.txt[file]=imports?s.slice(0,pos)+'\n'+imports+s.slice(pos):s
 sprite(P,id,k===1);store(P);box.close();index();cat='';$('filter').value=''
 edit(file,all.find(a=>a.file===file&&a.id===id))
 }
}
function MainImports(s,src){
 let imports=''
 for(let path of ['mindustry.type.Item','mindustry.type.Category','mindustry.type.ItemStack','mindustry.content.Items','mindustry.world.blocks.defense.Wall','mindustry.type.UnitType','mindustry.gen.Unit','mindustry.gen.UnitEntity','arc.func.Prov','static mindustry.type.ItemStack.with']){
 const n=path.split('.').pop(),line='import '+path+';'
 if(new RegExp('\\b'+n+'\\b').test(src)&&!s.includes(line)&&!s.includes('import '+path.slice(0,-n.length)+'*;'))imports+=line+'\n'
 }
 return imports
}
const glossary=words.slice()
for(let [a,b] of dictionary)if(!words.some(w=>w[0]===a))glossary.push([a,b,category(a)||(/^[A-Z]/.test(a)?'类名或类型':'Java 语法或常用名称')])
function match(q){
 let s=q.toLowerCase()
 return glossary.concat(Object.entries(P?.aliases||{}).map(([a,b])=>[a,b,'项目译名'])).filter(w=>w[0].toLowerCase().includes(s)||w[1].includes(s)).sort((a,b)=>Number(b[0].toLowerCase().startsWith(s)||b[1].startsWith(s))-Number(a[0].toLowerCase().startsWith(s)||a[1].startsWith(s)))
}
function code(w){return w[3]?w[0]+' = '+w[3]+';':w[0]}
function dict(){
 modal('代码词典 · '+glossary.length,'<input id="query" placeholder="搜索中文或 Java 名称"><div id="results"></div>')
 let q=$('query')
 q.oninput=()=>{$('results').replaceChildren();for(let w of match(q.value)){
 let d=document.createElement('div');d.className='entry'
 let c=document.createElement('code');c.textContent=w[0];let sm=document.createElement('small');sm.textContent=w[2];d.append(c,'　'+w[1],document.createElement('br'),sm)
 if(w[3]){let e=document.createElement('pre');e.textContent=encode(code(w));d.append(e)}
 if(ready&&java())d.onclick=()=>insert(encode(code(w)))
 $('results').append(d)
 }}
 q.oninput()
}
function hint(auto=false){
 if(!ready||!java()||box.open)return
 if(auto&&['string','comment'].includes(cm.getTokenAt(cm.getCursor()).type))return
 let c=cm.getCursor(),s=cm.getLine(c.line).slice(0,c.ch),q=(s.match(/[\w$\u3400-\u9fff]+$/)||[''])[0]
 if(auto&&!q)return
 const field=/[.。]$/.test(s.slice(0,s.length-q.length)),assignment=/^\s*[=＝]/.test(cm.getLine(c.line).slice(c.ch))
 let list=match(q).slice(0,50).map(w=>{
 let v=encode(!field&&!assignment&&/[\u3400-\u9fff]/.test(q)?code(w):w[0])
 return {displayText:w[1]+'   '+w[0],text:field?v.split('.').pop():v}
 })
 if(!list.length)return
 cm.showHint({completeSingle:false,hint:()=>({list,from:CodeMirror.Pos(c.line,c.ch-q.length),to:c})})
}
let ime=false,delay
cm.getWrapperElement().addEventListener('compositionstart',()=>{ime=true;clearTimeout(delay);cm.state.completionActive?.close()},true)
cm.getWrapperElement().addEventListener('compositionend',()=>{ime=false;clearTimeout(delay);delay=setTimeout(()=>hint(true),180)},true)
cm.on('inputRead',()=>{clearTimeout(delay);if(!ime&&ready&&java())delay=setTimeout(()=>hint(true),190)})
for(let s of ['=',';','.',',','(',')','{','}','"','[',']','+','-','*','/','<','>','_']){let b=document.createElement('button');b.textContent=s;b.onclick=()=>insert(s);$('bar').append(b)}
async function receive(data){
 let zip=await JSZip.loadAsync(data,{base64:true}),entries=Object.values(zip.files).filter(e=>!e.dir)
 if(entries.length>1000||entries.reduce((a,e)=>a+e._data.uncompressedSize,0)>16*1024*1024)throw Error('项目超过 1000 文件或解压后超过 16 MB')
 let meta=entries.find(e=>/(^|\/)mod\.json$/.test(e.name))
 if(!meta)throw Error('找不到 mod.json')
 let prefix=meta.name.replace(/(assets\/)?mod\.json$/,''),p={id:Date.now(),txt:{},bin:{},meta:meta.name.slice(prefix.length)}
 for(let e of entries){
 if(!e.name.startsWith(prefix))continue
 let n=e.name.slice(prefix.length);if(!valid(n)||e.unsafeOriginalName!==e.name)throw Error('压缩包路径不安全')
 if(/\.(java|json|hjson|properties|md|txt|xml|gradle|js|frag|vert)$/i.test(n))p.txt[n]=await e.async('string')
 else p.bin[n]=await e.async('base64')
 }
 let m=JSON.parse(p.txt[p.meta]);p.name=String(m.displayName||m.name||'导入项目')
 if(!Object.keys(p.txt).some(k=>k.endsWith('.java')))throw Error('缺少 Java 源文件，请选择源码 ZIP')
 let settings=p.txt['pixelstudio-aliases.json']
 if(settings){let list=JSON.parse(settings);p.aliases={};let used=new Set(dictionary.values());for(let [a,b] of Object.entries(list))if(ident.test(a)&&!dictionary.has(a)&&/^[\u3400-\u9fff]+$/.test(b)&&!used.has(b)&&b!=='项目包'){p.aliases[a]=b;used.add(b)}delete p.txt['pixelstudio-aliases.json']}
 store(p);openP(p);notice('已导入独立副本')
}
async function backup(p=P){if(P)flush();let z=new JSZip();if(p.aliases)z.file('pixelstudio-aliases.json',JSON.stringify(p.aliases));for(let k in p.txt)z.file(k,p.txt[k]);for(let k in p.bin)z.file(k,p.bin[k],{base64:true});Host.save(p.name.replace(/[^\w\u4e00-\u9fff-]/g,'_')+'-'+Date.now()+'.zip',await z.generateAsync({type:'base64',compression:'DEFLATE'}))}
function pack(){
 if(building)return
 try{
 flush();let m=JSON.parse(P.txt[P.meta]);if(!/^[a-zA-Z0-9_-]+$/.test(m.name)||!m.main)throw Error('检查 mod.json 中的 name 和 main')
 let src={}
 for(let k in P.txt)if(k.endsWith('.java'))src[k]=P.txt[k].replace(/^(\s*)Events\.on\((\w+)\.class,\s*(\w+)\s*->\s*([\w.]+\([^;{}]*\))\);\s*$/gm,'$1Events.on($2.class, new arc.func.Cons<$2>() { public void get($2 $3) { $4; } });')
 building={m,p:P};modal('正在编译','<p>Java → CLASS → DEX</p>');setTimeout(()=>{try{Host.build(JSON.stringify(src))}catch(e){failure(e)}},80)
 }catch(e){failure(e)}
}
async function compiled(s){
 let {m,p}=building,o=JSON.parse(s),z=new JSZip()
 if(!o[m.main.replace(/\./g,'/')+'.class'])throw Error('入口类不存在，请核对 mod.json 的 main 与 Java 包名')
 function add(k,v,b){
 if(p.meta==='assets/mod.json'&&!k.startsWith('assets/'))return
 let n=k.replace(/^assets\//,'');if(/^(src|build|META-INF|out)\/|\.(class|dex|java|jar|zip)$/i.test(n))return
 z.file(n,v,{base64:b})
 }
 for(let k in p.txt)add(k,p.txt[k],false)
 for(let k in p.bin)add(k,p.bin[k],true)
 for(let k in o)z.file(k,o[k],{base64:true})
 let data=await z.generateAsync({type:'base64',compression:'DEFLATE'});building=null;box.close();Host.save(m.name+'.jar',data)
}
