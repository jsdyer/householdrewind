"""Exercise all three modes with the application deployed under its public slug."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import tempfile
import shutil
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]

def exercise(page):
    g=page.locator
    page.set_default_timeout(7000)
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    g('#room').wait_for()
    assert '24.5%' in g('#bars').inner_text()
    assert 'v28469596' in g('#roomSource').text_content()
    fits()
    g('#next').click()
    g('#next').click()
    assert '33.4%' in g('#bars').inner_text()
    assert g('#display').text_content()=='1999'
    g('#bars button').first.click()
    assert '4,787' in g('#evidence').inner_text()
    assert page.url.endswith('#year=1999&g=1&a=22&b=24')
    g('.mark').first.click()
    assert '24.5%' in g('#evidence').inner_text()
    g('#quick button').first.click()
    page.reload()
    g('#evidence').wait_for()
    assert '69.1%' in g('#evidence').inner_text() and '73.7%' in g('#evidence').inner_text()
    g('#values summary').click()
    fits()
    with page.expect_download() as download:g('#download').click()
    csv=download.value.path().read_text()
    assert 'Halifax, Nova Scotia' in csv and 'Vancouver, British Columbia' in csv
    assert len(csv.splitlines())==27
    g('#quick button').last.click()
    assert '39.4%' in g('#evidence').inner_text()
    g('#stat').select_option('2')
    g('#a').select_option('4')
    assert '2.45' in g('#evidence').inner_text()
    g('#query').fill('v28469594')
    g('#hits button').click()
    assert g('#a').input_value()=='22'
    g('#g').select_option('29')
    g('.mark').last.click()
    assert 'Unreliable' in g('#evidence').inner_text()
    g('[data-mode="room"]').click()
    g('#place').select_option(label='Canada')
    g('#year').press('End')
    assert g('#display').text_content()=='2023'
    assert '95.6%' in g('#bars').inner_text()
    g('#play').click()
    assert g('#display').text_content()=='1997'
    g('#play').click()
    g('[data-mode="quiz"]').click()
    for i,n in enumerate([1,0,1,1,0,1]):
        g('#answers button').nth(n).click()
        assert 'record' in g('#answers').inner_text()
        fits()
        if i==0:
            g('#investigate').click()
            assert '22.0%' in g('#evidence').inner_text()
            g('[data-mode="quiz"]').click()
        if i==5:assert '6 out of 6' in g('#outcome').inner_text()
        g('#advance').click()
    g('[data-mode="room"]').click()
    g('#year').press('Home')
    page.evaluate('window.scrollTo(0,0)')
    fits()

def main():
    with tempfile.TemporaryDirectory()as tmp:
        shutil.copytree(ROOT/'dist',Path(tmp)/'householdrewind')
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=tmp))
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright()as pw:
                b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
                for width in [320,1280]:
                    page=b.new_page(viewport={'width':width,'height':860})
                    errors=[]
                    page.on('pageerror',lambda e:errors.append(str(e)))
                    page.route('**/assets/*',lambda r:r.fulfill(body=''))
                    page.goto('http://127.0.0.1:'+str(server.server_port)+'/householdrewind/')
                    exercise(page)
                    assert not errors,errors
                    page.screenshot(path=ROOT/'browser-checks'/f'{width}.png')
                    page.close()
                b.close()
        finally:server.shutdown()
    print('Household Rewind passed at 320 and 1280 pixels')

if __name__=='__main__':main()
