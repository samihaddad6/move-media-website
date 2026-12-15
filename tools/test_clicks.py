"""Click, keyboard, form and layout checks, in Chrome at 1024 x 768 (or 375 x 812 with the argument m). Version 6:
the story in the middle of the page; no text may overlap other text along it; the header follows the paper and the
film; the menu reveal only with a mouse; Coverage stays removed.
Round 2 (10 December 2026): no sentence says a side can show a different advertisement; the photographs of "The
screen, in detail." never cover the title or the running foot; the menu shape and the white-page reveal exist only with
a mouse and sit on the pointer; the home page keeps the usual pointer."""
import asyncio, subprocess, time, json, sys
from playwright.async_api import async_playwright

DIST = '/home/claude/move-media-website/dist'
W, H, MOB = (375, 812, True) if 'm' in sys.argv[1:] else (1024, 768, False)
for a in sys.argv[1:]:
    if 'x' in a: W, H = map(int, a.split('x'))   # another desktop size, for example 1440x900 or 1920x1080
results = []
def ok(name, cond, info=''):
    results.append(('PASS' if cond else 'FAIL', name, info)); print('PASS' if cond else 'FAIL', name, info)

TOP = "(s)=>Math.round(document.querySelector(s).getBoundingClientRect().top)"

async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', '8771', '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            ctx = await b.new_context(viewport={'width': W, 'height': H}, is_mobile=MOB, has_touch=MOB, device_scale_factor=2 if MOB else 1)
            await ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin='http://localhost:8771')
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            await pg.goto('http://localhost:8771/'); await pg.wait_for_timeout(6000)
            ok('the film layer runs (version 6)', await pg.evaluate("document.documentElement.classList.contains('gl')"))

            hit = await pg.evaluate("()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return {inMenu:!!e.closest('#menu'),tag:e.tagName,cls:e.className}}")
            ok('closed menu does not cover the page', not hit['inMenu'], str(hit))
            y0 = await pg.evaluate('scrollY'); await pg.mouse.click(W * 0.6, H * 0.45); await pg.wait_for_timeout(1500)
            ok('click on an empty part of the hero does not move the page', await pg.evaluate('scrollY') == y0)

            # menu open, focus, scroll lock, focus trap, Escape
            await pg.click('[data-menu-open]'); await pg.wait_for_timeout(700)
            st = await pg.evaluate("()=>({open:document.getElementById('menu').classList.contains('open'),hidden:document.getElementById('menu').hidden,focus:document.activeElement.className,locked:document.documentElement.classList.contains('lenis-stopped')})")
            ok('Menu opens', st['open'] and not st['hidden'], str(st))
            ok('focus moves to Close on open', 'menu-close' in st['focus'])
            ok('page scroll is locked while the menu is open', st['locked'] or MOB, str(st['locked']))
            inside = True
            for _ in range(9):
                await pg.keyboard.press('Tab')
                inside &= await pg.evaluate("()=>!!document.activeElement.closest('#menu')")
            ok('Tab stays inside the open menu', inside)
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1200)
            st = await pg.evaluate("()=>({hidden:document.getElementById('menu').hidden,focus:document.activeElement.className,locked:document.documentElement.classList.contains('lenis-stopped')})")
            ok('Escape closes the menu and focus returns to Menu', st['hidden'] and 'menu-btn' in st['focus'], str(st))
            ok('scroll is unlocked after closing', not st['locked'])
            await pg.click('[data-menu-open]'); await pg.wait_for_timeout(600)
            await pg.click('[data-menu-close]'); await pg.wait_for_timeout(700)
            ok('Close button closes the menu', await pg.evaluate("()=>document.getElementById('menu').hidden"))

            # menu links land on the top of their section, with the menu gone
            for name, sel in [('About', '#about'), ('How it works', '#how'), ('Who it is for', '#who'), ('Contact', '#contact')]:
                await pg.click('[data-menu-open]'); await pg.wait_for_timeout(600)
                await pg.click(f'#menu a[href="{sel}"]'); await pg.wait_for_timeout(2900)
                top = await pg.evaluate(TOP, sel); hidden = await pg.evaluate("()=>document.getElementById('menu').hidden")
                ok(f'menu link "{name}" lands on its section', abs(top) <= 3 and hidden, f'top={top}')
                if sel != '#contact':
                    # round 3: it lands where its part is fully in: the paper up, the words risen (and, for About, all lit)
                    beat = {'#about': 'statement', '#how': 'step1', '#who': 'who'}[sel]
                    full = await pg.evaluate(f"""(()=>{{const b=window.__mmStory.beats.find(x=>x.name==='{beat}');const lines=[...b.el.querySelectorAll('.ln > span')];
                      const words=[...b.el.querySelectorAll('.st-words .w')].map(w=>+getComputedStyle(w).opacity);
                      return {{vis:b.el.style.visibility,k:b.k,words:words.length?Math.min(...words):1,on:document.querySelector('.paper').style.visibility}}}})()""")
                    ok(f'"{name}" opens with its words in place, not on a blank page', full['vis'] == 'visible' and full['k'] >= 0.99 and full['words'] >= 0.95 and full['on'] == 'visible', str(full))
            ok('Coverage is gone: no section, no link, no anchor', await pg.evaluate("!document.querySelector('#coverage, .coverage, a[href=\"#coverage\"]') && !/Coverage/.test(document.body.innerText)"))
            ok('no full-screen picture is left behind after the jumps', await pg.evaluate("document.querySelectorAll('.settle').length === 0 && document.querySelectorAll('.settling').length === 0"))

            # header Contact and the logo
            await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(1200)
            await pg.click('.bar-nav a[href="#contact"]'); await pg.wait_for_timeout(3000)
            ok('header Contact lands on the contact section', abs(await pg.evaluate(TOP, '#contact')) <= 3)
            await pg.mouse.wheel(0, -300); await pg.wait_for_timeout(900)   # the header comes back on the way up
            await pg.click('.bar-logo'); await pg.wait_for_timeout(3200)
            ok('logo scrolls back to the top', await pg.evaluate('scrollY') <= 3, str(await pg.evaluate('scrollY')))

            # footer links
            for name, sel in [('About', '#about'), ('How it works', '#how'), ('Contact', '#contact')]:
                await pg.evaluate('scrollTo(0, document.documentElement.scrollHeight)'); await pg.wait_for_timeout(1500)
                await pg.click(f'.foot-links a[href="{sel}"]'); await pg.wait_for_timeout(3000)
                ok(f'footer link "{name}" lands on its section', abs(await pg.evaluate(TOP, sel)) <= 3)

            # contact form
            await pg.evaluate("document.querySelector('#contact').scrollIntoView()"); await pg.wait_for_timeout(1200)
            # Sami, 11 December: Company name first and required, then Your name and Email; only the campaign is optional
            labels = await pg.evaluate("()=>[...document.querySelectorAll('[data-form] .field label')].map(l=>l.textContent.trim())")
            ok('the fields are Company name, Your name, Email, About your campaign (optional)', labels == ['Company name', 'Your name', 'Email', 'About your campaign (optional)'], str(labels))
            ok('only the campaign field is optional', await pg.evaluate("()=>['f-company','f-name','f-email'].every(i=>document.getElementById(i).required) && !document.getElementById('f-msg').required"))
            await pg.click('#f-name'); await pg.keyboard.type('Sami')
            ok('the Name field takes a click and typing', await pg.input_value('#f-name') == 'Sami')
            await pg.fill('#f-name', '')
            await pg.click('[data-form] button[type=submit]'); await pg.wait_for_timeout(300)
            e = await pg.evaluate("()=>['e-company','e-name','e-email'].map(i=>document.getElementById(i).textContent)")
            ok('empty required fields show their errors', all(e), str(e))
            ok('focus moves to the first field with an error', await pg.evaluate("()=>document.activeElement.id") == 'f-company')
            await pg.fill('#f-company', 'Cedar Coffee'); await pg.fill('#f-name', 'Sami Haddad'); await pg.fill('#f-email', 'not-an-email'); await pg.fill('#f-msg', '')
            await pg.click('[data-form] button[type=submit]'); await pg.wait_for_timeout(300)
            e = await pg.evaluate("()=>['e-company','e-name','e-email'].map(i=>document.getElementById(i).textContent)")
            ok('an invalid email is caught, the others clear', e[2] and not e[0] and not e[1], str(e))
            await pg.fill('#f-email', 'sami@example.com'); await pg.wait_for_timeout(200)
            ok('the email error clears when corrected', await pg.evaluate("()=>document.getElementById('e-email').textContent") == '')
            await pg.click('[data-copy]'); await pg.wait_for_timeout(500)
            status = await pg.evaluate("()=>document.querySelector('.status').textContent")
            clip = await pg.evaluate('navigator.clipboard.readText()')
            ok('Copy message copies the text and confirms it', 'Sami Haddad' in clip and 'Cedar Coffee' in clip and 'copied' in status.lower(), status)
            ok('the message can be sent without the optional campaign text', clip.rstrip().endswith('sami@example.com'), clip[-60:])
            await pg.evaluate("() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); }")
            await pg.click('[data-copy]'); await pg.wait_for_timeout(400)
            ok('a blocked clipboard shows a failure message', 'not available' in (await pg.evaluate("()=>document.querySelector('.status').textContent")))

            # no text overlaps other text, and the header and the scroll cue follow the colour under them, all the way down
            await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(1500)
            VH = await pg.evaluate('innerHeight'); total = await pg.evaluate('document.documentElement.scrollHeight')
            bad = []; theme_bad = []
            y = 0
            while y < total - VH:
                await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(900)
                r = await pg.evaluate('''() => {
                  const vis = (e) => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.2) return false; let p = e.parentElement; while (p) { const q = getComputedStyle(p); if (+q.opacity < 0.2 || q.visibility === 'hidden') return false; p = p.parentElement; } return true; };
                  const els = [...document.querySelectorAll('main h1, main h2, main h3, main p, main figcaption, main .step-n, main label, .foot p, .foot a')].filter((e) => !e.closest('.hero-text') && !e.closest('.paper') && vis(e));
                  const R = els.map((e) => [e, e.getBoundingClientRect()]).filter(([, b]) => b.width > 2 && b.height > 2 && b.bottom > 70 && b.top < innerHeight - 4);
                  const out = [];
                  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
                    const [a, A] = R[i], [b, B] = R[j]; if (a.contains(b) || b.contains(a)) continue;
                    const w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
                    if (w > 6 && h > 6) out.push((a.textContent || '').trim().slice(0, 24) + ' / ' + (b.textContent || '').trim().slice(0, 24));
                  }
                  return out; }''')
                bad += [f'{y}: {x}' for x in r]
                y += int(VH * 0.37)
            ok('no text overlaps other text, from the top to the footer', not bad, '; '.join(bad[:4]))

            # keyboard order from the top
            await pg.goto('http://localhost:8771/'); await pg.wait_for_timeout(6000)
            ok('the film layer runs (version 6)', await pg.evaluate("document.documentElement.classList.contains('gl')"))
            order = []
            for _ in range(4):
                await pg.keyboard.press('Tab')
                order.append(await pg.evaluate("()=>{const a=document.activeElement;return (a.className||a.tagName)+':'+(a.textContent||'').trim().slice(0,14)}"))
            ok('Tab order: skip link, logo, Menu, Contact', 'skip' in order[0] and 'bar-logo' in order[1] and 'menu-btn' in order[2] and 'Contact' in order[3], ' | '.join(order))
            await pg.keyboard.press('Tab')
            ok('the next stop is the Company name field of the contact form', await pg.evaluate("()=>document.activeElement.id") == 'f-company')
            await pg.keyboard.press('Shift+Tab')
            ring = await pg.evaluate("()=>getComputedStyle(document.activeElement).outlineStyle")
            ok('focus outline is visible', ring != 'none', ring)
            ok('the trail under the mouse in the menu is gone (round 3)', await pg.evaluate("!document.querySelector('.menu-lit')"))
            ok('the sky trail of version 5 is gone', await pg.evaluate("!document.querySelector('.sky-trail')"))
            # the header follows what is under it: the white paper, the film in the window, the traffic, the paper again
            th = []
            for name, beat, k in [('statement', 'statement', 0.5), ('step 3 in the city', 'step3', 0.55), ('figures on the traffic', 'figures', 0.45), ('who it is for', 'who', 0.5)]:
                await pg.evaluate(f"(()=>{{const st=window.__mmStory,b=st.def.beats['{beat}'];scrollTo(0,Math.round(st.top+(b[0]+(b[1]-b[0])*{k})*st.S))}})()"); await pg.wait_for_timeout(1400)
                th.append((name, await pg.evaluate("document.querySelector('[data-bar]').classList.contains('is-light')")))
            want = [True, False, False, True]
            ok('the header is dark on the paper and light on the film', [x for _, x in th] == want, str(th))
            # round 2: the copy about the two faces
            html = await pg.evaluate("document.documentElement.outerHTML")
            import re as _re
            ok('no sentence says a side can show the same or a different advertisement', not _re.search(r'different (one|advertisement)|same advertisement or', html, _re.I))
            # round 2: the photographs of "The screen, in detail." pass beside or under the title, never over it or the running foot
            cover = []
            for k in range(0, 23):
                await pg.evaluate(f"(()=>{{const st=window.__mmStory,b=st.def.beats.detail;scrollTo(0,Math.round(st.top+(b[0]+(b[1]-b[0])*{k}/22)*st.S))}})()"); await pg.wait_for_timeout(500)
                r = await pg.evaluate('''() => { const R = (e) => e.getBoundingClientRect(); const det = document.querySelector('.detail');
                  if (getComputedStyle(det).visibility !== 'visible') return [];
                  const gal = R(document.querySelector('.gal')), foot = R(document.querySelector('.paper-frame'));
                  const T = [...document.querySelectorAll('.detail .b-title .ln > span')].map(R); const out = [];
                  for (const g of document.querySelectorAll('.gal .g')) { if (getComputedStyle(g).visibility !== 'visible') continue; const b = R(g);
                    const top = Math.max(b.top, gal.top), bot = Math.min(b.bottom, gal.bottom); if (bot <= top) continue;
                    for (const t of [...T, foot]) if (Math.min(b.right, t.right) - Math.max(b.left, t.left) > 1 && Math.min(bot, t.bottom) - Math.max(top, t.top) > 1) out.push(g.className); }
                  return out; }''')
                cover += [f'{k}: {x}' for x in r]
            ok('the photographs of "The screen, in detail." never cover the title or the running foot', not cover, '; '.join(cover[:4]))
            # round 2: the menu shape and the white-page reveal, only with a mouse, exactly on the pointer
            if not MOB:
                await pg.evaluate("(()=>{const st=window.__mmStory,b=st.def.beats.statement;scrollTo(0,Math.round(st.top+(b[0]+1.2)*st.S))})()"); await pg.wait_for_timeout(1500)
                await pg.mouse.move(W * 0.2, H * 0.4)
                for i in range(1, 40): await pg.mouse.move(W * (0.2 + 0.6 * i / 40), H * 0.4); await pg.wait_for_timeout(16)
                await pg.wait_for_timeout(300)
                pr = await pg.evaluate("window.__mmBrush && window.__mmBrush.page ? window.__mmBrush.page.summary() : null")
                ok('the white-page reveal runs with a mouse and its shape sits on the pointer', bool(pr) and pr['dist_px_max'] <= 1 and await pg.evaluate("!!document.querySelector('.page-lit')"), str(pr and {k: pr[k] for k in ('frames', 'dist_px_max', 'work_ms_p95')}))
                await pg.mouse.move(5, 5); await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(800)
                await pg.click('[data-menu-open]'); await pg.wait_for_timeout(1700)
                a = await pg.evaluate("(()=>{const r=document.querySelectorAll('.menu-links a')[1].getBoundingClientRect();return [r.left+r.width*0.3,r.top,r.height]})()")
                await pg.mouse.move(a[0], a[1] - 30); await pg.mouse.move(a[0], a[1] + 6); await pg.wait_for_timeout(800)
                band = await pg.evaluate("(()=>{const l=document.querySelectorAll('.menu-links a')[1];const m=l.querySelector('.mq');return {lit:l.classList.contains('lit'),t:getComputedStyle(m).transform}})()")
                ok('pointing at a menu row lights it with the orange band (as on 4 December)', band['lit'] and band['t'] in ('none', 'matrix(1, 0, 0, 1, 0, 0)'), str(band))
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(800)
            else:
                ok('no white-page reveal on a touch screen', await pg.evaluate("!document.querySelector('.page-lit')"))
            # the home page keeps the usual pointer (Sami's decision, 10 December 2026)
            hp = await pg.evaluate('''() => { let none = false; for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (/cursor:\\s*none/.test(r.cssText)) none = true; } catch (e) {} }
              return { body: getComputedStyle(document.body).cursor, link: getComputedStyle(document.querySelector('#contact a, .bar-nav a')).cursor, po: !!document.querySelector('.po-cursor'), none }; }''')
            ok('the home page keeps the usual pointer', hp['body'] == 'auto' and hp['link'] == 'pointer' and not hp['po'] and not hp['none'], str(hp))
            # Contact (10 December 2026): the company name lights up on the screen of the taxi as it is typed; the
            # window sits where the film frames the screen; the page opens in the arc on the way out
            cx = await pg.evaluate("!!window.__mmContact")
            ok('Contact has the window onto the screen of the taxi', cx)
            if cx:
                await pg.evaluate("(()=>{const g=document.querySelector('.contact-grid');scrollTo(0,g.getBoundingClientRect().top+scrollY-innerHeight*0.45)})()"); await pg.wait_for_timeout(1500)
                await pg.fill('#f-company', ''); await pg.dispatch_event('#f-company', 'input'); await pg.fill('#f-name', 'Sami Haddad'); await pg.dispatch_event('#f-name', 'input'); await pg.wait_for_timeout(300)
                ok('the visitor\'s own name does not go on the screen', await pg.evaluate("window.__mmContact.say") == '')
                await pg.click('#f-company'); await pg.keyboard.type('Cedar Coffee', delay=30); await pg.wait_for_timeout(900)
                st = await pg.evaluate("(()=>{const c=window.__mmContact,r=document.querySelector('[data-cx-screen]').getBoundingClientRect();return {say:c.say,wipe:c.wipe,on:c.on,win:c.win,r:[r.left,r.top,r.width,r.height],clip:getComputedStyle(document.querySelector('.cx-a')).clipPath.slice(0,12)}})()")
                ok('the company name typed reaches the screen and is fully lit', st['say'] == 'Cedar Coffee' and st['wipe'] == 2 and st['on'], str(st)[:160])
                ok('the page is cut exactly around the window', st['clip'].startswith('path') and st['win'] and abs(st['win']['x'] - st['r'][0]) < 1 and abs(st['win']['w'] - st['r'][2]) < 1, str(st)[:160])
                await pg.fill('#f-company', ''); await pg.dispatch_event('#f-company', 'input'); await pg.wait_for_timeout(200)
                ok('emptied, the screen returns to its own loop', await pg.evaluate("window.__mmContact.say") == '')
                await pg.evaluate("document.activeElement.blur()")
                # Sami, 10 December: the window moves with the page (it does not hold the top of the screen)
                y0 = await pg.evaluate("document.querySelector('[data-cx-screen]').getBoundingClientRect().top")
                await pg.evaluate("scrollBy(0, 160)"); await pg.wait_for_timeout(1200)
                y1 = await pg.evaluate("document.querySelector('[data-cx-screen]').getBoundingClientRect().top")
                ok('the window moves with the page', abs((y0 - y1) - 160) < 3, f'{y0:.0f} -> {y1:.0f}')
                ok('Contact has the matrix of dots of the white pages', await pg.evaluate("!!document.querySelector('#contact .cx-dots') && getComputedStyle(document.querySelector('#contact .cx-dots')).backgroundImage.includes('radial')"))
                if not MOB:
                    await pg.evaluate("(()=>{const h=document.querySelector('#contact .display');scrollTo(0,h.getBoundingClientRect().top+scrollY-innerHeight*0.3)})()"); await pg.wait_for_timeout(1500)
                    hr = await pg.evaluate("(()=>{const r=document.querySelector('#contact .display').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
                    await pg.mouse.move(hr[0] + 20, hr[1] + hr[3] * 0.5)
                    for i in range(1, 30): await pg.mouse.move(hr[0] + 20 + i * 14, hr[1] + hr[3] * 0.5); await pg.wait_for_timeout(16)
                    await pg.wait_for_timeout(100)
                    lit = await pg.evaluate("(()=>{const c=document.querySelector('.cx-lit');if(!c)return null;const x=c.getContext('2d');const d=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=64)if(d[i]>200)n++;return n})()")
                    ok('the "Screen on" reveal runs on Contact under the mouse', bool(lit) and lit > 50, str(lit))
                    # Sami, 15 December: over a box the visitor types in, the shape steps aside (the usual text cursor)
                    await pg.evaluate("(()=>{const f=document.querySelector('#f-company');scrollTo(0,f.getBoundingClientRect().top+scrollY-innerHeight*0.5)})()"); await pg.wait_for_timeout(1200)
                    fr = await pg.evaluate("(()=>{const r=document.querySelector('#f-company').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
                    lx = await pg.evaluate("(()=>{const r=document.querySelector('.contact-grid .lead').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
                    for i in range(0, 12): await pg.mouse.move(lx[0] + 40 + i * 12, lx[1] + lx[3] * 0.5); await pg.wait_for_timeout(16)
                    await pg.wait_for_timeout(150)
                    on_text = await pg.evaluate("window.__mmReveal.brush.on")
                    for i in range(0, 16): await pg.mouse.move(fr[0] + 30 + i * 10, fr[1] + fr[3] * 0.5); await pg.wait_for_timeout(16)
                    await pg.wait_for_timeout(900)
                    st = await pg.evaluate("(()=>{const b=window.__mmReveal.brush;return {on:b.on,r:b.r,cur:getComputedStyle(document.querySelector('#f-company')).cursor}})()")
                    ok('over a typing box the shape steps aside and the text cursor shows', on_text and not st['on'] and st['r'] < 1 and st['cur'] in ('text', 'auto'), f'{on_text} {st}')
            ok('there is no sound switch and no sound', await pg.evaluate("!document.querySelector('[data-sound], .sound-btn, audio')"))
            ok('no script errors', not errs, str(errs[:3]))
            await b.close()
    finally:
        srv.terminate()
    fails = [r for r in results if r[0] == 'FAIL']
    print(f'\n{len(results) - len(fails)}/{len(results)} passed')

asyncio.run(main())
