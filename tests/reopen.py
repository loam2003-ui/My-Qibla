"""Use a persistent test profile and a fresh Chromium process for each launch."""
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as profile, sync_playwright() as p:
    def launch(offline):
        context = p.chromium.launch_persistent_context(
            profile, executable_path=which("chromium"), offline=offline,
            viewport={"width": 320, "height": 692}, is_mobile=True, has_touch=True)
        page = context.pages[0]
        page.set_default_timeout(30000)
        page.goto("http://127.0.0.1:4174/")
        page.click("#navWorship")
        page.wait_for_selector("#readTab")
        return context, page

    context, page = launch(False)
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    page.click("#cards button")
    page.select_option("#surah","2")
    page.select_option("#ayah","254")
    page.click("#goVerse")
    page.get_by_role("button",name="التالية",exact=True).click()
    verse = page.text_content("#passage")
    assert "2:255" in page.text_content("#heading")
    page.get_by_role("button",name="رجوع",exact=True).click()
    page.click("#readTab")
    page.locator("#cards button").nth(1).click()
    page.locator("#results button").first.click()
    context.close()
    for offline in [True,False]:
        context,page=launch(offline)
        page.get_by_role("button",name="متابعة القرآن").click()
        assert "2:255" in page.text_content("#heading")
        assert page.text_content("#passage")==verse
        assert page.input_value("#ayah")=="255"
        assert page.evaluate("document.documentElement.scrollWidth")<=320
        context.close()
        print("PASS exact 2:255 after process restart, offline =",offline)
