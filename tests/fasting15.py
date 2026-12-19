"""A Thursday on day 23 of a locally entered lunar month."""
import sys
from playwright.sync_api import sync_playwright
from shutil import which
engine=sys.argv[1]
with sync_playwright() as p:
 b=getattr(p,engine).launch(**({'executable_path':which('chromium')} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':320,'height':680},is_mobile=True,timezone_id='UTC')
 t.set_default_timeout(8000)
 t.clock.install(time='2026-12-17T12:00:00Z')
 t.goto('http://127.0.0.1:4174/')
 t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
 for length in (30,29):
  t.evaluate("""length=>{
    const s=JSON.parse(localStorage['mq-amaal14']);
    s.starts=[{start:'2026-11-25',length,month:7,year:1448}];
    s.clock={date:'2026-12-17',zone:'UTC',times:{Fajr:300,Maghrib:1080}};
    localStorage['mq-amaal14']=JSON.stringify(s);
  }""",length)
  t.reload()
  t.click('#navDaily')
  card=t.locator('[data-id^=auto-fast-guide-]')
  assert ('آخر خميس' in card.inner_text())==(length==29),card.inner_text()
  assert card.count()==1
 if engine=='chromium':t.context.set_offline(True)
 card.locator('button').first.click()
 assert t.is_visible('#monthGuide') and t.input_value('#monthGuide')=='7'
 for label in ['١٠٣٥','١٠٦٧','بمنى','يوم الشك','الضيف','للزوجة']:
  assert label in t.inner_text('#extras'),(label,t.inner_text('#extras')[:220])
 assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
 print(engine,'PASS entered month lengths, single guide, eligibility and 320px layout')
