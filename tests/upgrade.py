"""Exercise a service worker upgrade on a throwaway localhost origin."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import check_output
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp, sync_playwright() as p:
    root=Path(tmp)
    for name in check_output(['git','ls-tree','-r','--name-only','d9c46cd'],text=True).splitlines():
        if name.endswith(('.mp3','.py','.md')):
            continue
        path=root/name
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(check_output(['git','show','d9c46cd:'+name]))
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
    for item in [*Path('.').glob('*.js'),*Path('.').glob('*.css'),Path('index.html'),*Path('data').glob('*.json')]:
        (root/item).write_bytes(item.read_bytes())
    t.evaluate("navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)")
    t.wait_for_function("async()=>!!(await navigator.serviceWorker.ready).waiting")
    t.close()
    t=context.new_page()
    t.goto(url)
    t.click("#navWorship")
    t.wait_for_selector('#cards button')
    t.wait_for_function("async()=>!(await caches.keys()).includes('my-qibla-noor-14.6')")
    assert t.evaluate("async()=>await caches.has('unrelated')&&await caches.has('noor-recordings-v1')")
    context.set_offline(True)
    t.reload()
    t.click('#navWorship')
    t.click('#resume button')
    assert '2:255' in t.inner_text('#heading')
    print('PASS upgrade from d9c46cd, preserved caches, offline resume')
    browser.close()
    server.shutdown()
