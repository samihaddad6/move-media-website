"""The introduction options (15 December 2026): a frame-exact recording of the first seconds of the page on the
simulated clock of record.py: the page loads, the introduction plays with the visitor at the top, then the visitor
scrolls 1.7 screens at an ordinary pace (0.75 screens a second) into the white page of the story.
usage: python3 tools/v6/record_intro.py <dist folder> <old|a|b|c> <desktop|phone> <out.mp4> [stills folder]"""
import asyncio, subprocess, time, sys, os, random, shutil, tempfile
from playwright.async_api import async_playwright
DIST, INTRO, KIND, OUT = sys.argv[1:5]; STILLS = sys.argv[5] if len(sys.argv) > 5 else None; FPS = 30
W, H = (1440, 900) if KIND == 'desktop' else (390, 844)
src = open(os.path.join(os.path.dirname(__file__), 'record.py')).read()
K0 = src.index("CLOCK = r'''") + len("CLOCK = r'''"); CLOCK = src[K0: src.index("'''", K0)]
TOP, PACE, DIST_S = 8.0, 0.75, 1.7

async def main():
    frames = tempfile.mkdtemp(); port = str(4300 + random.randint(0, 600))
    srv = subprocess.Popen(['python3', '-m', 'http.server', port, '-d', os.path.abspath(DIST)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'])
            c = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=KIND == 'phone', has_touch=KIND == 'phone')
            await c.add_init_script(CLOCK)
            pg = await c.new_page()
            q = '' if INTRO == 'old' else f'&intro={INTRO}'
            await pg.goto(f'http://localhost:{port}/?strong{q}', wait_until='domcontentloaded')
            ease = lambda u: u * u * (3 - 2 * u)
            plan = [0] * int(TOP * FPS)
            n = int(DIST_S / PACE * FPS)
            plan += [round(DIST_S * H * ease((i + 1) / n)) for i in range(n)]
            plan += [round(DIST_S * H)] * int(1.0 * FPS)
            marks = {int(t * FPS): t for t in (0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 7.5)}
            for i, y in enumerate(plan):
                await pg.evaluate(f'window.scrollTo(0, {y})')
                await pg.evaluate(f'window.__advance({1000 / FPS})')
                await pg.screenshot(path=f'{frames}/{i:05d}.jpg', type='jpeg', quality=88)
                if STILLS and i in marks: shutil.copy(f'{frames}/{i:05d}.jpg', os.path.join(STILLS, f'{INTRO}-{KIND}-{marks[i]:.1f}s.jpg'))
            await b.close()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{frames}/%05d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True)
    finally:
        srv.terminate(); shutil.rmtree(frames, ignore_errors=True)
asyncio.run(main())
