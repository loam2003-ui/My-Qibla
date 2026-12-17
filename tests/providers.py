"""Use a disposable localhost origin. Optionally pass webkit as argument."""
from playwright.sync_api import sync_playwright
import sys, shutil
engine=sys.argv[1] if len(sys.argv)>1 else "chromium"
with sync_playwright() as p:
    browser=getattr(p,engine).launch(**({"executable_path":shutil.which("chromium")} if engine=="chromium" else {}))
    t=browser.new_page(viewport={"width":375,"height":812},is_mobile=True,has_touch=True)
    t.set_default_timeout(12000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
    from threading import Thread
    server=ThreadingHTTPServer(("127.0.0.1",0),SimpleHTTPRequestHandler)
    Thread(target=server.serve_forever,daemon=True).start()
    t.goto("http://127.0.0.1:%d/"%server.server_port)
    t.click("#navWorship")
    t.click("#booksTab")
    t.locator(".cover").filter(has_text="٥٤").first.click()
    assert t.locator("#chapters option").count()==54
    t.select_option('#chapters','53')
    assert len(t.text_content('#bookText'))==2027
    t.click('#closeBook')
    t.fill('#universal','علي حجيج')
    assert t.locator('#hits a[href*="shiavoice.com/play-"]').count()==2
    t.fill('#universal','الميزان')
    assert t.locator('#hits a[href*="al-islam.org"]').count()
    t.click('#audioTab')
    t.fill('#trackSearch','مسلم الوائلي')
    assert t.locator('#profiles a[href*="soutalahzan.com"]').count()==1
    assert t.locator('#profiles a[href*="shiavoice.com/play-"]').count()==2
    t.fill('#trackSearch','نزار القطري')
    assert t.locator('#profiles a[href*="shiacast.com/track/"]').count()==7
    t.fill('#trackSearch','')
    t.click("#artists")
    assert t.locator('#profiles details').count()==19
    assert t.locator('#profiles a[href*="/play-"]').count()==46
    assert t.locator('iframe').count()==0
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    t.click("#artists")
    for number in [90,100,101,102,103,104,105,106,109,111]:
        row=t.locator('#tracks>div').nth([1,90,93,95,96,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114].index(number))
        t.evaluate("document.querySelector('#player').pause()")
        row.locator('button').first.tap()
        t.wait_for_function("()=>{let a=document.querySelector('#player');return !a.paused && a.currentTime>0.2 && a.duration>1}",polling=100)
        print(engine,'playing',number,flush=True)
    t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    t.evaluate("document.querySelector('#player').pause()")
    server.shutdown()
    server.server_close()
    t.reload()
    t.click('#navWorship')
    t.click('#booksTab')
    t.locator(".cover").filter(has_text="٥٤").first.click()
    assert t.input_value('#chapters')=='53'
    assert not errors,errors
    print(engine,'PASS provider links, no unsolicited embeds, playback, offline book and progress')
