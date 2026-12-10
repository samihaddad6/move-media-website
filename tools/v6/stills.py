"""Version 6: frame-exact stills of the story at chosen positions (in screens from the top of the story), using the
page's capture mode (?capture). python3 tools/v6/stills.py outdir W H page s1 s2 ...  (page: index.html or b.html)"""
import asyncio, subprocess, time, sys, os, random
from playwright.async_api import async_playwright
OUT, W, H, PAGE = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; POS = [float(x) for x in sys.argv[5:]]
MOB = W < 700
async def main():
    os.makedirs(OUT, exist_ok=True)
    port = str(4400 + random.randint(0, 500))
    srv = subprocess.Popen(['npx', 'vite', 'preview', '--port', port, '--strictPort'], cwd='/home/claude/move-media-website', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(3)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars'])
            ctx = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=MOB, has_touch=MOB, device_scale_factor=1)
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            await pg.goto(f'http://localhost:{port}/{PAGE}?capture=1&strong')
            for _ in range(300):
                if await pg.evaluate('window.__ready === true'): break
                await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(500)
            t = 30.0
            for i, s in enumerate(POS):
                y = await pg.evaluate(f'(()=>{{const st=window.__film.story;return Math.round(st.top+{s}*st.S)}})()')
                for k in range(14):
                    t += 0.1
                    await pg.evaluate(f'window.__frame({y}, {t})')
                await pg.screenshot(path=f'{OUT}/{i:02d}_{s:05.2f}.jpg', type='jpeg', quality=72)
            if errs: print('ERRORS', errs[:6])
    finally: srv.terminate()
asyncio.run(main())
