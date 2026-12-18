"""Opt-in public embed smoke test. Run against localhost:4174."""
from playwright.sync_api import sync_playwright
import shutil,sys
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch(**({'executable_path':shutil.which('chromium')} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':390,'height':820},is_mobile=True,has_touch=True)
 t.set_default_timeout(12000)
 t.on('requestfailed',lambda r:print('request failed',r.url.split('?')[0][:80],r.failure))
 t.on('response',lambda r:print(r.status,r.url[:55]) if 'shiavoice.com/' in r.url else None)
 t.goto(sys.argv[2] if len(sys.argv)>2 else 'http://127.0.0.1:4174/')
 t.click('#navWorship')
 t.click('#audioTab')
 t.fill('#trackSearch',sys.argv[3] if len(sys.argv)>3 else 'علي حجيج')
 row=t.locator('#tracks>div').filter(has_text=sys.argv[4] if len(sys.argv)>4 else 'متى اللقاء').first
 assert 'تنزيل' not in row.inner_text()
 row.locator('button').first.tap()
 assert not t.locator('#providerPlayer iframe').count()
 t.locator('#providerPlayer button').first.tap()
 host=t.locator('#providerPlayer iframe')
 frame=host.element_handle().content_frame()
 frame.wait_for_selector('audio',state='attached')
 frame.wait_for_load_state('load')
 play=frame.locator('button[data-plyr=play]').first
 if play.count():play.tap()
 else:frame.locator('audio').tap(position={'x':20,'y':20})
 frame.wait_for_function("document.querySelector('audio').currentTime>0.3",polling=250)
 print(engine,'PASS official player advanced')
 t.locator('#providerPlayer button').last.click()
 assert not host.count()
