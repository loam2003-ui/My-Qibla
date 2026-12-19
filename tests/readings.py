from playwright.sync_api import sync_playwright
from shutil import which
from pathlib import Path
from hashlib import sha256
import json
file=Path('data/selections.json')
assert sha256(file.read_bytes()).hexdigest() in Path('SOURCES.md').read_text()
rows=json.loads(file.read_text())
assert len(rows)==len(set(x[0] for x in rows))==47
assert all('CC BY-SA 4.0' in x[4] and 'oldid=' in x[4] for x in rows)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'))
    t=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    t.set_default_timeout(30000)
    t.goto('http://127.0.0.1:4174/')
    t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    t.context.set_offline(True)
    t.reload()
    t.click('#navWorship')
    t.wait_for_selector('#readTab')
    assert "مفاتيح الجنان" in t.inner_text("#today")
    t.click('#searchTab')
    t.fill('#search','٢:٢٥٥')
    assert t.locator('#results button').count()==1
    assert 'البقرة' in t.inner_text('#results')
    t.fill('#search','')
    for category in dict.fromkeys(x[2] for x in rows):
        t.click('#collections summary')
        t.get_by_role('button',name=category,exact=True).click()
        matches=[x for x in rows if x[2]==category]
        assert t.locator('#results button').count()==len(matches)
        t.locator('#results button').first.click()
        assert t.text_content('#passage')==matches[0][3]
        links=t.locator('#reference > a').evaluate_all("els=>els.map(e=>e.href)")
        assert len(links)==2 and any("creativecommons.org" in s for s in links)
        assert any("wikisource.org" in s for s in links)
        audit=json.loads(Path('admin/audit14.json').read_text())
        expected=next(r['source'] for r in audit if r['id']==matches[0][0])
        assert t.locator('#reference .provenance a').get_attribute('href')==expected
        t.get_by_role('button',name='رجوع',exact=True).click()
    print('PASS licensed dataset hash, offline collections, Arabic verse lookup and links')
    browser.close()
