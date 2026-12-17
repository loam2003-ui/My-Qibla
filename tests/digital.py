"""Exercise books, safe file parsing, notes, player navigation and offline storage."""
from playwright.sync_api import sync_playwright
from shutil import which
from io import BytesIO
from zipfile import ZipFile
import sys
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
with sync_playwright() as p:
 b=getattr(p,engine).launch(**({'executable_path':which('chromium')} if engine=='chromium' else {}))
 t=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(12000)
 from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
 from threading import Thread
 server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
 Thread(target=server.serve_forever,daemon=True).start()
 t.goto('http://127.0.0.1:%d/'%server.server_port)
 t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 t.click('#navWorship')
 t.click('#booksTab')
 assert t.locator('.cover').count()==2
 t.locator('.cover').first.click()
 t.select_option('#chapters','2')
 t.fill('#annotation','ملاحظة خاصة')
 t.click('#bookActions button:nth-child(3)')
 t.click('#closeBook')
 t.fill('#universal','الصَّحِيفَة')
 assert t.locator('#hits button').count()>=20
 def send(name,data):
    t.set_input_files('#importBook',dict(name=name,mimeType='application/octet-stream',buffer=data))
    t.wait_for_function("document.querySelector('#shelfStatus').textContent.includes('تم الحفظ')")
 f=BytesIO()
 with ZipFile(f,'w') as z:
    z.writestr('META-INF/container.xml','<container><rootfile full-path="O/book.opf"/></container>')
    z.writestr('O/book.opf','<package><metadata><title>كتاب تجريبي</title></metadata><manifest><item id="ch" href="ch.xhtml"/></manifest><spine><itemref idref="ch"/></spine></package>')
    z.writestr('O/ch.xhtml','<html><body><p>اختبار الاستيراد</p><script>window.bad=true</script></body></html>')
 send('test.epub',f.getvalue())
 t.locator('.cover').first.click()
 assert 'اختبار الاستيراد' in t.inner_text('#bookText') and not t.evaluate('window.bad')
 t.click('#closeBook')
 t.click('#audioTab')
 t.locator("#tracks button").first.tap()
 t.wait_for_function("document.querySelector('#player').currentTime>0.5",polling=150)
 t.evaluate("document.getElementById('player').pause()")
 t.locator("#tracks>div").first.get_by_text("تنزيل",exact=True).click()
 t.locator("#tracks>div").first.get_by_text("حذف",exact=True).wait_for()
 t.locator("#tracks button").first.tap()
 t.wait_for_function("document.querySelector('#player').currentTime>0.5",polling=150)
 t.select_option('#speed','1.25')
 t.click('#loopAudio')
 t.click('#randomAudio')
 t.once('dialog',lambda d:d.accept('اختبار'))
 t.click('#addList')
 t.once('dialog',lambda d:d.accept('1'))
 t.locator('#tracks>div').first.locator('button').last.click()
 t.select_option('#myLists',index=1)
 assert t.locator('#tracks>div').count()==1
 t.click('#booksTab')
 assert t.evaluate('!document.querySelector("#player").paused')
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.evaluate('document.getElementById("player").pause()')
 server.shutdown()
 server.server_close()
 t.reload()
 t.click('#navWorship')
 t.click('#booksTab')
 t.wait_for_function('document.querySelectorAll(".cover").length===3')
 t.locator('#bookGrid button').first.click()
 t.select_option('#chapters','2')
 assert t.input_value('#annotation')=='ملاحظة خاصة'
 assert t.get_attribute('#bookActions button:nth-child(3)','aria-pressed')=='true'
 t.click('#closeBook')
 t.click('#audioTab')
 assert t.locator('#resumeAudio button').count()==1
 assert not errors,errors
 print(engine,'PASS offline EPUB, books, notes, chapter, marks, audio navigation, resume, playlist')
