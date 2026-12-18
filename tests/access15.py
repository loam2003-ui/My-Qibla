"""Install axe-core@4.10.3 outside the web root. Pass its axe.min.js as first argument."""
from playwright.sync_api import sync_playwright
from shutil import which
from pathlib import Path
import json,sys
out=Path('evidence')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which("chromium"))
 t=b.new_page(viewport={'width':375,'height':812},is_mobile=True,locale='ar',color_scheme=sys.argv[2] if len(sys.argv)>2 else 'light',timezone_id='Asia/Beirut')
 t.route('https://**',lambda r:r.abort())
 t.goto('http://127.0.0.1:4174/')
 t.wait_for_selector('#a14home')
 def perf():
  return t.evaluate("""()=>({loadMs:Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd),usedHeap:performance.memory.usedJSHeapSize,rtl:document.dir})""")
 metrics={'cold':perf()}
 t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 t.context.set_offline(True)
 t.reload()
 t.wait_for_selector('#a14home')
 metrics['offline']=perf()
 t.add_script_tag(path=sys.argv[1])
 for key in ['navPrayers','navDaily','navCalendar','navWorship','navCounter','navQibla','settingsButton']:
  t.click('#'+key)
  t.wait_for_timeout(250)
  if len(sys.argv)==2 and key in ['navDaily','navWorship','navPrayers']:t.screenshot(path=out/(key+'.png'))
  a=t.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,3).map(n=>n.target.join(' '))])""")
  metrics[key]={'axe':a,'controls':t.evaluate("""()=>{const buttons=[...document.querySelectorAll('button,a,input,select,textarea')].filter(x=>x.getClientRects().length);return [buttons.length,buttons.filter(x=>x.offsetWidth<44||x.offsetHeight<44).length]}""")}
  t.add_style_tag(content='html{font-size:200%}')
  t.set_viewport_size(dict(width=320,height=650))
  metrics[key]['overflow320']=t.evaluate('document.documentElement.scrollWidth>innerWidth')
  t.set_viewport_size(dict(width=375,height=812))
  t.evaluate("document.querySelectorAll('style')[document.querySelectorAll('style').length-1].remove()")
 (out/('accessibility-dark.json' if len(sys.argv)>2 else 'accessibility.json')).write_text(json.dumps(metrics,ensure_ascii=False,indent=2)+'\n')
 print(metrics['cold'],metrics['offline'])
