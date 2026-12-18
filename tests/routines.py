"""Device calendar, scheduling, imported user state, offline recovery and zone change."""
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which("chromium"))
 t=b.new_page(viewport={"width":320,"height":640},is_mobile=True)
 t.set_default_timeout(13000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 cdp=t.context.new_cdp_session(t)
 cdp.send("Emulation.setTimezoneOverride",{"timezoneId":"UTC"})
 t.clock.install(time='2026-12-18T22:00:00Z')
 t.goto('http://127.0.0.1:4174/')
 t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
 t.click('#a14home')
 t.click('#add14 summary')
 t.fill('#title14','العمل الشخصي')
 t.fill('#goal14','2')
 t.select_option('#week14','5')
 t.fill('#time14','22:01')
 t.click('#plan14 button')
 t.clock.fast_forward(60000)
 assert 'العمل الشخصي' in t.inner_text('.noor-banner')
 t.click('.noor-banner')
 t.locator('#a14list').get_by_text('العمل الشخصي',exact=True).click()
 t.click('[data-id="fatima"] button')
 t.evaluate("()=>{for(let i=0;i<10;i++)document.getElementById('dhikrTap').click()}")
 t.context.set_offline(True)
 t.reload()
 t.click('#a14home')
 t.click('[data-id="fatima"] button')
 assert t.inner_text('#dhikrCount')=='10'
 t.once('dialog',lambda d:d.accept())
 t.click('#dhikrReset')
 assert t.inner_text('#dhikrCount')=='0'
 t.click('#return14 button')
 t.click('#navCalendar')
 assert t.evaluate("()=>{const d=new Date(),a=v9Hijri(d);hijriOffset=1;return v9Hijri(d).day!==a.day}")
 t.click('#navWorship');t.click('#daily14')
 cdp.send('Emulation.setTimezoneOverride',{'timezoneId':'Asia/Baghdad'})
 t.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
 assert t.input_value('#a14day')=='2026-12-19'
 assert 'العمل الشخصي' not in t.inner_text('#a14list')
 t.fill('#a14day','2026-12-18')
 assert 'العمل الشخصي' in t.inner_text('#a14list')
 assert not errors,errors
 print('PASS weekday schedule, reminder, offline counter, reset, adjustment, timezone, personal history')
