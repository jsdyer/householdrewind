"""Exercise published assets beneath a project subdirectory without analytics."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        shutil.copytree(ROOT / "dist", Path(temp) / "firstonline")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temp))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
                for width in [1280, 390, 320, 860]:
                    p = b.new_page(viewport={"width": width, "height": 960})
                    p.set_default_timeout(15000)
                    p.route("**/assets/tool-metrics.js", lambda route: route.fulfill(body=""))
                    errors = []
                    p.on("pageerror", lambda e: errors.append(str(e)))
                    base = f"http://127.0.0.1:{server.server_port}/firstonline/"
                    p.goto(base)
                    p.locator("#desktop").wait_for()
                    assert p.locator("#tiles button").count()==13
                    assert p.locator("#device-pair option").count()==10
                    assert "Nunavut" in p.inner_text("#device-prompt")
                    p.locator("#hardware button").first.press("Enter")
                    assert "Correct!" in p.inner_text("#device-feedback")
                    assert "29.9" in p.inner_text("#device-feedback")
                    p.locator("#hardware button").last.press("Enter")
                    assert "1 / 1" in p.inner_text("#device-score")
                    p.click("#advance-map")
                    assert p.locator("#tiles [data-mark=A]").count()==1
                    p.click("#reveal-map")
                    assert "all three territories" in p.inner_text("#tile-key")
                    assert p.locator("#tiles [data-mark=B]").count()==10
                    p.locator('#tiles button[aria-label^="Nunavut"]').click()
                    assert p.url.endswith("#map=NU&pair=fax-mobile&mode=all")
                    p.reload()
                    p.locator("#tiles [data-mark=A]").first.wait_for()
                    assert "Map revealed" in p.inner_text("#device-score")
                    p.click("#match-data")
                    assert p.inner_text("#valueA")=="46.4%" and p.inner_text("#valueB")=="54.5%"
                    p.click("#open-map")
                    p.click("#new-map")
                    for i in range(10):
                        p.select_option("#device-pair",index=i)
                        assert p.locator('#tiles [data-mark=""]').count()==13
                        p.locator("#hardware button").last.click()
                        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    p.click("#open-tables")
                    assert p.locator("#desktop").is_hidden()
                    p.goto(base + "#activity=music&left=NS&right=BC")
                    p.locator("#tool").wait_for()
                    assert p.inner_text("#valueA") == "44.4%"
                    assert p.inner_text("#valueB") == "39.9%"
                    assert "4.5 percentage points" in p.inner_text("#difference")
                    assert p.locator("#pixelsA span").count() == 100
                    assert p.locator("#rank button").count() == 14
                    p.screenshot(path=screenshots / f"{width}.png")
                    if width == 1280:
                        p.screenshot(path=screenshots / "desktop.png", full_page=True)
                    p.select_option("#activity", "email")
                    assert p.inner_text("#valueB") == "91.1%"
                    p.click("#swap")
                    assert p.inner_text("#valueA") == "91.1%"
                    p.select_option("#right", "BC")
                    assert p.input_value("#left") == "NS"
                    p.select_option("#view", "age")
                    p.select_option("#activity", "music")
                    assert "60.5" in p.inner_text("#difference")
                    p.reload()
                    p.locator("#tool").wait_for()
                    assert p.inner_text("#valueB") == "13.0%"
                    p.select_option("#sort", "low")
                    p.select_option("#side", "right")
                    p.locator("#rank button").nth(1).click()
                    assert p.input_value("#right") == "46"
                    p.locator("#pairs button").filter(has_text="Banking").click()
                    assert p.input_value("#activity") == "banking"
                    p.select_option("#region", "NU")
                    assert "unavailable" in p.inner_text("#history")
                    p.select_option("#access", "computer")
                    assert "39.8%" in p.inner_text("#history")
                    p.goto(base + "#view=pc&activity=code&left=PE&right=SK")
                    p.wait_for_function("document.querySelector('#valueA').textContent==='8.0%*'")
                    assert p.inner_text("#valueB") == "7.4%*"
                    assert p.is_visible("#warn")
                    with p.expect_download() as dl:
                        p.click("#csv")
                    assert "Table".lower() in dl.value.suggested_filename
                    assert len(dl.value.path().read_text().splitlines()) == 113
                    for i in range(p.locator("#view option").count()):
                        p.select_option("#view", index=i)
                        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    for button in p.locator("#presets button").all():
                        button.click()
                        assert button.get_attribute("aria-pressed") == "true"
                    p.goto(base + "#view=connection&activity=buy&left=LH&right=HL&year=2003")
                    p.wait_for_function("document.querySelector('#valueA').textContent==='37.6%'")
                    assert p.inner_text("#valueB") == "32.6%"
                    assert p.locator("#source").get_attribute("href").endswith("/t030-eng.htm")
                    assert p.locator("#mix tr").count() == 5
                    assert p.locator("#trendYears button").count() == 3
                    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    p.screenshot(path=screenshots / f"connections-{width}.png")
                    p.locator("#connectionTrend").screenshot(path=screenshots / f"trend-{width}.png")
                    p.click("#yearButtons button[value='2001']")
                    assert p.inner_text("#valueA") == "31.8%"
                    assert "year=2001" in p.url
                    p.select_option("#activity", "leisure")
                    assert "2.4 percentage points higher for dial-up" in p.inner_text("#difference")
                    p.locator("#trendYears button").last.click()
                    assert "1.4 percentage points higher for broadband" in p.inner_text("#difference")
                    assert p.inner_text("#heroYear") == "2003"
                    p.reload()
                    p.locator("#tool").wait_for()
                    assert p.input_value("#activity") == "leisure"
                    assert p.locator("#source").get_attribute("href").endswith("/t033-eng.htm")
                    with p.expect_download() as dl:
                        p.click("#csv")
                    assert len(dl.value.path().read_text().splitlines()) == 88
                    p.locator("#matches button").first.click()
                    assert p.input_value("#activity") == "leisure"
                    assert p.inner_text("#valueB") == "90.9%"
                    assert p.input_value("#right") == "HH"
                    assert p.locator("#matches button").first.get_attribute("aria-pressed") == "true"
                    p.select_option("#view", "pc")
                    assert not p.is_visible("#connectionTrend") and "year=" not in p.url
                    for i in range(5):
                        p.locator("#answers button").first.click()
                        assert p.locator("#answers .winner").count() == 1
                        assert "percentage points" in p.inner_text("#feedback")
                        if i == 4:
                            assert "Final score" in p.inner_text("#score")
                        p.click("#next")
                    assert "Question 1" in p.inner_text("#score")
                    assert not errors, errors
                    print(f"{width}px OK", flush=True)
                    p.close()
                b.close()
        finally:
            server.shutdown()
            server.server_close()


if __name__ == '__main__':
    main()
