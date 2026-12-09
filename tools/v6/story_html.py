"""Version 6: writes the middle of the page (the story, between the first screen and Contact) into index.html
(concept A) or b.html (concept B). The pictures of the version 3 page are taken from the current markup, so their
sizes and formats stay as they are. Run once per concept; it replaces everything between the hero and Contact."""
import re, sys
CONCEPT = sys.argv[1] if len(sys.argv) > 1 else 'a'
SRC = 'index.html'
OUT = 'index.html'   # version 6 build: concept B, chosen by Sami on 9 December 2026, is the home page
s = open(SRC).read()
PICS = open('tools/v6/pictures-v5.html').read()   # the picture markup of version 5 (every picture of the site)

def pic(name, cls='b-pic', sizes=None):
    m = re.search(r'<picture class="[^"]*">(?:(?!</picture>).)*?' + re.escape(name) + r'(?:(?!</picture>).)*?</picture>', PICS, re.S)
    p = m.group(0)
    p = re.sub(r'<picture class="[^"]*">', f'<picture class="{cls}">', p, count=1)
    p = re.sub(r' alt="[^"]*"', ' alt=""', p)
    if sizes: p = re.sub(r'sizes="[^"]*"', f'sizes="{sizes}"', p)
    return p

def lines(*ls):
    return ' '.join(f'<span class="ln"><span>{l}</span></span>' for l in ls)

def beat(name, title, text, pos='bl', at=None, extra='', picture=''):
    a = f'<span class="story-at" id="{at}" aria-hidden="true"></span>' if at else ''
    t = f'<p class="b-text">{text}</p>' if text else ''
    return f'{a}<div class="beat {pos}" data-beat="{name}">{picture}<div class="b-copy">{title}{t}{extra}</div></div>'

WHO = [
    ('Brands', 'Keep your name in front of the city, on screens that travel all day.', 'roof-logo-960'),
    ('Retailers', 'Show your shops and new arrivals on the streets around them.', 'downtown'),
    ('Restaurants and cafes', 'Show your menu and your address to people out in the city.', 'skyline-dusk'),
    ('Events', 'Announce the date and the place to the whole city before the day.', 'traffic-poster'),
    ('Launches and campaigns', 'Give a new product or campaign a presence across the city from its first day.', 'taxi-wide'),
]
STEPS = [
    ('Your advertisement comes to us.', 'You send us the advertisement you would like to run. There is nothing to print and nothing to install.'),
    ('It joins the 10-second loop.', 'Advertisements run as 10-second spots in a repeating loop, so yours returns to the screen regularly throughout the day.'),
    ('It plays across the fleet.', 'The same loop runs on taxi roofs across the city, on screens that face both sides of the road.'),
    ('Your brand travels the city.', 'The taxis carry your advertisement through the streets all day, past people walking, waiting and driving.'),
]
STEP_PICS = ['roof-text-960', 'roof-tag-960', 'beirut-night-1280', 'beirut-night-crop']

def who_block():
    rows = ''.join(f'<li class="who-row" data-row="{i}"><h3 class="who-name">{n}</h3><p class="who-line">{l}</p><div class="who-pic" aria-hidden="true">{pic(p, "")}</div></li>' for i, (n, l, p) in enumerate(WHO))
    return f'<span class="story-at" id="who" aria-hidden="true"></span><div class="beat who-beat" data-beat="who"><div class="b-copy"><h2 class="b-title who-title" id="who-h">{lines("For anyone who wants", "to be seen across the city.")}</h2><ul class="who-list">{rows}</ul></div></div>'

def figures_block():
    return beat('figures', '', '', 'c', extra='<div class="figs"><p class="fig"><strong>' + lines('Up to 300') + '</strong><span>taxis in the launch fleet</span></p><p class="fig"><strong>' + lines('Launching soon') + '</strong></p></div>', picture=pic('traffic-poster'))

def concept_a():
    out = []
    out.append(beat('about', f'<h2 class="b-title">{lines("Move Media is a", "Lebanese advertising", "company.")}</h2>',
        'We place double-sided digital LED screens on the roofs of taxis. Brands book space on the screens, and their advertisements travel through the city all day.', 'bl', 'about', picture=pic('taxi-wide')))
    out.append(beat('roof', f'<h2 class="b-title">{lines("On the roof", "of a taxi.")}</h2>',
        'A double-sided digital screen, seen at street level from both sides of the road. Each side can show the same advertisement or a different one.', 'bl', picture=pic('roof-logo-960')))
    for i, (h, p) in enumerate(STEPS):
        label = '<p class="b-label">How it works</p>' if i == 0 else ''
        out.append(beat(f'step{i + 1}', f'{label}<div class="step"><span class="step-n" aria-hidden="true">{i + 1}</span><h3 class="b-title step-t">{lines(h)}</h3></div>', p,
            'bl step-beat', 'how' if i == 0 else None, picture=pic(STEP_PICS[i])))
    out.append(beat('bright', f'<h2 class="b-title">{lines("Bright by day", "and by night.")}</h2>',
        'The screens stay clear in full sun and after dark, so the advertisement is seen at every hour.', 'bl', picture=pic('downtown')))
    out.append(figures_block())
    out.append(who_block())
    timer = '<div class="how-timer" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30"/><circle class="t" cx="32" cy="32" r="30" pathLength="1"/></svg><span class="how-sec">10</span><span class="how-unit">seconds</span></div>'
    return ('<section class="story" id="story" data-concept="a" data-theme="dark" aria-label="Move Media, the screen and how it works">\n'
        '  <div class="story-stage">\n    ' + '\n    '.join(out) + f'\n    {timer}\n  </div>\n</section>\n')

def words(text, accent=()):
    out = []
    for w in text.split(' '):
        c = ' class="acc"' if w.strip('.,') in accent else ''
        out.append(f'<span class="w"{c}>{w}</span>')
    return ' '.join(out)

GAL = [('led-pixels', 'Bright by day and by night.'), ('screen-face', 'Each side can show the same advertisement or a different one.'),
       ('led-rake', 'Advertisements change quickly, with nothing to print.'), ('roof-light', 'Seen at street level from both sides of the road.')]

def concept_b():
    out = []
    st = words('Move Media is a Lebanese advertising company. We place double-sided digital LED screens on the roofs of taxis.', ('roofs', 'of', 'taxis'))
    out.append(f'<span class="story-at" id="about" aria-hidden="true"></span><div class="beat c ink statement" data-beat="statement">{pic("taxi-wide")}<div class="b-copy"><h2 class="b-title st-words">{st}</h2><p class="b-text">Brands book space on the screens, and their advertisements travel through the city all day.</p></div></div>')
    figs = ''.join(f'<figure class="g g{i + 1}">{pic(n, "", "(max-width:700px) 60vw, 30vw")}<figcaption>{c}</figcaption></figure>' for i, (n, c) in enumerate(GAL))
    out.append(f'<div class="beat c ink detail" data-beat="detail"><div class="b-copy"><h2 class="b-title">{lines("The screen,", "in detail.")}</h2></div><div class="gal">{figs}</div></div>')
    for i, (h, p) in enumerate(STEPS):
        label = '<p class="b-label">How it works</p>' if i == 0 else ''
        ink = ' ink' if i < 2 else ''
        out.append(beat(f'step{i + 1}', f'{label}<div class="step"><span class="step-n" aria-hidden="true">{i + 1}</span><h3 class="b-title step-t">{lines(h)}</h3></div>', p,
            f'bl step-beat{ink}', 'how' if i == 0 else None, picture=pic(STEP_PICS[i])))
    out.append(f'<div class="beat c ink faces" data-beat="faces"><div class="duo" aria-hidden="true"><div class="duo-l">{pic("taxi-wide", "")}</div><div class="duo-r">{pic("roof-logo-960", "")}</div></div><div class="b-copy"><h2 class="b-title">{lines("Two faces,", "one on each side.")}</h2><p class="b-text">A double-sided digital screen, seen at street level from both sides of the road. Each side can show the same advertisement or a different one.</p></div></div>')
    out.append(beat('figures', '', '', 'c', extra='<div class="figs"><p class="fig"><strong>' + lines('Up to 300') + '</strong><span>taxis in the launch fleet</span></p><p class="fig"><strong>' + lines('Launching soon') + '</strong></p></div>'))
    cards = ''.join(f'<li class="who-row card" data-row="{i}"><div class="who-pic">{pic(p, "", "(max-width:700px) 72vw, 30vw")}</div><h3 class="who-name">{n}</h3><p class="who-line">{l}</p></li>' for i, (n, l, p) in enumerate(WHO))
    out.append(f'<span class="story-at" id="who" aria-hidden="true"></span><div class="beat ink who-beat track" data-beat="who"><div class="b-copy"><h2 class="b-title who-title" id="who-h">{lines("For anyone who wants", "to be seen across the city.")}</h2></div><ul class="who-list cards">{cards}</ul></div>')
    timer = '<div class="how-timer ink" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30"/><circle class="t" cx="32" cy="32" r="30" pathLength="1"/></svg><span class="how-sec">10</span><span class="how-unit">seconds</span></div>'
    return ('<section class="story" id="story" data-concept="b" data-theme="light" aria-label="Move Media, the screen and how it works">\n'
        '  <div class="story-stage">\n    <div class="paper" aria-hidden="true"><div class="window"></div><div class="paper-deco"><div class="paper-dots"></div><p class="paper-run">Digital advertising on the move. Digital advertising on the move.</p><div class="paper-frame"><span class="pf-part">About</span><span class="pf-place">Move Media, Lebanon</span></div></div></div>\n    ' + '\n    '.join(out) + f'\n    {timer}\n  </div>\n</section>\n')

body = {'a': concept_a, 'b': concept_b}[CONCEPT]()
start = s.index('<section class="story"') if '<section class="story"' in s else s.index('<section class="taxi"')
end = s.index('<section class="contact')
s = s[:start] + body + '\n' + s[end:]
open(OUT, 'w').write(s)
print('wrote', OUT, len(body))
