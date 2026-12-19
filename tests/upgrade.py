"""Exercise a service worker upgrade on a throwaway localhost origin."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import sys
base=sys.argv[1] if len(sys.argv)>1 else "d9c46cd"
old_cache="my-qibla-noor-20.1" if base=="b4d2a37" else "my-qibla-noor-20.0" if base=="be82ec9" else "my-qibla-noor-19.2" if base=="14063bf" else "my-qibla-noor-19.1" if base=="48ee647" else "my-qibla-noor-19.0" if base=="bb754e5" else "my-qibla-noor-18.0" if base=="513640f" else "my-qibla-noor-17.2" if base=="ba987ac" else "my-qibla-noor-17.1" if base=="e995af7" else "my-qibla-noor-17.0" if base=="6ef8aec" else "my-qibla-noor-16.2" if base=="7278cb6" else "my-qibla-noor-16.1" if base=="54d48c0" else "my-qibla-noor-15.3" if base=="fa1a399" else "my-qibla-v10-counter" if base=="2a3bbb5" else "my-qibla-noor-15.2" if base=="3cb5aca" else "my-qibla-noor-14.6"
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import check_output
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp, sync_playwright() as p:
    root=Path(tmp)
    for name in check_output(['git','ls-tree','-r','--name-only',base],text=True).splitlines():
        if name.endswith(('.mp3','.py','.md')):
            continue
        path=root/name
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(check_output(['git','show',base+':'+name]))
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*args,**kwargs):
            super().__init__(*args,directory=str(root),**kwargs)
        def log_message(self,*args):
            pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    browser=p.chromium.launch(executable_path=which("chromium"))
    context=browser.new_context()
    t=context.new_page()
    t.goto(url)
    t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    t.evaluate("""async()=>{localStorage['mq-quran-last']='2:255';await caches.open('noor-recordings-v1');await caches.open('unrelated')}""")
    assert t.evaluate('k=>caches.has(k)',old_cache)
    (root/'data').mkdir(exist_ok=True)
    (root/"vendor").mkdir(exist_ok=True)
    for item in [*Path("vendor").glob("*"),*Path('.').glob('*.js'),*Path('.').glob('*.css'),Path('index.html'),Path('manifest.webmanifest'),*Path('data').glob('*')]:
        if item.suffix=='.mp3': continue
        (root/item).write_bytes(item.read_bytes())
    t.evaluate("window.oldController=navigator.serviceWorker.controller;true")
    if base in ("b4d2a37","be82ec9","14063bf","48ee647","bb754e5","7278cb6","6ef8aec","e995af7","ba987ac","513640f"):
        t.click("#settingsButton")
        t.click("#checkBuild")
        t.wait_for_function("document.querySelector('#checkBuild').textContent.includes('تطبيق التحديث')")
    else:
        t.evaluate("navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)")
    t.wait_for_function("navigator.serviceWorker.controller!==window.oldController && navigator.serviceWorker.controller?.state==='activated'")
    assert t.evaluate("async k=>!(await caches.has(k))",old_cache)
    if base in ("b4d2a37","be82ec9","14063bf","48ee647","bb754e5","7278cb6","6ef8aec","e995af7","ba987ac","513640f"):
        with t.expect_navigation(): t.click("#checkBuild")
    else:
        t.close()
        t=context.new_page()
        t.goto(url)
    assert '1503' in t.inner_text('#buildNumber')
    t.click("#navWorship")
    t.wait_for_selector('#cards button')
    assert t.evaluate("async k=>!(await caches.has(k))",old_cache)
    assert t.evaluate("async()=>await caches.has('unrelated')&&await caches.has('noor-recordings-v1')")
    server.shutdown()
    server.server_close()
    t.reload()
    t.click('#navWorship')
    t.click('#resume button')
    assert '2:255' in t.inner_text('#heading')
    print('PASS upgrade from',base,' preserved caches, offline resume')
    browser.close()
    server.shutdown()
