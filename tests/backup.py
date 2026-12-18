"""Encrypted backup round trip, invalid password, tampering and cancellation."""
from playwright.sync_api import sync_playwright
from shutil import which
import json

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'))
    t=browser.new_page(viewport={"width": 375, "height": 812}, is_mobile=True)
    t.set_default_timeout(30000)
    t.goto('http://127.0.0.1:4174/')
    t.click('#navWorship')
    t.click('#toolsTab')
    t.locator('summary',has_text='النسخ الاحتياطي').click()
    t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    t.context.set_offline(True)
    seed={'mq-amaal14':json.dumps(dict(home=True,plans=[],days={'2026-12-15':[dict(id='fatima',title='تسبيح',type='fatima',goal=100,week=-1,count=63)]},events=[dict(title='خاص',date='2026-12-18')],starts=[]),ensure_ascii=False,separators=(',',':')), 'mq-shelf':json.dumps(dict(recent=['sahifa:0'],marks=['sahifa:0'],notes={'sahifa:0':'تجربة'},size=24,theme='auto')),
          'mq-listen':json.dumps(dict(history=['1'],follow=[],lists=[{'name':'test','ids':['1']}],positions={'1':7},speed=1)), 'myqibla-personal-v12':json.dumps(dict(alerts={'Fajr':'silent'},order=['info','times','hero'],dailyTime='06:00',occasion=True,message='خاص')), 'myqibla-maghrib-adjustment':'60','mq-reader':json.dumps(dict(history=['2:255'],marks=['2:255'],days={'2026-01-01':['2:255']},goal=4,size=32,dark=True)),
          'mq-quran-last':'2:255','mq-lib-last':'four','mq-lib-fav':'["four"]',
          'mq-debts':json.dumps({'الآيات':17}), 'myqibla-vibration':'off',
          'myqibla-dhikr-counts':'{"free":14}', 'myqibla-hijri-offset':'1',
          'mq-parts-group':'{"3":{"name":"guest","done":true}}',
          'mq-time':json.dumps('17:30')}
    daily=json.loads(seed['mq-amaal14'])
    daily.update(disabled=['fast-guide'],dates={'2026-12-15':'تاريخ محفوظ'})
    daily['days']['2026-12-15'].append(dict(id='auto-visit-67-2026-12-15',type='visit-67',title='زيارة',goal=1,count=1,week=-1,auto=True,refs=[dict(reason='أعمال يوم الثلاثاء',ref='visit')]))
    seed['mq-amaal14']=json.dumps(daily)
    t.evaluate('seed=>Object.assign(localStorage,seed)',seed)
    t.evaluate("localStorage.unrelated='keep';localStorage['myqibla-position']='{}'")
    password='a test password'
    t.fill('#secret',password)
    with t.expect_download() as download:
        t.click('#exportData')
    blob=download.value.path().read_bytes()
    assert b'guest' not in blob
    t.evaluate('keys=>keys.forEach(k=>localStorage.removeItem(k))',list(seed)+['myqibla-position'])
    def restore(content,secret):
        t.set_input_files('#backupFile',dict(name='test.noor',mimeType='application/octet-stream',buffer=content))
        t.fill('#secret',secret)
        t.click('#restoreData')
        t.wait_for_function("!document.getElementById('restoreData').disabled")
    for data,secret in [(blob,password+'x'),(blob[:-1]+bytes([blob[-1]^1]),password)]:
        restore(data,secret)
        assert 'تعذّر' in t.inner_text('#backupStatus')
        assert t.evaluate("localStorage.getItem('mq-reader')") is None
    t.once('dialog',lambda d:d.dismiss())
    restore(blob,password)
    assert 'أُلغيت' in t.inner_text('#backupStatus')
    t.once('dialog',lambda d:d.accept())
    t.fill('#secret',password)
    with t.expect_navigation():
        t.click('#restoreData')
    t.click('#navWorship')
    t.wait_for_selector('#readTab')
    actual=t.evaluate('Object.assign({},localStorage)')
    records=json.loads(actual['mq-amaal14'])
    assert records['disabled']==daily['disabled'] and records['dates']['2026-12-15']=='تاريخ محفوظ'
    assert records['days']['2026-12-15']==daily['days']['2026-12-15']
    assert records['days']['2026-12-15'][0]['count']==63 and records['events'][0]['title']=='خاص'
    assert all(actual.get(k)==v for k,v in seed.items() if k!='mq-amaal14')
    assert actual['unrelated']=='keep' and 'myqibla-position' not in actual
    t.get_by_role("button",name="متابعة القرآن").click()
    assert '2:255' in t.inner_text('#heading')
    print('PASS offline encrypted round trip, tamper/password rejection, cancel and exclusions')
    browser.close()
