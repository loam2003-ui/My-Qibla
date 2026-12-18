"""Run on a local server, port 4174. All test data is synthetic."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch(**({'executable_path':which('chromium')} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,timezone_id='Asia/Baghdad')
 t.set_default_timeout(13000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.clock.install(time='2026-12-18T20:45:00Z')
 t.goto('http://127.0.0.1:4174/')
 t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
 click=t.click
 def start(k):click('.task14[data-id="'+k+'"] button')
 def count(k):return t.evaluate("k=>JSON.parse(localStorage['mq-amaal14']).days['2026-12-18'].find(x=>x.id===k).count",k)
 def taps(n):t.evaluate("n=>{for(let i=0;i<n;i++)document.querySelector('#dhikrTap').click()}",n)
 click('#a14home')
 assert t.locator('#yearList details').count()==12
 assert t.locator('#yearList button').count()==88
 assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
 start('dua')
 assert 'الجمعة' in t.inner_text('#heading') and len(t.text_content('#passage'))==1373
 assert count('dua')==0
 click('#return14 button')
 assert count('dua')==1
 start('fatima')
 taps(34)
 assert t.inner_text('#dhikrPhrase')=='الحمد لله'
 click('#dhikrUndo');assert count('fatima')==33
 t.reload();click('#a14home');start('fatima')
 assert count('fatima')==33
 taps(34)
 assert t.inner_text('#dhikrPhrase')=='سبحان الله'
 taps(33)
 assert t.is_visible('#amaal') and count('fatima')==100
 t.locator('[data-id="fatima"]').get_by_text('تراجع').click()
 assert count('fatima')==99
 start('fatima');taps(1)
 for k in ['istighfar','four','salawat']:
  start(k);taps(1);assert count(k)==1
 for k,verse in [('fatiha','1:1'),('kursi','2:255'),('resume','2:255'),('ikhlas','112:1')]:
  start(k);assert verse in t.inner_text('#heading'),t.inner_text('#heading')
  assert count(k)==0
  for i in range(3 if k=='ikhlas' else 1):click('#return14 button')
 assert count('ikhlas')==3
 print(engine,'PASS counters and transitions, undo, saved progress, reader links, explicit confirmation')
 for k,selector in [('moon','#bookText'),('ramadan','#bookText'),('arafa','#bookText'),('adha','#bookText'),('farewell','#bookText'),('tawassul','#passage'),('jamia','#passage'),('qada','#owed'),('ashura','#passage'),('kumayl','#bookText'),('listen','#player')]:
  click('#add14 summary');t.select_option('#type14',k);click('#plan14 button')
  start(k);t.wait_for_selector(selector)
  assert count(k)==0
  click('#return14 button')
  assert count(k)==1
 click('#navCalendar')
 t.fill('#lookup14','الزهراء')
 assert t.locator('#yearList button').count()>=2
 t.locator('#yearList button').first.click()
 assert 'أخرى' in t.inner_text('#occasion')
 click('#navCalendar')
 click('#almanac details summary')
 t.select_option('#month14','9');click('#local14 button')
 assert 'رمضان' in t.inner_text('#localToday')
 assert t.evaluate("v9Hijri(new Date()).day")==1
 click('#navWorship');click('#daily14')
 t.clock.fast_forward(17*60000)
 assert t.input_value('#a14day')=='2026-12-19'
 assert count('fatima')==100
 assert t.inner_text('#ring14')=='0%'
 assert not errors,errors
 print(engine,'PASS calendar, alternate dates, month override, Qada, excerpt, book, audio, midnight')
