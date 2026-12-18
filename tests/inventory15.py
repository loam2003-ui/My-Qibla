"""Read-only visible interaction inventory, no private data or submission."""
import csv
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as p,open('evidence/route-inventory.csv','w',encoding='utf-8-sig',newline='') as out:
 w=csv.writer(out);w.writerow(['Route','Tag','ID','Accessible cue or text sample','Disabled','Observation'])
 b=p.chromium.launch(executable_path=which('chromium'))
 t=b.new_page(viewport={'width':375,'height':812})
 t.route('https://**',lambda r:r.abort())
 t.goto('http://127.0.0.1:4174/')
 t.wait_for_selector('#a14home')
 def snapshot(route):
  for row in t.evaluate("""()=>[...document.querySelectorAll('button,summary,a,input,select,textarea,[role=button]')].filter(e=>e.getClientRects().length&&!e.closest('.nav')).map(e=>[e.tagName,e.id,(e.getAttribute('aria-label')||e.innerText||e.placeholder||e.title||'').slice(0,75).trim(),!!e.disabled])"""):
   w.writerow([route,*row,'Rendered only. See tests for executed paths.'])
 for route in ['navPrayers','navQibla','navDaily','navCounter','sTab','navCalendar','settingsButton','navWorship','searchTab','booksTab','audioTab','toolsTab']:
  t.click('#'+route,timeout=6000);snapshot(route)
