from playwright.sync_api import sync_playwright
from shutil import which
import csv
rows=list(csv.DictReader(open('evidence/locations.csv')))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'))
 for r in rows:
  zone=r['zone']
  t=b.new_page(timezone_id=zone)
  t.set_default_timeout(25000)
  t.clock.install(time=r['date']+'T12:00:00Z')
  t.add_init_script("localStorage['myqibla-position']=JSON.stringify({lat:"+r['lat']+",lon:"+r['lon']+"})")
  def route(q):
   if q.request.url.startswith('https://api.aladhan.com/v1/timings/'):
    q.fulfill(json={'code':200,'data':{'meta':{'timezone':zone},'timings':r}})
   else:q.abort()
  t.route('https://api.aladhan.com/**',route)
  t.goto('http://127.0.0.1:4174/')
  t.wait_for_selector('.prayer-row')
  t.wait_for_function('window.amaalClock?.times.Fajr!=null')
  assert t.is_visible('#latitudeNotice')==(abs(float(r['lat']))>=48)
  if t.is_visible('#latitudeNotice'):assert 'المغرب' in t.inner_text('#latitudeNotice')
  assert t.inner_text('[data-key="Fajr"] .prayer-time')==r['Fajr']
  assert t.inner_text('[data-key="Maghrib"] .prayer-time')==t.evaluate("s=>adjustTime(s,maghribAdjustment)",r['Maghrib'])
  if abs(float(r['lat']))>=48:
   t.evaluate('nextPrayer()')
   assert t.inner_text('#countdown')=='--:--:--'
  print(r['city'],r['date'],'PASS fixture display and latitude notice',flush=True)
  t.close()
