"""Touchscreen input in emulators, not physical gesture recognition."""
import sys,time
from shutil import which
from playwright.sync_api import sync_playwright
engine=sys.argv[1]
with sync_playwright() as api:
 b=getattr(api,engine).launch(**({'executable_path':which('chromium')} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':375,'height':812},has_touch=True,is_mobile=True)
 t.set_default_timeout(9000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto('http://127.0.0.1:4174/')
 def target(id):
  loc=t.locator('#'+id)
  loc.scroll_into_view_if_needed()
  assert loc.evaluate("e=>getComputedStyle(e).touchAction==='manipulation' && (getComputedStyle(e).userSelect||getComputedStyle(e).webkitUserSelect)==='none'")
  r=loc.bounding_box()
  return (r['x']+r['width']/2,r['y']+r['height']/2)
 def burst(point,n):
  for _ in range(n):t.touchscreen.tap(*point)
  assert t.evaluate("visualViewport.scale===1 && !getSelection().toString()")
 def count():return t.evaluate("JSON.parse(localStorage['myqibla-dhikr-counts']).free")
 def open_free():
  t.click('#navCounter');t.click('#sTab');t.click('[data-dhikr=free]')
 open_free()
 xy=target('dhikrTap')
 last=0
 for n in [1,2,10,33,34,67,100,500]:
  burst(xy,n-last)
  assert count()==n,(n,count())
  print(engine,'touch',n,flush=True)
  if n==10:time.sleep(.35)
  last=n
 t.reload();open_free();assert count()==500
 t.focus('#dhikrTap');t.keyboard.press('Enter');t.keyboard.press('Space');assert count()==502
 t.on('dialog',lambda d:d.accept())
 t.tap('#dhikrReset');assert count()==0
 t.click('#rTab')
 burst(target('rTap'),2)
 assert '2 / 4' in t.inner_text('#rProgress'),t.inner_text('#rProgress')
 t.click('#navDaily')
 t.click('.task14[data-id=fatima] button')
 xy=target('dhikrTap')
 for n,delta in [(34,34),(67,33),(100,33)]:
  burst(xy,delta)
  if n<100:assert t.inner_text('#dhikrCount')==str(n)
  print(engine,'linked',n,flush=True)
 assert t.is_visible('#amaal')
 assert t.evaluate("Object.values(JSON.parse(localStorage['mq-amaal14']).days).flat().filter(x=>x.id==='fatima' && x.count===100).length===1")
 for name in ["salawat","four","istighfar"]:
  t.click(f'.task14[data-id="{name}"] button')
  burst(target("dhikrTap"),1)
  assert t.is_visible("#amaal") and t.evaluate("k=>Object.values(JSON.parse(localStorage['mq-amaal14']).days).flat().filter(x=>x.id===k && x.count===1).length===1",name)
 assert not errors,errors
 print('PASS touchscreen, persistence, keyboard, reset, rakaat, linked completion')
