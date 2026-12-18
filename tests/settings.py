"""Mobile personalization and synthetic prayer notification checks."""
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=which('chromium'))
    t=b.new_page(viewport={'width': 375,'height':812},is_mobile=True,color_scheme='dark',timezone_id='UTC')
    t.set_default_timeout(8000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.clock.install(time='2026-05-01T05:00:00Z')
    t.route('https://api.aladhan.com/**',lambda r:r.fulfill(json={'code':200,'data':{'timings':{'Fajr':'05:01','Sunset':'18:30','Maghrib':'18:50','Isha':'20:30'}}}))
    t.add_init_script("localStorage['myqibla-position']='{\"lat\":32,\"lon\":45}'")
    t.goto('http://127.0.0.1:4174/')
    t.wait_for_function("document.querySelector('#nightEstimate').textContent.includes('منتصف')")
    assert t.get_attribute('html','data-noor-dark')=='true'
    assert t.evaluate("""[null, ["05:01"], "24:00", "05:60", "05:010", "5:01 (EET)", "23:59", "00:00"].map(clockValue)""") == [None]*5 + [301, 1439, 0]
    t.click('#settingsButton')
    t.select_option('#noorTheme','light')
    t.click('#homeOrder button:not(:disabled)')
    t.select_option('#alertFajr','silent')
    t.click('details:has(#noorPrayerPrefs) summary')
    t.locator('#noorPrayerPrefs input[type=checkbox]').nth(1).uncheck()
    t.locator('#noorPrayerPrefs input[type=number]').nth(5).fill('60')
    t.keyboard.press('Tab')
    t.wait_for_function("document.querySelector('#times').textContent.includes('19:50')")
    assert '05:01' not in t.inner_text('#times') and 'الفجر' in t.inner_text('#nextTitle')
    t.wait_for_function("JSON.parse(localStorage['mq-amaal14']).clock.next?.times.Maghrib===1190")
    assert t.evaluate("JSON.parse(localStorage['mq-amaal14']).clock.times.Fajr")==301
    t.clock.fast_forward(75000)
    assert 'الفجر' in t.inner_text('.noor-banner')
    t.set_input_files('#noorAudio',dict(name='a.mp3',mimeType='audio/mpeg',buffer=b'fixture'))
    t.wait_for_function("document.querySelector('#noorAudioPlayer').src.startsWith('blob:')")
    t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    t.context.set_offline(True)
    t.reload()
    t.wait_for_function("document.querySelector('#noorAudioPlayer').src.startsWith('blob:')")
    assert t.get_attribute('html','data-noor-dark')=='false'
    assert t.input_value('#alertFajr')=='silent'
    assert t.locator('#prayerView > .tabs:first-child').count()==1
    assert not errors,errors
    print('PASS automatic theme, reorder, hidden prayer countdown and alert, midnight, offset, offline personal audio persistence')
