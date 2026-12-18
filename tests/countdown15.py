"""Actual rendered countdown with synthetic times spanning US DST changes."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'))
 for date,expected in [('2026-03-07','06:10'),('2026-10-31','08:10'),('2026-06-12','07:10')]:
  t=b.new_page(timezone_id='America/Toronto')
  t.clock.install(time=date+'T22:00:00'+('-05:00' if date.endswith('03-07') else '-04:00'))
  stamp='-'.join(reversed(date.split('-')))
  def route(r):
   times=dict(Fajr='05:00' if stamp in r.request.url else '05:10',Sunset='18:00',Maghrib='18:20',Isha='19:30')
   r.fulfill(json={'code':200,'data':{'meta':{'timezone':'America/Toronto'},'timings':times}})
  t.route('https://api.aladhan.com/**',route)
  t.add_init_script("""localStorage['myqibla-position']='{"lat":45.5,"lon":-73.6}'""")
  t.goto('http://127.0.0.1:4174/')
  t.wait_for_function("window.amaalClock?.next",timeout=9000)
  t.evaluate('nextPrayer()')
  got=t.inner_text('#countdown')
  print(date,got,expected,flush=True)
  h,m,s=map(int,got.split(':'))
  assert abs(h*3600+m*60+s-(int(expected[:2])*3600+600))<30
  t.close()
