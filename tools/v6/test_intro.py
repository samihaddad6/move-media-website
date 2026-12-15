"""The introduction options (15 December 2026): checks for ?intro=a, b and c, in Chrome, on a laptop and a phone size.
usage: python3 tools/v6/test_intro.py <dist folder> [m]"""
import asyncio, subprocess, time, sys, os, random
from playwright.async_api import async_playwright
DIST = sys.argv[1]; MOB = 'm' in sys.argv[2:]
W, H = (390, 844) if MOB else (1440, 900)
results = []
def ok(name, cond, info=''):
    results.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name, info)

async def main():
    port = str(4700 + random.randint(0, 200))
    srv = subprocess.Popen(['python3', '-m', 'http.server', port, '-d', os.path.abspath(DIST)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            for o in 'abc':
                c = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=MOB, has_touch=MOB)
                pg = await c.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                t0 = time.time()
                await pg.goto(f'http://localhost:{port}/?strong&intro={o}')
                await pg.wait_for_function("document.querySelector('.hero h1.in')", timeout=20000)
                tin = time.time() - t0
                await pg.wait_for_timeout(1800)
                st = await pg.evaluate("""(()=>{const h=document.querySelector('.hero h1'),s=document.querySelector('.hero-sub'),r=h.getBoundingClientRect(),q=s.getBoundingClientRect();
                  const lh=parseFloat(getComputedStyle(h).lineHeight)||parseFloat(getComputedStyle(h).fontSize);
                  const lines=[...h.querySelectorAll('.ln')].map(l=>l.getBoundingClientRect().top).filter((v,i,a)=>a.findIndex(x=>Math.abs(x-v)<4)===i).length;
                  return {gl:document.documentElement.classList.contains('gl'),r:[r.left,r.top,r.right,r.bottom],q:[q.left,q.top,q.right,q.bottom],op:+getComputedStyle(s).opacity,lines,
                    knock:document.documentElement.classList.contains('hero-a'),loaderN:getComputedStyle(document.querySelector('.loader-n')).display}})()""")
                ok(f'{o}: the film runs', st['gl'])
                ok(f'{o}: the whole headline is on screen', st['r'][0] >= 0 and st['r'][1] >= 60 and st['r'][2] <= W and st['r'][3] <= H, str(st['r']))
                ok(f'{o}: the headline is set on two lines', st['lines'] == 2, str(st['lines']))
                ok(f'{o}: the sentence under it shows, below it', st['op'] > 0.95 and st['q'][1] >= st['r'][3] and st['q'][3] <= H, str(st['q']))
                ok(f'{o}: no MOVE frame and no counter', not st['knock'] and st['loaderN'] == 'none')
                print(f'   {o}: headline in {tin:.1f} s after the address was opened (local, software graphics)')
                if o == 'c':
                    hole = await pg.evaluate("(()=>{const h=document.querySelector('.intro-hole').getBoundingClientRect(),w=document.querySelector('[data-intro-win]').getBoundingClientRect();return [h.left-w.left,h.top-w.top,h.width-w.width,h.height-w.height]})()")
                    ok('c: the hole in the white page is exactly the window', all(abs(v) < 1.5 for v in hole), str(hole))
                # the visitor scrolls one screen: the headline leaves, the paper of the story has not covered anything yet
                await pg.mouse.move(W / 2, H / 2)
                for _ in range(12): await pg.mouse.wheel(0, H / 12); await pg.wait_for_timeout(60)
                await pg.wait_for_timeout(1200)
                gone = await pg.evaluate("(()=>{const t=document.querySelector('.hero-text');return +getComputedStyle(t).opacity})()")
                ok(f'{o}: after a screen of scroll the headline has left', gone < 0.05, str(gone))
                ok(f'{o}: no script errors', not errs, str(errs[:2]))
                await c.close()
            # any scroll during the opening move takes it to its end at once (A plays longest)
            c = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=MOB, has_touch=MOB); pg = await c.new_page()
            await pg.goto(f'http://localhost:{port}/?strong&intro=a')
            await pg.wait_for_function("document.documentElement.classList.contains('gl')", timeout=20000)
            await pg.evaluate("scrollTo(0, 30)"); await pg.wait_for_timeout(400)
            ok('a: a scroll during the opening shows the headline at once', await pg.evaluate("!!document.querySelector('.hero h1.in')"))
            await c.close()
            # reduced motion: the calm page, with the headline and the sentence
            c = await b.new_context(viewport={'width': W, 'height': H}, reduced_motion='reduce'); pg = await c.new_page()
            await pg.goto(f'http://localhost:{port}/?intro=a'); await pg.wait_for_timeout(2500)
            rm = await pg.evaluate("(()=>{const s=document.querySelector('.hero-sub'),h=document.querySelector('.hero h1');return {gl:document.documentElement.classList.contains('gl'),s:+getComputedStyle(s).opacity,sd:getComputedStyle(s).display,h:h.getBoundingClientRect().height}})()")
            ok('reduced motion: no film, the headline and the sentence show', not rm['gl'] and rm['s'] > 0.95 and rm['sd'] == 'block' and rm['h'] > 20, str(rm))
            await c.close()
            # the approved opening is still the default
            c = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=MOB, has_touch=MOB); pg = await c.new_page()
            await pg.goto(f'http://localhost:{port}/?strong'); await pg.wait_for_function("document.documentElement.classList.contains('gl')", timeout=20000)
            ok('without ?intro the approved opening plays (MOVE, the words out of the sea)', await pg.evaluate("document.documentElement.classList.contains('hero-a') && !document.documentElement.classList.contains('intro-new')"))
            await c.close(); await b.close()
    finally:
        srv.terminate()
    print(f'\n{sum(results)}/{len(results)} passed')
asyncio.run(main())
