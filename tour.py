from playwright.sync_api import sync_playwright
import subprocess,json,os,base64,sys,math
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.path.abspath(os.getenv('CHROME','build/chrome')),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':400,'height':824},device_scale_factor=1.5,has_touch=True)
 t.on('pageerror',lambda e:print('ERROR',e))
 t.add_init_script('window.Host={pickPNG:()=>{},build:s=>window.src=s,save:(n,d)=>window.saved=[n,d]}')
 t.goto('file://'+os.path.abspath('assets/index.html'))
 ev=t.evaluate
 t.wait_for_function("!!db")
 ev("demo();home()")
 t.wait_for_timeout(150)
 ev('s=>receive(s)',base64.b64encode(open(sys.argv[1],'rb').read()).decode())
 ev("home();$('toast').hidden=true")
 t.wait_for_timeout(200)
 ev("""window.freeze=()=>{document.getAnimations().forEach(a=>{if(!a.__seen){a.pause();a.currentTime=0;a.__seen=1}})}
 window.advance=ms=>{freeze(); for(let a of document.getAnimations())a.currentTime+=ms}; freeze();advance(600)""")
 export=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-pix_fmt','yuv420p','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-movflags','+faststart','PixelStudio-0.3.1-tour.mp4'],stdin=subprocess.PIPE)
 def frames(n,fn=None):
  for i in range(n):
   if fn:fn((i+1)/n)
   ev("advance(1000/30)")
   export.stdin.write(t.screenshot(type='jpeg',quality=95))
 def tap(sel):
  ev("""s=>{const b=document.querySelector(s);const r=b.getBoundingClientRect();b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.x+.42*r.width,clientY:r.y+r.height*.45}));freeze()}""",sel)
  frames(3)
  ev("s=>{document.querySelector(s).click();freeze()}",sel)
 def shot(n):
  t.screenshot(path='build/show'+n+'.png')
  print(n,flush=True)

 def drag(sel,begin,positions):
  b=t.locator(sel).first.bounding_box()
  def go(frac):
   t.mouse.move(b['x']+frac*b['width'],b['y']+.5*b['height'])
  go(begin)
  t.mouse.down()
  for to,count in positions:
   frames(count,lambda x:go(begin+(to-begin)*(1-math.cos(x*math.pi))/2))
   begin=to
  t.mouse.up()
  ev("freeze()")
 frames(30);shot('Home')
 tap('#home footer button[data-i=tune]');frames(23);shot('Settings')
 drag('.sampleLens',.5,[(.10,15),(.94,25)])
 frames(16)
 drag('#depth',.66,[(.94,10),(.68,10)])
 frames(5)
 tap('[data-choice=grid]');frames(17);shot('Grid')
 tap('[data-choice=night]');frames(20);shot('NightPrefs')
 tap('#close');frames(24);shot('Night')
 tap('#lightKey');frames(15)
 tap('#list .item');frames(20);shot('Project')
 drag('#project footer',.1,[(.31,14)])
 frames(21);shot('Gallery')
 tap('#libraryTab');frames(14)
 tap('#cards .item:nth-child(4)');frames(24);shot('Code')
 drag('#switcher',.24,[(.8,11)])
 frames(19);tap('#cnMode');frames(13)
 frames(15,lambda x:ev('z=>setZoom(z)',15+3*(1-math.cos(x*math.pi))))
 frames(21);shot('Zoom')
 export.stdin.close()
 print('encoded',export.wait())
