"""Verify First Online links and household vs individual access under the deployed path."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory
import os
from playwright.sync_api import sync_playwright, expect
expect.set_options(timeout=15000)

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(p, base):
    home = base + '/householdrewind/'
    p.goto(home + '#milestone=2003&g=4&a=24&above=50')
    expect(p.locator('#accessTitle')).to_contain_text('Nova Scotia · 2003')
    expect(p.locator('#homeBase')).to_contain_text('52.4% of households')
    expect(p.locator('#personBase')).to_contain_text('55.4% of people aged 16+')
    expect(p.locator('#homeSource')).to_contain_text('15594')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.click('#compareAccess')
    expect(p.locator('#region')).to_have_value('NS')
    expect(p.locator('#householdLinks .current')).to_contain_text('2003 · 52.4%')
    expect(p.locator('body')).to_have_attribute('data-tool-id','firstonline')
    expect(p.locator('link[rel=canonical]')).to_have_attribute(
        'href','https://coolcode.ca/householdrewind/firstonline/')
    expect(p.locator('a[href*="tree/main/merged/firstonline"]')).to_have_count(1)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.select_option('#access','computer')
    p.click('#householdLinks a:first-child')
    expect(p.locator('#mYear')).to_have_text('2000')
    expect(p.locator('#mItem')).to_have_value('23')
    expect(p.locator('#personBase')).to_contain_text('53.7% of people aged 15+')
    p.click('#compareAccess')
    expect(p.locator('#access')).to_have_value('computer')
    expect(p.locator('#region')).to_have_value('NS')
    p.select_option('#region','NU')
    expect(p.locator('#householdLinks a')).to_have_count(1)
    p.click('#open-map')
    expect(p.locator('#tile-home')).to_contain_text('Nunavut · 2003 · 28.9%')
    p.click('#tile-home')
    expect(p.locator('#mArea')).to_have_value('14')
    expect(p.locator('#mValue')).to_have_text('28.9%')
    p.select_option('#mArea','17')
    expect(p.locator('#accessStory')).to_be_hidden()
    p.click('#deviceGame')
    expect(p.locator('#desktop')).to_be_visible()
    p.goto(home+'firstonline/#map=BC&pair=fax-mobile&mode=all')
    expect(p.locator('#tile-home')).to_contain_text('British Columbia · 2003 · 63.2%')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    Path(tmp,'householdrewind').symlink_to(ROOT / 'dist', target_is_directory=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=tmp)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        try:
            for width in (360,1240):
                page = b.new_page(viewport={'width':width,'height':880})
                page.set_default_timeout(14000)
                page.route('**/assets/*',lambda r:r.fulfill(body='',content_type='text/javascript'))
                errors = []
                page.on('pageerror',lambda e:errors.append(str(e)))
                exercise(page, f'http://127.0.0.1:{server.server_port}')
                assert not errors,errors
                print('Cross-survey comparisons passed at',width)
                page.close()
        finally:
            b.close()
            server.shutdown()
