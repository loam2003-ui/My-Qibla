import json
from shutil import which
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'))
 t=b.new_page(timezone_id='Europe/London')
 t.add_init_script("localStorage['myqibla-position']=JSON.stringify({lat:51.5,lon:0})")
 t.route('https://**',lambda r:r.abort())
 t.goto('http://127.0.0.1:4174/')
 d=t.evaluate('new Date().toLocaleDateString("sv-SE")')
 inp=t.locator('#personalSettings input[accept=".json"]')
 for zone,expected in [('Europe/London','fixture'),('UTC','تعذّر')]:
  doc=dict(source='fixture',lat=51.5,lon=0,zone=zone,days={d:dict.fromkeys('Fajr Sunrise Dhuhr Asr Sunset Maghrib Isha'.split(),'08:15')})
  inp.set_input_files(dict(name='local.json',mimeType='application/json',buffer=json.dumps(doc).encode()))
  t.wait_for_function("text=>[...document.querySelectorAll('output')].some(x=>x.textContent.includes(text))",arg=expected,timeout=5000)
 print('PASS local reference display and wrong zone refusal')
