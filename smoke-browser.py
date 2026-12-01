"""Real Chromium smoke test for owned static build, not a full campaign playthrough."""
import argparse
import functools
import http.server
import json
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--chromium', default=None)
parser.add_argument('--web', action='store_true', help='Serve dist-web under a project subpath')
parser.add_argument('--switch-engines', action='store_true', help='Verify both modes, shared saves and offline navigation')
parser.add_argument('--three', action='store_true', help='Test dist-three with actual Three.js')
parser.add_argument('--materials-slice', action='store_true', help='Require decoded PBR maps 0,1,2,3')
parser.add_argument('--full-pbr', action='store_true', help='Require all 32 PBR material sets')
parser.add_argument('--captures', default='browser-captures')
args = parser.parse_args()
root = Path(__file__).resolve().parent
dist = root / ('dist-web' if args.web else 'dist-three' if args.three else 'dist')
assert not args.switch_engines or (args.web and not args.three)
assert (dist / 'index.html').is_file(), 'Build the requested profile first'
expected = 'three' if args.three else 'webgl'
pbr_ids = list(map(str, range(32 if args.full_pbr else 4)))
pbr_gate = '(ids) => ids.every(id=>document.querySelector("#view").dataset.pbrLoaded?.split(",").includes(id))'
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(dist.parent if args.web else dist))
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
url = f'http://127.0.0.1:{server.server_port}/' + ('dist-web/' if args.web else '')
entry = url + ('three.html' if args.web and args.three else '')
out = Path(args.captures)
out.mkdir(parents=True, exist_ok=True)
try:
    with sync_playwright() as p:
        # Software rendering in controlled CI; no claim about physical GPU performance.
        browser = p.chromium.launch(executable_path=args.chromium, headless=True,
            args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        try:
            context = browser.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
            page.on('response', lambda response: errors.append(f'HTTP {response.status}: {response.url}') if response.url.startswith(url) and response.status >= 400 else None)
            page.goto(entry, timeout=15000)
            page.wait_for_selector(f'#view[data-renderer="{expected}"]', timeout=10000)
            page.screenshot(path=str(out / 'menu.png'))
            # Responsive menu, not a physical mobile or controller test.
            assert page.locator('#overlay').get_attribute('data-state') == 'title'
            page.set_viewport_size({'width': 390, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
            assert page.locator('#overlay').evaluate('(el) => el.scrollWidth <= el.clientWidth + 1')
            page.locator('#new').scroll_into_view_if_needed()
            assert page.locator('#new').is_visible()
            page.screenshot(path=str(out / 'menu-mobile.png'))
            page.set_viewport_size({'width': 1280, 'height': 900})
            page.click('#new')
            page.wait_for_selector('#overlay', state='hidden')
            page.wait_for_function("document.querySelector('#hud-realm-name').textContent === 'El monasterio abandonado' && document.querySelector('#hud-realm-index').textContent === 'REINO 01 / 12'")
            assert page.locator('#hud-seals').inner_text() == 'Sellos 0/12'
            assert page.locator('#hud-difficulty').inner_text() == 'Peregrino'
            page.set_viewport_size({'width': 390, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
            assert page.locator('#hud-expedition').evaluate('(el) => el.scrollWidth <= el.clientWidth + 1')
            page.screenshot(path=str(out / 'hud-mobile.png'))
            page.set_viewport_size({'width': 1280, 'height': 900})
            if args.three:
                page.wait_for_selector('#view[data-first-frame="ok"]', timeout=20000)
                assert int(page.locator('#view').get_attribute('data-draw-calls')) > 0
            if args.materials_slice or (args.full_pbr and args.three):
                assert args.three, '--materials-slice requiere --three'
                page.wait_for_function(pbr_gate, arg=pbr_ids, timeout=60000)
                # The initial weapon must be an actual loaded GLB, when the catalog contains it.
                catalog = json.loads((dist / 'assets-3d' / 'catalog.json').read_text())
                if args.full_pbr:
                    assert set(catalog['surfaces']) == set(pbr_ids)
                    assert len(catalog['creatures']) == 32 and len(catalog['weapons']) == 19
                if '0' in catalog['weapons']:
                    page.wait_for_function("document.querySelector('#view').dataset.glbLoaded?.split(',').includes('weapons/0')", timeout=60000)
                assert page.locator('#view').get_attribute('data-asset-warning') is None
                page.wait_for_timeout(500)
                page.screenshot(path=str(out / 'monasterio-pbr.png'))
            page.wait_for_selector('#overlay', state='hidden')
            page.keyboard.press('Escape')
            page.wait_for_selector('#overlay[data-state="pause"]:not([hidden])')
            page.click('#resume')
            page.wait_for_selector('#overlay', state='hidden')
            page.keyboard.press('m')
            page.keyboard.down('w'); page.wait_for_timeout(500); page.keyboard.up('w')
            page.keyboard.press('i'); page.wait_for_selector('#inventory[open]')
            page.click('#inv-close')
            page.keyboard.press('j'); page.wait_for_selector('#inventory[open]')
            page.click('#inv-close')
            page.keyboard.press('k')
            page.wait_for_function("localStorage.getItem('dungeon-deep-premium-manual') !== null")
            page.screenshot(path=str(out / 'game.png'))
            with page.expect_download() as pending:
                page.click('#export-save')
            save = out / 'save.json'; pending.value.save_as(str(save))
            assert json.loads(save.read_text())['saveVersion'] == 7
            page.on('dialog', lambda dialog: dialog.accept())
            page.locator('#save-file').set_input_files(str(save))
            page.wait_for_function("document.querySelector('#log').textContent.includes('Partida importada')")
            page.click('#graphics-open'); page.select_option('#graphics-quality', 'low'); page.click('#graphics-close')
            assert page.locator('#view').get_attribute('width') == '640'
            page.click('#audio-open'); page.wait_for_selector('#audio-panel[open]'); page.click('#audio-close')
            page.wait_for_function('navigator.serviceWorker.ready.then(() => true)', timeout=15000)
            page.reload(); page.wait_for_function('!!navigator.serviceWorker.controller', timeout=15000)
            context.set_offline(True); page.reload(); page.wait_for_selector(f'#view[data-renderer="{expected}"]', timeout=10000)
            page.click('#load'); page.wait_for_selector('#overlay', state='hidden')
            if args.full_pbr and args.three:
                page.wait_for_function(pbr_gate, arg=pbr_ids, timeout=60000)
                assert page.locator('#view').get_attribute('data-asset-warning') is None
            if args.switch_engines:
                # Already offline; both documents and engines must be cached. Switch saves to Auto.
                page.click('#graphics-open')
                page.click('[data-engine-target="three.html"]')
                page.wait_for_selector('#view[data-renderer="three"]', timeout=30000)
                page.click('#load-auto'); page.wait_for_selector('#overlay', state='hidden')
                page.wait_for_selector('#view[data-first-frame="ok"]', timeout=30000)
                page.wait_for_function(pbr_gate, arg=pbr_ids, timeout=60000)
                assert page.locator('#view').get_attribute('data-asset-warning') is None
                page.screenshot(path=str(out / 'three-offline.png'))
                page.click('#graphics-open'); page.click('[data-engine-target="index.html"]')
                page.wait_for_selector('#view[data-renderer="webgl"]', timeout=30000)
                page.click('#load-auto'); page.wait_for_selector('#overlay', state='hidden')
                print('PASS: shared save and both renderers offline under a project path.')
            assert not errors, errors
            print('PASS: WebGL, UI, movement input, save export/import, settings, PWA offline reload; no pageerror.')
        finally:
            browser.close()
finally:
    server.shutdown(); server.server_close(); thread.join()
