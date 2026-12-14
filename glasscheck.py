"""Touch and optical checks for the local PixelStudio UI. Requires Playwright + Chromium."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.path.abspath(os.getenv('CHROME','build/chrome')),args=['--no-sandbox'])
 for w,h,dpr in [(320,640,1),(400,824,2.75),(836,392,1.5)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=dpr)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script("window.Host={appearance:theme=>window.systemTheme=theme}")
  page.goto('file://'+os.path.abspath('assets/index.html'))
  ev=page.evaluate
  c=page.context.new_cdp_session(page)
  page.set_default_timeout(6000)
  page.wait_for_function('!!db')
  def press(selector):
   page.locator(selector).first.tap()
   page.wait_for_timeout(160)
  def rect(selector):
   a=page.locator(selector).first
   a.scroll_into_view_if_needed()
   return a.bounding_box()
  def move(selector,start,end,pressed=None):
   r=rect(selector)
   x=lambda f:r['x']+f*r['width']
   y=r['y']+r['height']/2
   def touch(phase,pos):
    c.send('Input.dispatchTouchEvent',dict(type='touch'+phase,touchPoints=[dict(x=x(pos),y=y)] if phase!='End' else []))
   touch('Start',start)
   for i in range(1,6):touch('Move',start+(end-start)*i/5)
   if pressed:pressed()
   touch('End',end)
   page.wait_for_timeout(700)
  page.wait_for_timeout(450)
  move('#home footer',.16,.86)
  page.wait_for_timeout(700) # wait for the top layer and touch scrolling to settle
  assert ev("box.open&&!!$('depth')"),'settings dock'
  assert ev("box.scrollWidth<=box.clientWidth+1")
  press('[data-choice=grid]')
  press('#animateSwitch')
  assert ev("reduce()&&systemTheme==='grid'")
  r=rect('#sample')
  clip={k:r[k] for k in ('x','y','width','height')}
  def capture(depth):
   ev("d=>{let s=$('depth');s.value=d;changeDepth(s)}",depth)
   page.wait_for_timeout(160)
   return page.screenshot(clip=clip)
  a=capture(0)
  z=capture(95)
  assert a!=z and z==capture(95), 'static lens response'
  def checklens():
   page.wait_for_timeout(100)
   assert ev("document.querySelector('.sampleLens').classList.contains('held')")
   assert ev("new DOMMatrix(getComputedStyle(document.querySelector('.sampleLens')).transform).m41>20")
  move('.sampleLens',.5,.82,checklens)
  assert ev("new DOMMatrix(getComputedStyle(document.querySelector('.sampleLens')).transform).m41==0")
  move('#depth',.93,.34)
  assert 15<int(ev('localStorage.refraction'))<42
  move('#animateSwitch',.19,.82)
  assert not ev("reduce()")
  move('#defaultCode',.22,.8)
  assert ev("localStorage.mode==='java'")
  press('[data-choice=night]')
  assert ev("systemTheme==='night'")
  page.reload()
  page.wait_for_function("!!db && systemTheme==='night'")
  assert ev("refraction<42&&localStorage.mode==='java'&&!reduce()")
  press('#lightKey')
  assert ev("systemTheme==='day'")
  press('.hero button')
  page.wait_for_timeout(480)
  move('#project footer',.1,.31)
  assert ev("inGallery && $('texturesTab').classList.contains('active')")
  move('#project footer',.3,.1)
  assert not ev("inGallery")
  press('#cards .item')
  page.wait_for_timeout(470)
  assert ev("!cn")
  move('#switcher',.8,.22)
  assert ev('isCN()')
  press('#zoomRead')
  move('#zoomKnob',.25,.44)
  assert ev("18<zoomValue()&&zoomValue()<26")
  assert not errors,errors
  print('Passed',w,h,dpr)
  page.close()
 b.close()
