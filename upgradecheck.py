"""Exercise the UI from each APK at the same offline origin as Studio.java."""
from playwright.sync_api import sync_playwright
from zipfile import ZipFile
import os,sys
from urllib.parse import urlsplit
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.path.abspath(os.getenv("CHROME","build/chrome")),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':390,'height':820},has_touch=True,device_scale_factor=1.75)
 t.set_default_timeout(6500)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.add_init_script("window.Host={appearance:s=>window.curTheme=s}")
 def local(route):
  u=urlsplit(route.request.url)
  path='assets'+u.path
  if u.netloc!='pixel.local' or path not in apk.namelist():
   route.fulfill(status=404,body='')
   return
  mime={'js':'application/javascript','css':'text/css','html':'text/html'}[path.split('.')[-1]]
  route.fulfill(body=apk.read(path),content_type=mime+'; charset=UTF-8')
 t.route('**/*',local)
 ev=t.evaluate
 for i,name in enumerate(sys.argv[1:3]):
  with ZipFile(name) as apk:
   t.goto('https://pixel.local/index.html')
   t.wait_for_function('!!db')
   if i==0:
    ev('demo();setZoom(19);home()')
    t.wait_for_function("projects.length===1")
    pr=ev('JSON.stringify(projects[0])')
   else:
    t.wait_for_function("projects.length===1")
    assert ev('JSON.stringify(projects[0])')==pr
    assert ev("zoomValue()===19&&curTheme==='day'")
    t.wait_for_function('!!document.querySelector(".hero[data-lens]")')
    assert 'url(' in ev("getComputedStyle(document.querySelector('.hero'),'::before').backdropFilter")
    ev("settings()")
    t.wait_for_timeout(650)
    ev("document.querySelector('[data-choice=grid]').click();box.close()")
    assert ev("curTheme==='grid'")
    ev("openP(projects[0]);$('cards').firstChild.click()")
    assert ev("isCN()&&!!cm.getValue()")
    assert not errors,errors
    print("APK asset verification, 0.3 project data, editor and preferences passed.")
 b.close()
