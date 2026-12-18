"""Synthetic records only. Exports no user data."""
from playwright.sync_api import sync_playwright
from shutil import which
from pathlib import Path
import sys
engine=sys.argv[1]
with sync_playwright() as p:
 b=getattr(p,engine).launch(**({'executable_path':which('chromium')} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':360,'height':800},is_mobile=True)
 t.set_default_timeout(9000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('https://**',lambda r:r.abort())
 t.goto('http://127.0.0.1:4174/')
 t.wait_for_selector('#a14home')
 t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
 t.context.set_offline(True)
 t.click('#navWorship');t.click('#toolsTab')
 def expand(n):
  item=t.locator('#extras details').nth(n)
  if not item.evaluate("d=>d.open"):item.locator('summary').first.click()
 expand(3)
 assert t.locator('#parts>div').count()==30
 t.locator('#parts button').first.click()
 assert '1 / 30' in t.inner_text('#progress')
 t.select_option('#kind','group')
 t.locator('#parts input').first.fill('fixture')
 t.locator('#parts button').first.click()
 assert t.evaluate("JSON.parse(localStorage['mq-parts-group'])[1].name==='fixture'")
 expand(5)
 t.locator('#draft textarea').first.fill('private-fixture-15')
 t.click('#preview');assert 'private-fixture-15' in t.inner_text('#paper')
 assert t.evaluate("!JSON.stringify(localStorage).includes('private-fixture-15')")
 if engine=='chromium':
  t.evaluate('document.body.classList.add("printWill")')
  assert t.pdf()[:4]==b'%PDF'
  t.evaluate('document.body.classList.remove("printWill")')
 t.click('#navCounter');t.click('#directQada')
 for i in range(t.locator('#owed input').count()):
  n=t.locator('#owed input').nth(i)
  n.fill('2');n.press('Tab')
  assert n.input_value()=='2'
 assert t.locator('#owed input').count()>=7
 t.click('#navQibla')
 t.evaluate("""()=>{Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition:(ok,err)=>err({code:1})}})}""")
 t.click('#locate')
 assert t.evaluate("!localStorage['myqibla-position']")
 t.evaluate("""()=>{navigator.geolocation.getCurrentPosition=ok=>ok({coords:{latitude:33.8938,longitude:35.5018}})}""")
 t.click('#locate')
 assert t.evaluate("JSON.parse(localStorage['myqibla-position']).lat===33.8938")
 assert not errors,errors
 print(engine,'PASS Khatma 30 parts, group alias, will preview, PDF',engine=='chromium','Qada fields, simulated GPS denial and grant')
