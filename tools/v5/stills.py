"""Version 5: stills at chosen scroll positions (in screens), scrolled with real wheel steps.
python3 tools/v5/stills.py outdir W H query pos1 pos2 ..."""
import asyncio, subprocess, time, sys, os
from playwright.async_api import async_playwright
OUT, W, H, QS = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; POS = [float(x) for x in sys.argv[5:]]
MOB = W < 700
async def main():
    os.makedirs(OUT, exist_ok=True)
    srv = subprocess.Popen(['npx', 'vite', 'preview', '--port', '4180', '--strictPort'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(3)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            ctx = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=MOB, has_touch=MOB, device_scale_factor=1)
            pg = await ctx.new_page(); await pg.goto(f'http://localhost:4180/?strong&{QS}'); await pg.wait_for_timeout(9000)
            for i, s in enumerate(POS):
                target = int(s * H)
                if MOB: await pg.evaluate(f'scrollTo(0,{target})')
                else:
                    for _ in range(200):
                        y = await pg.evaluate('scrollY')
                        d = target - y
                        if abs(d) < 8: break
                        await pg.mouse.wheel(0, max(-400, min(400, d))); await pg.wait_for_timeout(60)
                await pg.wait_for_timeout(2600)
                await pg.screenshot(path=f'{OUT}/{i:02d}_{s:.2f}.jpg', type='jpeg', quality=70)
    finally: srv.terminate()
asyncio.run(main())
