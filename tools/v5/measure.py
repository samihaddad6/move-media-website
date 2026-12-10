"""Version 5: measure the scroll length of each section, from the end of the first screen to the contact form.
python3 tools/v5/measure.py [dist folder] [port] [query, for example dir=a]"""
import asyncio, subprocess, time, json, sys
from playwright.async_api import async_playwright
DIST = sys.argv[1] if len(sys.argv) > 1 else 'dist'; PORT = sys.argv[2] if len(sys.argv) > 2 else '4173'; QS = sys.argv[3] if len(sys.argv) > 3 else ''
SECS = ['.hero', '.taxi', '.about', '.how', '.close', '.why', '.coverage', '.who', '.contact', '.foot']
async def run(W, H, mob):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=mob, has_touch=mob, device_scale_factor=1)
        pg = await ctx.new_page(); await pg.goto(f'http://localhost:{PORT}/?strong&{QS}'); await pg.wait_for_timeout(7000)
        r = await pg.evaluate("(S)=>{const o={gl:document.documentElement.classList.contains('gl'),vh:innerHeight};for(const s of S){const e=document.querySelector(s);if(!e)continue;const r=e.getBoundingClientRect();o[s]=[Math.round(r.top+scrollY),Math.round(r.height)]}return o}", SECS)
        await b.close(); return r
async def main():
    srv = subprocess.Popen(['npx', 'vite', 'preview', '--port', PORT, '--strictPort', '--outDir', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(3)
    try:
        for W, H, m in [(1440, 900, False), (390, 844, True)]:
            r = await run(W, H, m); vh = r['vh']
            start = r['.hero'][0] + r['.hero'][1]; end = r['.contact'][0]
            print(f'{W}x{H} film={r["gl"]} stretch end of first screen to Contact: {end-start} px = {(end-start)/vh:.1f} screens')
            print('   ' + '  '.join(f'{k[1:]} {r[k][1]/vh*100:.0f}vh' for k in SECS[1:8] if k in r))
    finally: srv.terminate()
asyncio.run(main())
