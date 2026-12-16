"""The opening lab (16 December 2026): a frame-exact recording, on the simulated clock of record.py, of the page from
the first moment of the loader, with the visitor at the top, for a fixed time, so every opening is shown the same way.
usage: python3 tools/v6/record_lab.py <dist folder> <old|a|b|c|d|e> <out.mp4> [seconds] [fps]"""
import asyncio, subprocess, time, sys, os, random, shutil, tempfile
from playwright.async_api import async_playwright
DIST, LAB, OUT = sys.argv[1:4]; SECS = float(sys.argv[4]) if len(sys.argv) > 4 else 9.0; FPS = int(sys.argv[5]) if len(sys.argv) > 5 else 60
W, H = 1440, 900
src = open(os.path.join(os.path.dirname(__file__), 'record.py')).read()
K0 = src.index("CLOCK = r'''") + len("CLOCK = r'''"); CLOCK = src[K0: src.index("'''", K0)]

async def main():
    frames = tempfile.mkdtemp(); port = str(4300 + random.randint(0, 600))
    srv = subprocess.Popen(['python3', '-m', 'http.server', port, '-d', os.path.abspath(DIST)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'])
            c = await b.new_context(viewport={'width': W, 'height': H})
            await c.add_init_script(CLOCK)
            pg = await c.new_page()
            q = '' if LAB == 'old' else f'&lab={LAB}'
            await pg.goto(f'http://localhost:{port}/?strong{q}', wait_until='domcontentloaded')
            for i in range(int(SECS * FPS)):
                await pg.evaluate(f'window.__advance({1000 / FPS})')
                await pg.screenshot(path=f'{frames}/{i:05d}.jpg', type='jpeg', quality=90)
            await b.close()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{frames}/%05d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True)
    finally:
        srv.terminate(); shutil.rmtree(frames, ignore_errors=True)
asyncio.run(main())
