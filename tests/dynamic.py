"""Local fixture with adjusted prayer minutes and an entered Ramadan start."""
import sys
from playwright.sync_api import sync_playwright
from shutil import which
engine=sys.argv[1]
with sync_playwright() as p:
 b=getattr(p,engine).launch(**({'executable_path':which('chromium')} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':375,'height':812},is_mobile=True,timezone_id='UTC')
 t.set_default_timeout(8000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.clock.install(time='2026-12-17T17:59:00Z')
 t.goto('http://127.0.0.1:4174/')
 t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
 t.evaluate("""()=>{
 const s=JSON.parse(localStorage['mq-amaal14']);
 s.starts=[{start:'2026-11-26',length:30,month:9,year:1448}];
 s.clock={date:'2026-12-17',zone:Intl.DateTimeFormat().resolvedOptions().timeZone,times:{Fajr:300,Maghrib:1080}};
 localStorage['mq-amaal14']=JSON.stringify(s);
 }""")
 if engine=="chromium": t.context.set_offline(True)
 t.reload()
 t.click('#a14home')
 def cards():return t.inner_text('#a14list')
 assert 'أعمال يوم الخميس' in cards() and 'ليلة الجمعة' not in cards(),cards()
 t.clock.fast_forward(65000)
 assert 'ليلة الجمعة' in cards() and 'ليلة القدر' in cards() and 'أعمال يوم الخميس' not in cards(),cards()
 assert t.locator('[data-id^=auto-kumayl]').count()==1
 assert 'أعمال شهر رمضان' in cards()
 for n in [29,30,44,56]:
  t.click(f'[data-id^=auto-surah-{n}-] button')
  assert str(n)+':1' in t.inner_text('#heading')
  t.click('#return14 button')
 t.click('[data-id^=auto-kumayl] button')
 t.wait_for_selector('#bookText')
 t.click('#return14 button')
 t.reload();t.click('#a14home')
 assert '✓ دعاء كميل' in cards()
 t.clock.fast_forward(6*3600000)
 t.evaluate("""()=>{
 window.amaalClock={date:'2026-12-18',zone:Intl.DateTimeFormat().resolvedOptions().timeZone,times:{Fajr:300,Maghrib:1080}};
 window.dispatchEvent(new Event('amaal-times'))
 }""")
 assert 'دعاء كميل' not in cards() and 'أعمال يوم الجمعة' not in cards(),cards()
 before=t.evaluate("JSON.stringify(JSON.parse(localStorage['mq-amaal14']).days['2026-12-17'])")
 t.clock.fast_forward(5*3600000)
 assert 'أعمال يوم الجمعة' in cards() and 'أعمال شهر رمضان' not in cards(),cards()
 t.fill('#a14day','2026-12-17')
 assert '✓ دعاء كميل' in cards()
 assert before==t.evaluate("JSON.stringify(JSON.parse(localStorage['mq-amaal14']).days['2026-12-17'])")
 assert not errors,errors
 print(engine,"offline",engine=="chromium",'PASS adjusted night, overlap, four Quran routes, midnight, Fajr, history')
