"""Version 6 concept round (from the version 5 tool): frame-exact recording of a page scrolled at an ordinary, steady pace.
The page runs on a simulated clock (time, timers, animation frames and CSS transitions all advance exactly
1/FPS per frame), so moves that play in time look as they do in a real browser, whatever the speed of the machine.
usage: record.py <dist folder> <page, e.g. index.html or b.html> <desktop|phone> <out folder> [fps]
writes frames to <out>/%05d.jpg and <out>/plan.json (the time the contact form is reached)."""
import asyncio, sys, subprocess, time, os, json, random
from playwright.async_api import async_playwright

DIST, PAGE, KIND, OUT = sys.argv[1:5]
FPS = int(sys.argv[5]) if len(sys.argv) > 5 else 12
W, H = (1440, 900) if KIND == 'desktop' else (390, 844)
PACE = 0.75          # screens per second: an ordinary, unhurried scroll with a mouse wheel or a trackpad
SKIP = 8.0           # the opening (identical in every version) has played before the recording starts
HOLD0, HOLD1 = 1.0, 2.0
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars']
CLOCK = r'''(() => {
  let now = 0; const D0 = Date.now();
  performance.now = () => now; Date.now = () => D0 + now;
  let rid = 1, tid = 1; let raf = new Map(); let timers = new Map();
  window.requestAnimationFrame = (cb) => { const id = rid++; raf.set(id, cb); return id; };
  window.cancelAnimationFrame = (id) => raf.delete(id);
  window.setTimeout = (cb, ms = 0, ...a) => { const id = tid++; timers.set(id, { at: now + (+ms || 0), cb, a }); return id; };
  window.setInterval = (cb, ms = 0, ...a) => { const id = tid++; timers.set(id, { at: now + Math.max(1, +ms || 0), cb, a, every: Math.max(1, +ms || 0) }); return id; };
  window.clearTimeout = window.clearInterval = (id) => timers.delete(id);
  const seen = new WeakMap();
  window.__advance = (dt) => {
    const end = now + dt;
    for (;;) {   // timers due within this frame, in order
      let next = null, nid = 0;
      for (const [id, t] of timers) if (t.at <= end && (!next || t.at < next.at)) { next = t; nid = id; }
      if (!next) break;
      now = Math.max(now, next.at);
      if (next.every) next.at += next.every; else timers.delete(nid);
      try { typeof next.cb === 'function' ? next.cb(...next.a) : 0; } catch (e) { console.error(e); }
    }
    now = end;
    const q = raf; raf = new Map();
    for (const cb of q.values()) { try { cb(now); } catch (e) { console.error(e); } }
    for (const an of document.getAnimations()) {
      if (!seen.has(an)) seen.set(an, now - dt);
      try { an.pause(); an.currentTime = now - seen.get(an); } catch (e) {}
    }
    return now;
  };
})();'''


def plan(top, Ymax):
    """position (px) against time (s): a hold, a gentle start, a steady ordinary pace, a gentle stop, a hold"""
    v = PACE * H; Ds = (Ymax - top) / v + 0.6
    T = HOLD0 + Ds + HOLD1
    def Y(t):
        if t <= HOLD0: return top
        if t >= HOLD0 + Ds: return Ymax
        u = (t - HOLD0) / Ds; a = 0.3 / Ds; b = 0.3 / Ds; k = 1 / (1 - a / 2 - b / 2)
        if u < a: s = k * u * u / (2 * a)
        elif u < 1 - b: s = k * (a / 2 + (u - a))
        else: w = 1 - u; s = 1 - k * w * w / (2 * b)
        return top + (Ymax - top) * s
    return T, Y


async def main():
    os.makedirs(OUT, exist_ok=True)
    port = str(4300 + random.randint(0, 600))
    srv = subprocess.Popen(['npx', 'vite', 'preview', '--port', port, '--strictPort', '--outDir', os.path.abspath(DIST)], cwd='/home/claude/move-media-website', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(3)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
            c = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, is_mobile=KIND == 'phone', has_touch=KIND == 'phone')
            await c.add_init_script(CLOCK)
            pg = await c.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'http://localhost:{port}/{"" if PAGE == "index.html" else PAGE}?capture=1&strong')
            # let the page load on the simulated clock (the loader, then the opening plays by itself)
            t = 0.0
            for _ in range(600):
                t = await pg.evaluate('window.__advance(50)') / 1000
                if await pg.evaluate('window.__ready === true') and t > 3: break
                await pg.wait_for_timeout(20)
            geo = await pg.evaluate('''() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top + scrollY), Math.round(b.height)]; };
                return { vh: innerHeight, doc: document.documentElement.scrollHeight, hero: r('.hero'), contact: r('.contact') }; }''')
            Ymax = geo['doc'] - H
            T, Y = plan(0, Ymax)
            n = int(T * FPS)
            tc = None
            # the opening plays out before the recording starts
            tstart = t
            while t < tstart + SKIP:
                t = await pg.evaluate(f'window.__advance({1000 / FPS})') / 1000
                await pg.evaluate(f'window.__frame(0, {t})')
            t0 = time.time()
            for i in range(n):
                y = Y(i / FPS)
                await pg.evaluate(f'window.scrollTo(0, {y})')
                await pg.wait_for_timeout(5)
                t = await pg.evaluate(f'window.__advance({1000 / FPS})') / 1000
                await pg.evaluate(f'window.__frame({y}, {t})')
                if tc is None and y >= geo['contact'][0] - 2: tc = i / FPS
                await pg.screenshot(path=f'{OUT}/{i:05d}.jpg', type='jpeg', quality=88)
                if i % 60 == 0: print(f'{OUT} {i}/{n} {(time.time() - t0) / (i + 1):.2f}s/frame', flush=True)
            json.dump({'n': n, 'fps': FPS, 'T': T, 'contact_at': tc, 'geo': geo, 'pace': PACE, 'errors': errs[:5]}, open(f'{OUT}/plan.json', 'w'))
            if errs: print('ERRORS', errs[:5])
            await b.close()
    finally:
        srv.terminate()

asyncio.run(main())
