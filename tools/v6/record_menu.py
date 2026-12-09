"""Version 6: a frame-exact recording of the menu reveal at 1440 x 900: the menu opens, the mouse moves over the rows
(slowly, then quickly, then rests), on the simulated clock of record.py. python3 tools/v6/record_menu.py out.mp4"""
import asyncio, subprocess, time, sys, os, math, random, shutil
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
OUT = sys.argv[1]; FPS = 30
src = open(os.path.join(os.path.dirname(__file__), 'record.py')).read()
CLOCK = src[src.index("CLOCK = r'''") + 11: src.index("'''", src.index("CLOCK = r'''") + 11)]
def path(t):
    # a calm pass along "How it works", a quicker sweep down across the rows, a rest on "Who it is for", a flick
    if t < 1.2: return None
    if t < 3.4: u = (t - 1.2) / 2.2; return (240 + 820 * u, 330 + 40 * math.sin(u * 5))
    if t < 4.4: u = (t - 3.4) / 1.0; return (1060 - 700 * u, 330 + 300 * u * u)
    if t < 6.0: return (360, 630)
    if t < 6.5: u = (t - 6.0) / 0.5; return (360 + 820 * u, 630 - 380 * u)
    return (1180, 250)
async def main():
    frames = '/tmp/menuframes'; shutil.rmtree(frames, ignore_errors=True); os.makedirs(frames)
    port = str(4600 + random.randint(0, 300))
    srv = subprocess.Popen(['npx', 'vite', 'preview', '--port', port, '--strictPort'], cwd='/home/claude/move-media-website', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(3)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars'])
            c = await b.new_context(viewport={'width': 1440, 'height': 900})
            await c.add_init_script(CLOCK)
            pg = await c.new_page()
            await pg.goto(f'http://localhost:{port}/?strong')
            for _ in range(200):
                await pg.evaluate('window.__advance(50)'); await pg.wait_for_timeout(15)
            await pg.click('[data-menu-open]')
            n = int(8.5 * FPS)
            for i in range(n):
                t = i / FPS; q = path(t)
                if q: await pg.mouse.move(q[0], q[1])
                await pg.evaluate(f'window.__advance({1000 / FPS})')
                await pg.screenshot(path=f'{frames}/{i:05d}.jpg', type='jpeg', quality=88)
            await b.close()
    finally: srv.terminate()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{frames}/%05d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], check=True)
asyncio.run(main())
