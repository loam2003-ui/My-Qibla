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
 t.evaluate("""rows=>{
 const el=id=>document.getElementById(id);
 for(const [id,title,group,text] of rows){
  const button=[...el("filters").children].find(x=>x.textContent===group);
  button.click();
  const link=[...el("results").children].find(x=>x.textContent===title);
  if(!link)throw Error(id);
  link.click();
  if(!el('reference').querySelector('.provenance') || el("passage").textContent!==text || el('reference').querySelectorAll('a').length<2)throw Error('reference '+id);
  el('searchTab').click();
 }
 }""",json.load(open('data/selections.json')))
 print(engine,'PASS all 47 licensed reader bodies and reference links',flush=True)
 t.evaluate("""()=>{
 const el=id=>document.getElementById(id);
 let count=0;
 for(let i=1;i<=114;i++){
  el('surah').value=i;el('surah').onchange();
  const n=el('ayah').options.length;
  count+=n;
  el('ayah').value=n;el('goVerse').click();
  if(localStorage['mq-quran-last']!==i+':'+n)throw Error('verse '+i)
 }
 if(count!==6236 || el('juz').options.length!==30)throw Error('counts '+count);
 for(const opt of el('juz').options){
  const expected=opt.value;el('juz').value=expected;el('goJuz').click();
  if(localStorage['mq-quran-last']!==expected)throw Error('juz '+expected);
 }
 }""")
 before=t.evaluate("parseInt(document.querySelector('#stream').style.fontSize)")
 t.get_by_role('button',name='أ+',exact=True).click()
 assert t.evaluate("parseInt(document.querySelector('#stream').style.fontSize)")==before+2
 assert not errors,errors
 print(engine,'PASS 114 final verse routes, 6236 options, 30 juz starts')
