"""Version 5: loading time of the first screen on an ordinary and on a fast connection (Chrome, empty cache).
Reports when the loader lets go and when the opening (the film) is ready. python3 tools/v5/loadtime.py [port]"""
import asyncio, sys
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '4199'
NETS = {'ordinary (10 Mbit/s, 40 ms)': (10e6 / 8, 40), 'slow (5 Mbit/s, 70 ms)': (5e6 / 8, 70), 'fast (unthrottled)': None}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for name, net in NETS.items():
            ctx = await b.new_context(viewport={'width': 1440, 'height': 900})
            pg = await ctx.new_page(); cdp = await ctx.new_cdp_session(pg)
            await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
            if net: await cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': net[1], 'downloadThroughput': net[0], 'uploadThroughput': net[0]})
            await pg.goto(f'http://localhost:{PORT}/?strong', wait_until='commit')
            r = await pg.evaluate('''() => new Promise((res) => { const t0 = performance.now(); const f = () => {
                const l = document.querySelector('.loader'); const out = l && l.classList.contains('out');
                if (out) res({ loader: +(performance.now() / 1000).toFixed(2), film: document.documentElement.classList.contains('gl') });
                else if (performance.now() - t0 > 20000) res({ loader: null }); else setTimeout(f, 50); }; f(); })''')
            kb = await pg.evaluate("Math.round(performance.getEntriesByType('resource').reduce((a,e)=>a+(e.transferSize||0),0)/1024)")
            print(f'{name}: loader lets go at {r["loader"]} s, film={r.get("film")}, {kb} KB fetched by then')
            await ctx.close()
        await b.close()
asyncio.run(main())
