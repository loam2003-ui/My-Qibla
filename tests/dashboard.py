"""Responsive dashboard and scrolling tests. Optional engine argument: webkit."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys

engine=sys.argv[1] if len(sys.argv)>1 else "chromium"
with sync_playwright() as p:
    browser=getattr(p,engine).launch(**({"executable_path":which('chromium')} if engine=="chromium" else {}))
    page=browser.new_page(viewport={"width":320,"height":640},is_mobile=True,has_touch=True)
    page.set_default_timeout(12000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:4174/')
    click=page.click
    assert [page.inner_text("#"+i+"Tab") for i in ["yesterday","today","tomorrow"]]==["أمس","اليوم","غدًا"]
    click('#navCounter')
    choices=page.locator('#rChoices button')
    assert choices.count()==5
    for i,name in enumerate(["الصبح","الظهر","العصر","المغرب","العشاء"]):
        assert name in choices.nth(i).inner_text()
        choices.nth(i).tap()
        assert name in page.inner_text('#rStatus')
        assert page.evaluate("rp")==i
    click('#navWorship')
    cards=page.locator('#cards button')
    cards.first.wait_for()
    assert cards.count()==12 and not page.is_visible('#results')
    page.evaluate("""()=>{const badge=document.createElement("iframe");badge.id="nl-badge-frame";badge.style="position:fixed;bottom:0;right:0;width:194px;height:64px;border:0;z-index:100";document.body.append(badge)}""")
    for width in [320,375,430]:
        page.set_viewport_size({"width":width,"height":700})
        assert page.locator(".nav").evaluate("n=>n.getBoundingClientRect().bottom<=innerHeight-64")
        assert cards.first.bounding_box()['y']==cards.nth(1).bounding_box()['y']
        assert page.evaluate("document.documentElement.scrollWidth")<=width
        page.evaluate("window.scrollTo(0,document.body.scrollHeight)")
        assert page.locator('#today').bounding_box()['y']+page.locator('#today').bounding_box()['height']<=page.locator('.nav').bounding_box()['y']
    for i in range(1,12):
        cards.nth(i).tap()
        if i in [1,2,3,4]:
            assert page.locator('#results button').count()>0
        elif i==6:
            assert page.locator('#tracks>div').count()==66
            page.locator('#genres button').last.tap()
            assert 'مرخّصة' in page.inner_text('#tracks')
        else:
            assert page.locator('#extras details[open]:visible').count()==1
        click('#readTab')
    print(engine,'PASS five prayer choices, 12 cards, three widths, safe bottom and genres')
    click('#navCalendar')
    page.evaluate("""()=>{for(let i=0;i<15;i++){v9MonthShift=i;v9CalendarRender();if(document.querySelector('[data-occasion="7-27"]'))return}}""")
    click('#v9Events [data-occasion="7-27"]')
    assert 'صيام يوم المبعث' in page.inner_text('#occasion')
    click('#occasion button')
    assert '2 ·' in page.inner_text('#heading')
    click('#navWorship')
    click('#resume button')
    page.wait_for_selector('#stream [aria-current]')
    assert page.locator("#steps").evaluate("n=>n.getBoundingClientRect().bottom<=innerHeight-64")
    page.evaluate("""()=>{const s=document.querySelector('#stream');s.scrollTop+=s.children[7].getBoundingClientRect().top-s.getBoundingClientRect().top}""")
    page.wait_for_function("localStorage['mq-quran-last']==='2:1'")
    page.get_by_role('button',name='علامة',exact=True).tap()
    assert '2:1' in page.evaluate("JSON.parse(localStorage['mq-reader']).marks")
    page.get_by_role('button',name='رجوع',exact=True).tap()
    assert 'البقرة' in page.inner_text('#resume')
    click('#resume button')
    click('#jumpVerse')
    assert page.input_value('#surah')=='2' and page.input_value('#ayah')=='1'
    page.select_option('#juz','78:1')
    click('#goJuz')
    assert '78:1' in page.inner_text('#heading')
    assert page.locator('#stream [aria-current] span').text_content()==page.text_content('#passage')
    assert not errors,errors
    print(engine,'PASS calendar guidance, continuous chapter transition, bookmark and resume')
    browser.close()
