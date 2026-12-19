"""Offline DOM handler traversal. Does not certify physical touch or focus order."""
import json,sys
from playwright.sync_api import sync_playwright
from shutil import which
engine=sys.argv[1]
with sync_playwright() as p:
 b=getattr(p,engine).launch(**({'executable_path':which('chromium')} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':375,'height':812},is_mobile=True)
 t.set_default_timeout(10000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto('http://127.0.0.1:4174/')
 t.wait_for_selector('#navDaily')
 t.wait_for_selector('#a14home')
 t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 t.context.set_offline(True)
 t.click('#navWorship');t.click('#searchTab')
 from pathlib import Path
 chapters={}
 for index,line in enumerate(Path('data/quran.txt').read_text().splitlines()[:6236]):
  s,n,body=line.split('|')
  chapters.setdefault(s,[]).append([index,n,body])
 for s,rows in chapters.items():
  t.evaluate("""([s,rows])=>{
   const el=id=>document.getElementById(id);
   el('surah').value=s; el('surah').onchange();
   for (const [index,n,body] of rows) {
    el('ayah').value=n;el('goVerse').click();
    if(localStorage['mq-quran-last']!==s+':'+n ||
      document.querySelector('#stream [data-index="'+index+'"] span')?.textContent!==body)
        throw Error(s+':'+n)
   }
  }""",[s,rows])
  if int(s)%20==0:print('through',s,flush=True)
 assert len(chapters)==114 and sum(map(len,chapters.values()))==6236 and not errors
 print(engine,'PASS all 6236 offline verse routes, verse text and saved keys')
