const paths={
 travel:'M12 2V22M2 12H22M9 5L12 2L15 5M9 19L12 22L15 19M5 9L2 12L5 15M19 9L22 12L19 15',
 plus:'M12 5V19M5 12H19',search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M16 16L21 21',help:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M9 9Q9 6 12 6.7Q16 7 14.5 10Q14 11 12 12V13M12 16.5h.1',
 import:'M3 10V18Q3 20 5 20H19Q21 20 21 18V10M12 3V15M7 10L12 15L17 10',backup:'M4 8H20V21H4ZM3 3H21V8H3ZM10 12H14',arrow:'M4 12H20M14 6L20 12L14 18',back:'M15 5L8 12L15 19',box:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22M8 5L16 9',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',tune:'M4 6H8M14 6H20M4 17H13M19 17H20M8 6A3 3 0 1 0 14 6A3 3 0 1 0 8 6M13 17A3 3 0 1 0 19 17A3 3 0 1 0 13 17',more:'M5 12h.2M12 12h.2M19 12h.2',play:'M6 4L20 12L6 20Z',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',file:'M5 2H14L19 7V22H5ZM14 2V8H19M9 12H15M9 16H14',close:'M6 6L18 18M18 6L6 18',undo:'M9 5L3 11L9 17M3 11H14Q21 11 21 19',redo:'M15 5L21 11L15 17M21 11H10Q3 11 3 19',next:'M9 6L15 12L9 18',code:'M7 6L2 12L7 18M17 6L22 12L17 18M14 3L10 21',rename:'M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10',delete:'M4 6H20M6 6L7 21H17L18 6M10 3H14M10 10V17M14 10V17'
}
Object.assign(paths,{image:"M3 4H21V20H3ZM3 16L9 10L15 16L18 13L21 16M14 9a1.6 1.6 0 1 0 .01 0",motion:"M3 12H7L10 4L14 20L17 12H21",layers:"M3 7L12 2L21 7L12 12ZM3 12L12 17L21 12M3 17L12 22L21 17",pen:"M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10",erase:"M4 16L14 4L21 10L12 20H8ZM9 11L16 17M10 20H22",fill:"M3 13L12 4L20 12L11 21ZM5 2L13 10M4 13H18M21 16Q18 20 21 21Q24 20 21 16",sample:"M5 15L15 5L19 9L9 19L4 20ZM12 4L20 12M16 6Q20 0 22 4L19 8",hand:"M5 12V7A2 2 0 0 1 9 7V12V4A2 2 0 0 1 13 4V12V6A2 2 0 0 1 17 6V13V9A2 2 0 0 1 21 9V15Q20 22 14 22H11Q7 22 3 15Q1 11 5 12Z"})
Object.assign(paths,{
 cube:'M2.8 6.7 12 1.5l9.2 5.2v10.6L12 22.5l-9.2-5.2zM2.8 6.7 12 12l9.2-5.3M12 12v10.5M7.3 4.2l9.3 5.1v4.4',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
 check:'m5.5 12.2 4 4L19 6.8',
 sparkle:'M12 2q1.5 8.5 10 10-8.5 1.5-10 10-1.5-8.5-10-10Q10.5 10.5 12 2Z',
 focus:'M9 3H6a3 3 0 0 0-3 3v3m12-6h3a3 3 0 0 1 3 3v3M3 15v3a3 3 0 0 0 3 3h3m6 0h3a3 3 0 0 0 3-3v-3M8 12h8m-4-4v8',
 home:'M2 11 12 2l10 9M5 9v11h5v-6h4v6h5V9',
 import:'M3 9V6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9ZM12 9v7m-3-3 3 3 3-3',
 more:'M5 12h.1M12 12h.1M19 12h.1'
})
function icon(id){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
// Layered, lit isometric terrain. All geometry is generated locally.
function island(){
 const c=document.getElementById('art').getContext('2d')
 c.scale(2,2);c.translate(126,116)
 let seed=7201,R=()=>((seed=seed*16807%2147483647)/2147483647)
 const project=(x,y,z)=>[(x-y)*9,(x+y)*4.6-z*8]
 function poly(points,fill,stroke,w=.4){
  c.beginPath();points.forEach(p=>c.lineTo(...p));c.closePath();c.fillStyle=fill;c.fill()
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 function cube(x,y,z,w,d,h,p){
  const a=project(x,y,z+h),b=project(x+w,y,z+h),e=project(x,y+d,z+h),f=project(x+w,y+d,z+h),u=project(x,y+d,z),v=project(x+w,y+d,z),q=project(x+w,y,z)
  poly([u,v,f,e],p[1],p[1]);poly([v,q,b,f],p[2],p[2]);poly([a,b,f,e],p[0],p[0])
 }
 const light=['#fffdea','#e2e8de','#96b7cc'],blue=['#7894b9','#41577c','#23395a'],dark=['#3d5982','#223659','#132543'],edge=['#c1daef','#91a7c8','#47668b'],ore=['#c0ffff','#35efd9','#259dcc'],gold=['#ffefae','#ffbe64','#e98146'],lawn=['#a0faca','#54ccac','#30868f'],rock=[dark,blue,['#4b7694','#33496c','#1d3055'],['#405880','#253857','#182549']]
 function pine(x,y,z,h){
  cube(x,y,z,.3,.3,h*.4,dark)
  for(let j=0;j<4;j++){let w=(1-j*.19)*h*.38;cube(x+.15-w/2,y+.15-w/2,z+h*(.25+j*.19),w,w,h*.19,j===3?lawn:j===2?['#57d8b5','#269497','#18617c']:['#31ae97','#167885','#144666'])}
 }
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
  let d=Math.hypot(i,j)
  if(d>5.7+R()*.9)continue
  let h=2+Math.floor((6-d)*.68+R()*2)
  for(let k=-h;k<0;k++){cube(i,j,k,1,1,1,rock[Math.floor(R()*4)]);if(k< -1&&R()>.84)cube(i+.2,j+.72,k+.18,.48,.34,.42,ore)}
  cube(i,j,0,1,1,.33,d<4?edge:R()>.4?lawn:['#65ddc2','#33948e','#26707f'])
  if(i===3&&j===5||i===4&&j===4||i===5&&j===2){
   for(let k=0;k<3;k++){let h=R()*5+3;cube(i+k/3,j,-h,.31,1.03,h+.45,k===1?ore:['#bcf4ff','#66ddef','#2c95bc'])}
  }
  if(d>4.25&&d<5.85&&R()>.58&&!(i>=2&&j>=2))pine(i+.28,j+.36,.34,1.7+R()*2.6)
 }
 for(let [x,y,z,w] of [[-7,2,3,.74],[7,-3,3,.65],[8,1,1,.94],[1,9,1,.7],[6,4,-1,.4],[-2,7,-3,.63],[-6,-2,6,.34],[5,-5,6,.4]]){
  cube(x,y,z,w,w,w*1.4,dark);cube(x,y,z+w*1.4,w,w,.24,ore)
 }
 function tower(x,y,w,h){
  let z=.34
  cube(x-.2,y-.2,z,w+.4,w+.4,.5,dark);z+=.5
  cube(x,y,z,w,w,h,blue)
  for(let i=0;i<2;i++){
   cube(x+i*(w-.26),y+w,z,.26,.12,h,edge);cube(x+w,y+i*(w-.26),z,.15,.26,h,light)
  }
  for(let f=1;f<h-.35;f+=.8){
   cube(x+.29,y+w,z+f,w-.58,.07,.23,f>h-1.4?gold:ore)
   cube(x+w,y+.3,z+f,.09,w-.6,.23,edge)
  }
  cube(x-.1,y-.1,z+h,w+.2,w+.2,.28,dark);cube(x,y,z+h+.28,w,w,.35,light)
  cube(x+.27,y+.27,z+h+.63,w-.54,w-.54,.18,blue)
  if(h>4){cube(x+.4,y+.4,z+h+.8,.14,.14,2,dark);cube(x+.38,y+.38,z+h+2.7,.22,.22,.28,gold)}
 }
 tower(-3.7,-1.4,1.85,4.5);tower(-1.9,-3.4,1.6,6.8);tower(.2,-3.3,1.5,4);tower(2.1,-2.1,1.7,3.3)
 cube(-2,-1.7,.34,4.15,4.1,.85,dark);cube(-2,-1.7,1.19,4.15,4.1,.2,ore);cube(-2,-1.7,1.4,4.15,4.1,.4,light)
 cube(-1.6,-1.35,1.8,3.35,3.35,.6,blue);cube(-1.35,-1.1,2.4,2.85,2.85,.28,dark)
 for(let i=0;i<4;i++){let x=i%2*3.38-2,y=(i>>1)*3.32-1.7;cube(x,y,1.5,.78,.78,1.12,light);cube(x,y,2.62,.78,.78,.18,gold)}
 const glow=c.createRadialGradient(0,-35,0,0,-35,51);glow.addColorStop(0,'#71fffeca');glow.addColorStop(1,'#64ecff00');c.fillStyle=glow;c.fillRect(-60,-100,130,140)
 let points=[[-19,-48],[-6,-39],[10,-39],[20,-49],[3,-58]],top=[-1,-80],base=[0,-26]
 for(let i=0;i<5;i++){let edge=[points[i],points[(i+1)%5]];poly([...edge,top],['#f1ffff','#9dffef','#4ddedc','#6ccdea','#c4ffff'][i],'#eeffff88');poly([...edge,base],['#37ffe0','#3bbfce','#2591bf','#48ddec','#b8fded'][i],'#c7ffff66')}
 for(let i=0;i<4;i++){cube(.25+i*.54,2.55,.38,.43,1.1,.36,i%2?dark:edge)}
 pine(3,1,.37,3.1);pine(-1.65,3,.4,2.7)
}
island()
