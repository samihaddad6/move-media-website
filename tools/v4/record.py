"""Frame-exact recordings of a v4 concept and of version 3 along the same path, joined side by side.
usage: record.py <a|b|c> <desktop|phone> [fps] [max_frames]"""
import asyncio, sys, subprocess, time, os, json, math, shutil
from playwright.async_api import async_playwright

D, KIND = sys.argv[1], sys.argv[2]
FPS = int(sys.argv[3]) if len(sys.argv) > 3 else 24
MAXF = int(sys.argv[4]) if len(sys.argv) > 4 else 10 ** 9
W, H, DSF = (1440, 900, 1) if KIND == 'desktop' else (390, 844, 1.5)
OUT = f'/home/claude/mm/rec/{D}-{KIND}'
V4 = '/home/claude/move-media-website/dist'
V3 = '/home/claude/v3build/dist'
SPEED = 0.48 if KIND == 'desktop' else 0.50      # screen heights per second, an unhurried scroll
HOLD0 = 4.0 if D == 'c' else 3.0
HOLD1 = 2.5
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars']


def plan(Ymax):
    """Scroll position (screen heights) against time: a hold, a smooth start, a steady scroll, a gentle stop, a hold."""
    Ds = Ymax / SPEED * 1.08
    T = HOLD0 + Ds + HOLD1
    def Y(t):
        if t <= HOLD0: return 0.0
        if t >= HOLD0 + Ds: return Ymax
        u = (t - HOLD0) / Ds
        a, b = 0.07, 0.10            # ramp in and out (fractions of the scroll time)
        v = 1 / (1 - a / 2 - b / 2)
        if u < a: s = v * u * u / (2 * a)
        elif u < 1 - b: s = v * (a / 2 + (u - a))
        else: w = 1 - u; s = 1 - v * w * w / (2 * b)
        return Ymax * s
    return T, Y


async def ctx(b):
    c = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DSF,
                            is_mobile=KIND == 'phone', has_touch=KIND == 'phone')
    return await c.new_page()


async def main():
    os.makedirs(f'{OUT}/v4', exist_ok=True); os.makedirs(f'{OUT}/v3', exist_ok=True)
    s4 = subprocess.Popen(['python3', '-m', 'http.server', '8791', '-d', V4], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    s3 = subprocess.Popen(['python3', '-m', 'http.server', '8792', '-d', V3], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
            pg = await ctx(b)
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            big = '&big=1' if KIND == 'desktop' else ''
            await pg.goto(f'http://localhost:8791/concepts/{D}.html?capture=1{big}')
            await pg.wait_for_function('window.__ready === true', timeout=120000)
            await pg.wait_for_timeout(1500)
            z = await pg.evaluate('window.__zones')
            Ymax = z['total'] - 1
            T, Y = plan(Ymax)
            n = min(MAXF, int(T * FPS))
            json.dump({'zones': z, 'T': T, 'n': n, 'fps': FPS, 'Ymax': Ymax}, open(f'{OUT}/plan.json', 'w'))
            t0 = time.time()
            for i in range(n):
                t = i / FPS
                await pg.evaluate(f'window.__frame({Y(t)} * innerHeight, {t})')
                await pg.screenshot(path=f'{OUT}/v4/{i:05d}.jpg', type='jpeg', quality=93)
                if i % 48 == 0: print(f'v4 {D} {KIND} frame {i}/{n}  {(time.time() - t0) / (i + 1):.2f}s/frame', flush=True)
            if errs: print('ERRORS', errs[:5])
            await pg.close()

            # version 3, along the same chapters
            q = await ctx(b)
            await q.goto('http://localhost:8792/')
            await q.wait_for_timeout(2600)
            geo = await q.evaluate('''() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.top + scrollY, b.height]; };
              return { vh: innerHeight, doc: document.documentElement.scrollHeight, hero: r('.hero'), taxi: r('.taxi'), about: r('.about'), how: r('.how'), foot: r('.foot') }; }''')
            vh = geo['vh']
            def span(name):
                top, h = geo[name]; return top, top + max(0, h - vh)
            hero = (0, geo['hero'][1] * 0.6)
            taxi = span('taxi'); about = (geo['about'][0], geo['about'][0] + geo['about'][1] - vh)
            how = span('how'); step3 = (how[0] + (how[1] - how[0]) * 0.5, how[0] + (how[1] - how[0]) * 0.74)
            foot = (geo['doc'] - vh - geo['foot'][1], geo['doc'] - vh)
            M = {'open': hero, 't1': (hero[1], taxi[0]), 'taxi': taxi, 't2': (taxi[1], about[0] if D != 'c' else step3[0]),
                 'day': about, 't3': (foot[0] - vh * 0.5, foot[0]), 'city': step3, 'end': foot}
            def y3(Yv):
                for name in z['order']:
                    a, bb = z[name]
                    if Yv <= bb or name == z['order'][-1]:
                        k = min(1, max(0, (Yv - a) / (bb - a))) if bb > a else 1
                        lo, hi = M[name]; return lo + (hi - lo) * k
                return geo['doc'] - vh
            await q.evaluate('window.scrollTo(0, 0)')
            t0 = time.time()
            for i in range(n):
                t = i / FPS
                await q.evaluate(f'window.scrollTo(0, {y3(Y(t))})')
                await q.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))')
                await q.screenshot(path=f'{OUT}/v3/{i:05d}.jpg', type='jpeg', quality=90)
                if i % 96 == 0: print(f'v3 frame {i}/{n} {(time.time() - t0) / (i + 1):.2f}s/frame', flush=True)
            await b.close()
    finally:
        s4.kill(); s3.kill()

asyncio.run(main())
