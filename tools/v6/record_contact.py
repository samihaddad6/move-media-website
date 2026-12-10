"""Contact (10 December 2026): a frame-exact recording of "Tell us about your campaign." on the simulated clock of
record.py: the page arrives, the mouse passes over the heading (the "Screen on" reveal, on a laptop), the visitor
types a company name and it lights up on the screen of the taxi, then the page scrolls on into the footer.
usage: python3 tools/v6/record_contact.py <dist folder> <desktop|phone> <out.mp4>"""
import asyncio, subprocess, time, sys, os, random, shutil, tempfile
from playwright.async_api import async_playwright
DIST, KIND, OUT = sys.argv[1:4]; FPS = 30
W, H = (1440, 900) if KIND == 'desktop' else (390, 844)
src = open(os.path.join(os.path.dirname(__file__), 'record.py')).read()
K0 = src.index("CLOCK = r'''") + len("CLOCK = r'''"); CLOCK = src[K0: src.index("'''", K0)]
NAME, PACE = 'Cedar Coffee', 0.75   # a made-up name typed by the visitor; screens per second

async def main():
    frames = tempfile.mkdtemp(); port = str(4300 + random.randint(0, 600))
    srv = subprocess.Popen(['python3', '-m', 'http.server', port, '-d', os.path.abspath(DIST)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'])
            c = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=KIND == 'phone', has_touch=KIND == 'phone')
            await c.add_init_script(CLOCK)
            pg = await c.new_page()
            await pg.goto(f'http://localhost:{port}/?strong')
            for _ in range(220):
                await pg.evaluate('window.__advance(50)'); await pg.wait_for_timeout(10)
            g = await pg.evaluate("(()=>{const s=document.querySelector('#contact').getBoundingClientRect(),g=document.querySelector('.contact-grid').getBoundingClientRect(),f=document.querySelector('.foot').getBoundingClientRect();return {c:s.top+scrollY,g:g.top+scrollY,f:f.bottom+scrollY}})()")
            y0, y1, y2 = g['c'] - 0.25 * H, g['g'] - 0.42 * H, g['f'] - H
            yh = g['c'] + (0.02 * H if KIND == 'desktop' else 0)
            plan = []   # (y, action, mouse)
            ease = lambda u: u * u * (3 - 2 * u)
            def move(a, z):
                n = max(1, int((z - a) / (PACE * H) * FPS))
                for i in range(n): plan.append((a + (z - a) * ease((i + 1) / n), None))
            for _ in range(int(0.8 * FPS)): plan.append((y0, None))
            move(y0, yh)
            if KIND == 'desktop':
                # the mouse crosses the heading slowly, then the lead: the page turns into the dark face of the screen
                n = int(2.4 * FPS)
                for i in range(n):
                    u = i / (n - 1)
                    plan.append((yh, ('mouse', 50 + 1000 * u, 0.19 * H + 0.045 * H * __import__('math').sin(u * 6.3))))
                for _ in range(int(0.5 * FPS)): plan.append((yh, None))
            move(yh, y1)
            plan.append((y1, 'focus'))
            for _ in range(int(0.5 * FPS)): plan.append((y1, None))
            for ch in NAME:
                plan.append((y1, ch))
                for _ in range(3): plan.append((y1, None))
            for _ in range(int(1.6 * FPS)): plan.append((y1, None))
            plan.append((y1, 'blur'))
            move(y1, y2)
            for _ in range(int(1.2 * FPS)): plan.append((y2, None))
            for i, (y, act) in enumerate(plan):
                if act == 'focus': await pg.focus('#f-company')
                elif act == 'blur': await pg.evaluate('document.activeElement.blur()')
                elif isinstance(act, tuple): await pg.mouse.move(act[1], act[2])
                elif act: await pg.keyboard.type(act)
                await pg.evaluate(f'window.scrollTo(0, {round(y)})')
                await pg.evaluate(f'window.__advance({1000 / FPS})')
                await pg.screenshot(path=f'{frames}/{i:05d}.jpg', type='jpeg', quality=88)
            await b.close()
    finally: srv.terminate()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{frames}/%05d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True)
    shutil.rmtree(frames)
asyncio.run(main())
