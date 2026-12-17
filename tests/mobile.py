"""Run against localhost port 4174 with Python Playwright and Chromium."""
from playwright.sync_api import sync_playwright
import shutil
import json
from pathlib import Path

index = json.loads(Path('data/index.json').read_text())
rows = [s.split('|') for s in Path('data/quran.txt').read_text().splitlines() if s[:1].isdigit()]
ids = [s+':'+n for s,n,_ in rows]
assert ids == [f'{i}:{a}' for i,(_,count) in enumerate(index['suras'],1) for a in range(1,count+1)]
assert len(rows)==6236 and len(index['suras'])==114
positions=[ids.index(i) for i in index['juz']]
assert len(set(positions))==30 and positions==sorted(positions)
print('PASS Quran structure')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'))
    t=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
    t.set_default_timeout(30000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('requestfailed',lambda r:print('failed request',r.url.split('?')[0]))
    t.on('console',lambda m:print(m.text[:140],m.location["url"].split("?")[0]) if m.type=='error' else None)
    t.route('https://api.aladhan.com/**',lambda r:r.fulfill(json={'code':200,'data':{'timings':{'Fajr':'05:21','Maghrib':'18:20'}}}))
    t.add_init_script("""if(!localStorage.seed){localStorage.seed='1'; localStorage['mq-lib-fav']='["four"]';localStorage['myqibla-position']='{"lat":51.5,"lon":-0.1}'}""")
    t.goto('http://127.0.0.1:4174/')
    click=t.click
    def tap(name):
        t.get_by_role('button',name=name,exact=True).first.click()
    t.wait_for_selector('.prayer-row')
    assert '05:21' in t.inner_text('#times')
    assert t.evaluate('document.documentElement.dir')=='rtl'
    click('#navQibla')
    assert 118<t.evaluate('qibla(51.5,-0.1)')<120
    click('#navCalendar')
    before=t.inner_text('#v9Month')
    click('#v9NextMonth')
    assert t.inner_text('#v9Month')!=before
    click('#navCounter')
    click('#rTap')
    assert t.evaluate('rs')==1
    click('#rUndo')
    click('#sTab')
    click('#dhikrTap')
    assert t.evaluate('dhikrCounts.fatima')==1
    print('PASS mocked times, bearing, calendar, counters')
    click('#navWorship')
    click('#searchTab')
    tap('المفضلة')
    assert 'التسبيحات' in t.inner_text('#results')
    tap('الكل')
    t.fill('#search','إلْحَمْدُ لله')
    assert 'الفاتحة' in t.inner_text('#results')
    t.fill('#search','')
    click('#readTab')
    click('#cards button')
    t.select_option('#juz','78:1')
    click('#goJuz')
    assert 'النبإ' in t.inner_text('#heading') or 'النبأ' in t.inner_text('#heading')
    tap('التالية')
    assert t.text_content('#passage')==rows[ids.index('78:2')][2]
    for label in ['علامة','♥ المفضلة','أ+','ليلي','أتممت القراءة']:
        tap(label)
    assert t.evaluate('document.documentElement.scrollWidth')<=375
    print('PASS reader, search and exact Arabic display')
    tap('رجوع')
    click('#toolsTab')
    t.locator('#extras summary').nth(3).click()
    t.select_option('#kind','group')
    t.locator('#parts input').first.fill('أ')
    t.locator('#parts button').first.click()
    assert '1 / 30' in t.inner_text('#progress')
    t.locator('#extras summary').nth(4).click()
    t.locator('#owed input').first.fill('4')
    t.locator('#owed button').first.click()
    assert t.locator('#owed input').first.input_value()=='3'
    t.locator('#extras summary').nth(5).click()
    t.locator('textarea').first.fill('<b>test</b>')
    click('#preview')
    assert '<b>test</b>' in t.inner_text('#paper')
    t.evaluate("window.print=()=>{}")
    click('#print')
    t.emulate_media(media='print')
    assert t.is_visible('#paper') and not t.is_visible('#draft')
    assert len(t.pdf())>1000
    t.evaluate("window.dispatchEvent(new Event('afterprint'))")
    t.emulate_media(media='screen')
    print('PASS trackers, safe preview and print')
    click('#audioTab')
    tap('تنزيل')
    t.get_by_role('button',name='حذف',exact=True).first.wait_for()
    t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    t.context.set_offline(True)
    t.reload()
    click('#navWorship')
    assert 'متابعة' in t.inner_text('#resume')
    click('#searchTab')
    tap('السجل')
    assert '78:2' in t.inner_text('#results')
    tap('العلامات')
    click('#results button')
    assert '78:2' in t.inner_text('#heading')
    assert t.evaluate('document.querySelector("#reader").classList.contains("dark")')
    assert t.evaluate('dhikrCounts.fatima')==1
    tap('رجوع')
    click('#audioTab')
    t.locator('#tracks button').first.click()
    t.wait_for_function('document.querySelector("#player").currentTime>0')
    t.once('dialog',lambda d:d.accept())
    tap('حذف')
    t.wait_for_function('document.querySelector("#usage").textContent.includes("0.00 م.ب")')
    assert not errors,errors
    print('PASS offline reload, retained marks, Tasbih, audio playback and deletion')
    b.close()
