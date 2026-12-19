from playwright.sync_api import sync_playwright
from shutil import which
import sys
engine=sys.argv[1]
with sync_playwright() as p:
 b=getattr(p,engine).launch(**({'executable_path':which('chromium'),'args':['--ignore-certificate-errors']} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':320,'height':640},is_mobile=True,ignore_https_errors=True,timezone_id="UTC")
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(8000)
 t.clock.install(time='2026-12-17T21:10:00Z')
 t.goto(sys.argv[2] if len(sys.argv)>2 else 'http://127.0.0.1:4174/')
 t.wait_for_selector('#a14home')
 for width in [320,375,430]:
  t.set_viewport_size(dict(width=width,height=740))
  assert t.locator('.nav button').count()==6
  bad=t.evaluate("""()=>[...document.querySelectorAll('.nav button')].filter(b=>b.scrollWidth>b.clientWidth+1 || b.offsetHeight>80).map(b=>[b.innerText,b.scrollWidth,b.clientWidth,b.offsetHeight])""")
  assert not bad,bad
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if t.locator('#nl-badge-frame').count():
   assert t.locator('.nav').evaluate('n=>n.getBoundingClientRect().bottom<=innerHeight-92')
 t.click('#navDaily')
 assert t.is_visible('#dailyView #amaal') and not t.is_visible('#worshipView')
 t.evaluate("""()=>{window.amaalClock={date:'2026-12-17',zone:Intl.DateTimeFormat().resolvedOptions().timeZone,times:{Fajr:300,Dhuhr:720,Asr:860,Maghrib:1080,Isha:1160}};window.dispatchEvent(new Event('amaal-times'))}""")
 for i in range(5):
  t.click('[data-id^=auto-post-'+str(i)+'-] button')
  t.wait_for_selector('#passage')
  assert 'مقطع' in t.inner_text('#heading')
  if len(sys.argv)<3:
   t.click("#reference details:not(.provenance) summary")
   assert t.inner_text("#passage") in t.inner_text("#reference details:not(.provenance) div")
  t.click('#return14 button')
  assert t.is_visible('#dailyView')
 t.click('#navPrayers')
 assert 'مكتمل 5' in t.inner_text('#a14home'),t.inner_text('#a14home')
 t.click('#navCounter');t.click('#directQada');t.wait_for_selector('#owed')
 assert not errors,errors
 print(engine,'PASS 6 tabs, 320/375/430, prayer links, synced home, Qada, badge present:',t.locator('#nl-badge-frame').count())
