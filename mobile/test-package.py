"""Check signed archives and run the packaged UI without external connections."""
from pathlib import Path
from zipfile import ZipFile
from tempfile import TemporaryDirectory
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from playwright.sync_api import sync_playwright
import sys,json
dist=Path(sys.argv[1])
with TemporaryDirectory() as tmp:
    root=Path(tmp)
    with ZipFile(next(dist.glob('*.apk'))) as apk, ZipFile(next(dist.glob('*.aab'))) as aab:
        assert apk.testzip() is None and aab.testzip() is None
        assert b'NoorDevice' in apk.read('classes.dex')
        assert b"PrayerWidget" in apk.read("classes.dex")
        assert b"1410" in apk.read("assets/public/index.html") and "assets/public/schedule.js" in apk.namelist()
        for file in Path('www').rglob('*'):
            if not file.is_file(): continue
            name=file.relative_to('www')
            key='assets/public/'+str(name)
            data=apk.read(key)
            assert data==file.read_bytes()==aab.read('base/'+key),name
            target=root/name
            target.parent.mkdir(exist_ok=True,parents=True)
            target.write_bytes(data)
        assert (root/'data/quran.txt').read_bytes()==Path('../data/quran.txt').read_bytes()
        assert len(json.loads((root/'data/selections.json').read_text()))==47
        assert len(list((root/'data').glob('*.mp3')))==20
        print('PASS APK and AAB contents, native bridge, Quran, 47 readings and 20 recordings')
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*args,**kw): super().__init__(*args,directory=tmp,**kw)
        def log_message(self,*args): pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=which('chromium'))
        t=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
        t.set_default_timeout(9500)
        errors=[]
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.route('**/*',lambda route:route.continue_() if route.request.url.startswith('http://127.0.0.1:') else route.abort())
        t.goto(f'http://127.0.0.1:{server.server_port}/')
        assert t.evaluate('document.documentElement.dir')=='rtl'
        t.click('#navWorship')
        t.click('#cards button')
        t.select_option('#surah','2')
        t.select_option('#ayah','255')
        t.click('#goVerse')
        for label in ['علامة','♥ المفضلة']:
            t.get_by_role('button',name=label,exact=True).tap()
        t.reload()
        t.click('#navWorship')
        t.click('#resume button')
        assert '2:255' in t.inner_text('#heading')
        assert t.evaluate("JSON.parse(localStorage['mq-lib-fav']).includes('2:255') && JSON.parse(localStorage['mq-reader']).marks.includes('2:255')")
        t.get_by_role('button',name='رجوع',exact=True).tap()
        t.click('#audioTab')
        t.locator('#tracks button').first.click()
        t.wait_for_function('document.querySelector("#player").currentTime>0')
        t.get_by_role('button',name='تنزيل',exact=True).first.click()
        t.get_by_role('button',name='حذف',exact=True).first.wait_for()
        t.click('#toolsTab')
        t.locator('#extras summary').nth(4).click()
        t.locator('#owed button').nth(1).click()
        assert t.evaluate("JSON.parse(localStorage['mq-debts'])['الفجر']===1")
        assert not errors,errors
        b.close()
        print('PASS packaged RTL dashboard, position 2:255, favorites, marks, Qada, audio playback and storage')
    server.shutdown()
