"""Run local Chromium checks on the feature under its published slug."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check():
    slug = 'householdrewind'
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        (Path(tmp)/slug).symlink_to(ROOT/'dist', target_is_directory=True)
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=tmp)) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            for width in (320, 800, 1360):
                p = browser.new_page(viewport={'width': width, 'height': 900})
                p.set_default_timeout(6000)
                p.route('**/assets/tool-metrics.js', lambda r: r.fulfill(body='', content_type='text/javascript'))
                errors = []
                p.on('pageerror', lambda exc: errors.append(str(exc)))
                p.goto(f'http://127.0.0.1:{server.server_port}/{slug}/')
                p.locator('a[href="./tapes-vs-games/"]').first.click()
                exercise(p)
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
                assert not errors, errors
                if os.getenv('CAPTURE'):
                    p.screenshot(path=os.path.join(os.environ['CAPTURE'], f'{slug}-{width}.png'))
                if width == 320:
                    p.route('**/survey.json', lambda route: route.abort())
                    p.reload()
                    expect(p.locator('#error')).to_contain_text('The survey did not load')
                    expect(p.locator('#games')).to_be_disabled()
                    expect(p.locator('#download')).to_be_visible()
                p.close()
            server.shutdown()
        browser.close()


def exercise(p):
    p.click('#games')
    expect(p.locator('#result')).to_contain_text('You got it!')
    expect(p.locator('#score')).to_contain_text('1 / 1')
    expect(p.locator('#result')).to_contain_text('3% · Computer games 14%')
    expect(p.locator('#evidence')).to_contain_text('row 2647')
    expect(p.locator('#bars button')).to_have_count(6)
    p.reload()
    expect(p.locator('#evidence')).to_contain_text('row 2653')
    p.locator('#bars button').first.click()
    expect(p.locator('#evidence')).to_contain_text('Not at all')
    p.select_option('#geo','Wales')
    expect(p.locator('#result')).to_contain_text('unavailable')
    p.select_option('#age','15 years')
    p.select_option('#year','1990')
    expect(p.locator('#result')).to_contain_text('156%')
    p.select_option('#geo','Canada')
    p.select_option('#year','1998')
    p.click('#unveil')
    expect(p.locator('#caption')).to_contain_text('Canada')


if __name__ == '__main__':
    check()
