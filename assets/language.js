// Java tokens, including comments and literal contents, are scanned exactly once per pass.
const dictionary = new Map(words.filter(w=>!w[0].includes('.')).map(w=>w.slice(0,2)))
const pairs=`
ErekirUnitType 埃里克尔单位 NeoplasmUnitType 瘤液单位 MissileUnitType 导弹单位 TankUnitType 坦克单位 ArmoredConveyor 装甲传送带 Duct 管道 StackRouter 堆叠路由器 LaunchPad 发射台 MassDriver 质量驱动器 Incinerator 焚化炉
miningSpeed 开采速度 mineWalls 开采墙壁 mineFloor 开采地面 targetable 可被选中 hittable 可被击中 canDrown 可溺水 createWreck 生成残骸 buildBeamOffset 建造光束偏移 drawCell 绘制核心色块 drawItems 绘制物品 drawShields 绘制护盾 useUnitCap 占用单位上限 playerControllable 玩家可控 logicControllable 逻辑可控 flyingLayer 飞行图层 riseSpeed 起飞速度 outlineRadius 描边半径 trailLength 尾迹长度 trailColor 尾迹颜色 trailScl 尾迹比例 boostMultiplier 助推倍率 canHeal 是否可修复 researchCost 研究成本 constructTime 制造时间 plans 制造方案 UnitPlan 单位方案 upgrades 升级列表 upgrade 升级 produceTime 产出用时 efficiency 效率 optional 可选 boost 助推倍数 warmupSpeed 预热速度 hasConsumers 有消耗项 squareSprite 方形贴图 scaledHealth 缩放生命值 buildType 建筑生成器 itemCapacity 物品容量 consumesTap 消耗点击 canOverdrive 支持超速 requiresWater 需要水 floating 浮动 placeableLiquid 可放液面 displayFlow 显示流量 placeablePlayer 玩家可放置 destructible 可破坏 breakable 可拆除 configurable 可配置 drawPlace 绘制放置预览 updateTile 更新地格 hasShadow 显示阴影 outputsItems 输出物品开关 category 所属类别 visibility 可见性 material 原料类型 resource 资源类型 set 设置 each 遍历 find 查找 firstElement 首项 last 末项 copy 复制 isEmpty 为空 contains 包含 clamp 限制范围 lerp 插值 chance 概率 of 构造 getByName 按名获取 getClass 获取类 toArray 转数组 Arrays 数组工具 Collections 集合工具 HashSet 哈希集合 Set 集合 StringBuilder 文本缓冲 Runnable 可运行对象 run 运行 IOException 输入输出异常 parseInt 解析整数 parseFloat 解析浮点数 format 格式化 replace 替换 split 拆分 size 尺寸 is 是 local 本地 global 全局 debug 调试 main 主入口 args 参数组 player 玩家 team 队伍 data 数据 entity 实体对象 group 分组 value 值 index 下标 module 模块 manager 管理器 config 配置 count 数量计数 speedMultiplier 速度倍率 timeScale 时间倍率 amount 数量
package 包 import 导入 static 静态 protected 受保护 final 最终 abstract 抽象 void 无返回值 interface 接口 implements 实现 super 父类 this 本体 null 空值 true 真 false 假 double 双精度 long 长整数 short 短整数 byte 字节 char 字符 enum 枚举 if 如果 else 否则 for 循环 while 当 do 执行 switch 选择 case 情形 default 默认 break 跳出 continue 继续 try 尝试 catch 捕获 finally 最后 throws 抛出声明 throw 抛出 instanceof 属于 native 本地方法 strictfp 严格浮点 synchronized 同步 transient 临时 volatile 易变 assert 断言 const 常量 goto 转到 Override 重写 Deprecated 已弃用 String 字符串 Object 对象 Exception 异常 Integer 整数类 Float 浮点类 Double 双精度类 Boolean 布尔类 System 系统 out 输出流 println 打印行 print 打印 StringBuilder 文本缓冲 append 追加 Math 数学 max 最大值 min 最小值 abs 绝对值 sqrt 平方根 pow 乘方 sin 正弦 cos 余弦 round 四舍五入 floor 地面 ceil 向上取整 PI 圆周率 ArrayList 数组列表 List 列表 Map 映射 HashMap 哈希表 java 爪哇 lang 语言 util 工具类库 equals 相等 toString 转文本 length 长度
pixel 像素包 Main 主类 mindustry 像素工厂 mod 模组包 Mod 模组 type 类型包 world 世界 blocks 建筑包 production 生产包 environment 环境包 content 内容包 gen 实体包 arc 弧库 func 函数包 graphics 图形包 math 数学包 game 游戏包 draw 绘制包 init 初始化 update 更新 load 加载 name 名称 id 编号 author 作者 version 版本 enabled 启用 hidden 隐藏 details 详情 icon 图标
Unit 单位 UnitEntity 单位实体 Prov 提供器 Cons 消费函数 get 获取 create 创建 with 组合 Category 分类 defense 防御 crafting 加工 distribution 运输 power 电力 turret 炮塔 units 单位组 liquid 液体类 logic 逻辑 effect 效果 Items 物品库 Liquids 液体库 Blocks 建筑库 UnitTypes 单位库 copper 铜 lead 铅 coal 煤 graphite 石墨 silicon 硅 water 水 sand 沙子 titanium 钛 thorium 钍 scrap 废料 metaglass 钢化玻璃 plastanium 塑钢 phaseFabric 相织布 surgeAlloy 巨浪合金 sporePod 孢子荚 pyratite 硫化物 blastCompound 爆炸混合物 oil 石油 slag 矿渣 cryofluid 冷冻液 air 空气
Block 建筑 Building 建筑实体 Liquid 液体 LiquidStack 液体堆 OreBlock 矿石地块 Floor 地板 StaticWall 静态墙 Drill 钻头 BeamDrill 光束钻头 BurstDrill 脉冲钻头 Pump 泵 SolidPump 固体泵 Conveyor 传送带 StackConveyor 堆叠传送带 Router 路由器 Junction 交叉器 Sorter 分类器 Unloader 装卸器 ItemBridge 物品桥 Conduit 导管 LiquidRouter 液体路由器 StorageBlock 仓库 CoreBlock 核心 UnitFactory 单位工厂 Reconstructor 单位重构厂 PowerNode 电力节点 Battery 电池 ConsumeGenerator 消耗发电机 SolarGenerator 太阳能板 ThermalGenerator 热能发电机 PowerGenerator 发电机 Separator 分离机 AttributeCrafter 属性工厂 LiquidConverter 液体转换器 HeatCrafter 热能工厂 PayloadConveyor 载荷传送带 MendProjector 修复投影器 OverdriveProjector 超速投影器 ForceProjector 力场投影器 Door 门 LightBlock 灯 LogicBlock 逻辑建筑 Turret 炮塔类 ItemTurret 物品炮塔 PowerTurret 电力炮塔 LiquidTurret 液体炮塔 LaserTurret 激光炮塔 RepairTurret 修理塔 StatusEffect 状态效果 Planet 行星 Weather 天气 SectorPreset 区域预设
Color 颜色 valueOf 解析颜色 color 色值 white 白色 black 黑色 Fx 特效库 smeltsmoke 冶炼烟雾 none 无特效 drawer 绘制器 DrawMulti 组合绘制 DrawDefault 默认绘制 DrawFlame 火焰绘制 DrawBlock 建筑绘制 craftEffect 生产特效 updateEffect 更新特效 updateEffectChance 更新特效概率 consumesPower 使用电力 outputsPower 输出电力 outputsLiquid 输出液体 outputItems 输出物品组 outputLiquid 输出液体堆 outputLiquids 输出液体组 consumeItem 消耗单个物品 consumeLiquids 消耗液体组 powerProduction 发电量 drillTime 钻取时间 tier 等级 pumpAmount 泵送量 capacity 容量 amount 数量 item 材料 liquidCapacity 液体容量 researchCostMultiplier 研究成本倍率 researchRequirements 研究需求 buildTime 建造时间 buildVisibility 建造可见性 BuildVisibility 可见性类 shown 显示 shownPlanets 可见行星 variants 变体数量 oreDefault 默认矿脉 oreScale 矿脉尺度 oreThreshold 矿脉阈值 itemDrop 掉落物 isLiquid 是液体 hasSurface 有表面 explosiveness 爆炸性 radioactivity 放射性 charge 电荷 viscosity 黏度 temperature 温度 heatCapacity 热容量
UnitType 单位类型 MechUnit 机甲单位 LegsUnit 多足单位 TankUnit 履带单位 UnitWaterMove 水上单位命令 payloadCapacity 载荷容量 targetAir 对空 targetGround 对地 outlineColor 描边颜色 engineSize 引擎尺寸 engineOffset 引擎偏移 faceTarget 面向目标 hovering 悬浮 circleTarget 环绕目标 controller 控制器 abilities 能力组 weapons 装备组 legCount 腿数 legLength 腿长 rotate 转动 rotation 旋转角度 width 宽度 height 高度 radius 半径 time 时间 duration 持续时间 delay 延时
TechTree 科技树 TechNode 科技节点 techNode 研究节点 Objectives 目标库 objectives 目标列表 Produce 生产目标 Research 研究目标 empty 空数组 graphitePress 石墨压缩机 copperWall 铜墙 Planets 行星库 serpulo 塞普罗 erekir 埃里克尔 Events 事件库 on 监听 EventType 事件类型 PlayEvent 开局事件 event 事件 Vars 全局变量 Tile 地格 tile 获取地格 tiles 地格组 overlay 覆盖层 setOverlay 设置覆盖层 block 方块 rules 规则 state 游戏状态 tags 标签 planet 当前行星 pvp 对战模式 net 网络 client 客户端 isEditor 是编辑器 tick 时刻 map 当前地图 hashCode 哈希值 containsKey 包含键 add 添加 addAll 全部添加 remove 移除 put 写入 clear 清空 Rand 随机类 random 随机数 Mathf 数学工具 Seq 序列 Log 日志 info 信息 Time 时钟 delta 时间增量
uac 合金包 AlloyMod 合金模组 iron 铁 ore 矿石 refined 精铁 furnace 高炉 small 小型 large 大型 wall 创建墙体 smelt 冶炼节点 first 首个节点 seedIron 生成铁矿 free 可用地格 patches 矿簇数 attempt 尝试次数 dx 横向偏移 dy 纵向偏移 x 横坐标 y 纵坐标 w 图宽 h 图高 t 当前格 d 距离平方 i 索引 j 次索引
`.trim().split(/\s+/)
for(let i=0;i<pairs.length;i+=2)dictionary.set(pairs[i],pairs[i+1])
const punctuation = new Map(Array.from('（）｛｝［］，；。．：＝＋－＊／％！＜＞＆｜？　').map((c,i)=>[c,'(){}[],;..:=+-*/%!<>&|? '[i]]))
for(let i=0;i<10;i++)punctuation.set(String.fromCharCode(65296+i),String(i))
const ident=/^[\p{L}_$][\p{L}\p{M}\p{N}_$]*$/u
function lex(s,cn=false){
 const re=/\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\\r\n])*"?|'(?:\\[\s\S]|[^'\\\r\n])*'?|[\p{L}_$][\p{L}\p{M}\p{N}_$]*|(?:0[xX][a-fA-F\d_]+(?:\.[a-fA-F\d_]*)?(?:[pP][+-]?[\d_]+)?[lLfFdD]?|0[bB][01_]+[lL]?|(?:[0-9][\d_]*(?:\.[\d_]*)?|\.[0-9][\d_]*)(?:[eE][+-]?[\d_]+)?[fFdDlL]?)|\s+|./gu
 let m,a=[]
 while((m=re.exec(s))){
  let v=m[0],i=m.index
  if(cn&&'“‘`'.includes(v)){
   let end=v==='“'?'”':v==='‘'?'’':'`',k=i+1
   while(k<s.length&&s[k]!==end&&s[k]!=='\n'){if(s[k]==='\\')k++;k++}
   if(s[k]===end){re.lastIndex=k+1;v=s.slice(i,k+1)}
  }
  a.push({v,i,end:re.lastIndex})
 }
 return a
}
function language(p){
 const zh=new Map(dictionary)
 for(let n in p.txt)if(n.endsWith('.java')){
  let pkg=p.txt[n].match(/\bpackage\s+pixel\.(m\w+)\s*;/)
  if(pkg&&!Array.from(zh.values()).includes('项目包'))zh.set(pkg[1],'项目包')
 }
 for(const [a,b] of Object.entries(p.aliases||{}))if(ident.test(a)&&ident.test(b))zh.set(a,b)
 const en=new Map([...zh].map(([a,b])=>[b,a]))
 return {zh,en}
}
function translate(s,toZh,lang){
 const {zh,en}=lang
 return lex(s,!toZh).map(({v})=>{
  if(toZh)return zh.get(v)||(en.has(v)?'`'+v+'`':v)
  if(v[0]==='`'&&v.endsWith('`')&&v.length>2)return v.slice(1,-1)
  if(v.startsWith('“')&&v.endsWith('”'))return '"'+v.slice(1,-1).replace(/"/g,'\\"')+'"'
  if(v.startsWith('‘')&&v.endsWith('’'))return "'"+v.slice(1,-1)+"'"
  return en.get(v)||punctuation.get(v)||v
 }).join('')
}
const types={
 '单位':'UnitType ErekirUnitType MissileUnitType TankUnitType NeoplasmUnitType',
 '建筑':'Block Wall Door Drill BeamDrill BurstDrill Pump SolidPump Conveyor StackConveyor Router Junction Sorter Unloader ItemBridge Conduit LiquidRouter StorageBlock CoreBlock UnitFactory Reconstructor PowerNode Battery ConsumeGenerator SolarGenerator ThermalGenerator PowerGenerator Separator GenericCrafter AttributeCrafter LiquidConverter HeatCrafter PayloadConveyor MendProjector OverdriveProjector ForceProjector LightBlock LogicBlock Turret ItemTurret PowerTurret LaserTurret LiquidTurret RepairTurret ArmoredConveyor Duct StackRouter LaunchPad MassDriver Incinerator',
 '物品':'Item','矿物':'OreBlock Floor StaticWall','液体':'Liquid','科技':'TechNode','其他':'StatusEffect Planet Weather SectorPreset'
}
const categories=new Map(Object.entries(types).flatMap(([c,l])=>l.split(' ').map(t=>[t,c])))
function category(t){return categories.get(t)||(/UnitType$/.test(t)?'单位':/(?:Crafter|Drill|Conveyor|Generator|Turret|Wall|Factory|Block|Pump|Router)$/.test(t)?'建筑':null)}
function sections(s,file){
 const a=lex(s).filter(t=>!/^\s|^\/\*|^\/\//.test(t.v)),v=i=>a[i]?.v||'',out=[],stk=[],par=[],brace=[]

 for(let i=0;i<a.length;i++){
  let x=v(i)
  if(x==='(')par.push(i)
  if(x===')'&&par.length){let l=par.pop();a[l].match=i;a[i].match=l}
  if(x==='{')stk.push(i)
  if(x==='}'&&stk.length){let l=stk.pop();a[l].match=i;a[i].match=l;brace.push(l)}
 }
 function part(i,j,cat,type,id,variable=''){
  let start=a[i].i,end=a[j].end,raw=s.slice(start,end)
  let localized=raw.match(/\blocalizedName\s*=\s*"([^"\n]+)"/)
  return {file,start,end,cat,type,id,variable,label:localized?.[1]||'',line:s.slice(0,start).split('\n').length}
 }
 const factories=new Map()
 for(let l of brace)if(v(l-1)===')'){
  let k=a[l-1].match-1
  if(category(v(k-1))&&ident.test(v(k)))factories.set(v(k),v(k-1))
 }
 function scan(start,stop,returns){
  let i=start,prior=null
  for(let j=start;j<stop;j++){
   if(v(j)==='{'){
    if(!a[j].match)return
    if(v(j-1)==='static'){j=a[j].match;i=j+1;prior=null;continue}
    if(v(j-1)===')'&&v(a[j-1].match-2)!=='new'&&!a.slice(i,j).some(t=>t.v==='new')){
     j=a[j].match;i=j+1;prior=null;continue
    }
    j=a[j].match;continue
   }
   if(v(j)==='('&&a[j].match){j=a[j].match;continue}
   if(v(j)!==';')continue
   let eq=-1,ctor=-1,call=-1
   for(let k=i;k<j;k++){if(v(k)==='='&&eq<0)eq=k;if(v(k)==='new'){ctor=k;break}if(v(k)==='('){call=k;break}}
   let kind=ctor>=0?v(ctor+1):eq>=i&&call>eq?(factories.get(v(call-1))||(eq>=i+2?v(eq-2):null)):null
   if(ctor>=0)while(v(ctor+2)==='.'){ctor+=2;kind=v(ctor+1)}
   let cat=kind&&category(kind),key=eq>=0?v(eq-1):''
   if(prior&&prior.variable&&v(i)===prior.variable&&v(i+1)==='.'){
    prior.end=a[j].end
    if(v(i+2)==='localizedName'&&v(i+4).startsWith('"'))prior.label=v(i+4).slice(1,-1)
   }else if(cat&&!(kind===returns&&ctor>=0&&!v(ctor+3).startsWith('\"'))){
    let arg=v(ctor>=0?ctor+3:call+1)
    let id=arg.startsWith('"')?arg.slice(1,-1):key||arg
    prior=part(i,j,cat,kind,id,key)
    if(cat==='科技'&&v(ctor+2)==='('){
      for(let k=ctor+3;k<j;k++)if(v(k)===','){prior.id=v(k+1);break}
    }
    out.push(prior)
   }else prior=null
   i=j+1
  }
 }
 const methods=[]
 for(let l of brace.sort((a,b)=>a-b)){
  if(v(l-1)!==')'||a[l-1].match===undefined)continue
  const pos=a[l-1].match-1,name=v(pos)
  if(!ident.test(name)||['if','for','catch','while','synchronized','switch','new'].includes(name)||['new','.','='].includes(v(pos-1)))continue
  if(methods.some(m=>m.l<l&&m.r>l))continue
  let i=pos
  while(i>0&&![';','{','}'].includes(v(i-1)))i--
  const r=a[l].match
  methods.push({l,r})
  scan(l+1,r,v(pos-1))
  if(name!=='loadContent'||!out.some(p=>p.start>a[l].i&&p.end<=a[r].i))out.push(part(i,r,'方法','method',name))
 }
 for(const l of brace)if(v(l-2)==='class'||v(l-2)==='extends'||v(l-1)==='static')scan(l+1,a[l].match)
 return out.sort((a,b)=>a.start-b.start)
}
