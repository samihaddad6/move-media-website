"""Open a concept page in Chrome (capture mode) and screenshot chosen scroll positions."""
import asyncio, sys, subprocess, time, os
from playwright.async_api import async_playwright
DIST = '/home/claude/move-media-website/dist'
async def main(d, w, h, ys, out, t=6.0):
    srv = subprocess.Popen(['python3', '-m', 'http.server', '8790', '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    os.makedirs(out, exist_ok=True)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
            pg = await (await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=(2 if w < 500 else 1), is_mobile=w < 500, has_touch=w < 500)).new_page()
            logs = []
            pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}'))
            pg.on('pageerror', lambda e: logs.append(f'ERR: {e}'))
            await pg.goto(f'http://localhost:8790/concepts/{d}.html?capture=1&big=1')
            await pg.wait_for_function('window.__ready === true', timeout=90000)
            await pg.wait_for_timeout(1200)
            for Y in ys:
                await pg.evaluate(f'window.__frame({Y} * innerHeight, {t})')
                await pg.screenshot(path=f'{out}/{d}-{w}-{Y:05.2f}.jpg', type='jpeg', quality=80)
            print('\n'.join(logs[-20:]))
            await b.close()
    finally:
        srv.kill()
d, w, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ys = [float(x) for x in sys.argv[4].split(',')]
asyncio.run(main(d, w, h, ys, sys.argv[5] if len(sys.argv) > 5 else '/home/claude/mm/shots', float(sys.argv[6]) if len(sys.argv) > 6 else 6.0))
