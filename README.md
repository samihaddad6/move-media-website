# Move Media website, version 6

This branch, `v6`, holds version 6: the opening, the first screen, the menu, the contact section and the footer of
version 5, and a completely new middle of the page, told as one continuous story over the film. Version 5 is frozen on
the branch `v5-final` and version 4 on `v4-final`; neither is ever changed. Version 6 is online at
https://move-media-v6.onrender.com, and since 10 December 2026, with Sami's written approval ("put the round 4 version
as the main website"), it is also the main website, https://move-media.onrender.com (branch `main`). Sami chose concept B, "The window", on 9 December 2026; it is the home page
of version 6 (concept A of the concept round stays in the git history, commit e77b20f).

## How to go back to version 4, version 5, or an earlier round of version 6

Both earlier versions are saved for good on their own branches of this repository, and nothing is ever added to them:
version 4 on `v4-final` (commit b65925c) and version 5 on `v5-final` (commit 112aa93). Since 10 December 2026, the
first round of version 6 (concept B as built on 9 December, before the second round of changes) is also saved for good on
the branch `v6-round1` (commit 3a2630a), and the second round (as delivered on 10 December, before the third round of
changes) on the branch `v6-round2` (commit 5473ebe), and the third round (as delivered on 10 December, before the arcs and
the new pointer ideas of the fourth round) on the branch `v6-round3` (commit 92c892c). The sites
https://move-media-v4.onrender.com and https://move-media-v5.onrender.com still show versions 4 and 5. The main site
https://move-media.onrender.com shows version 6 (round 4) since 10 December 2026, and round 4 is also saved for good on
the branch `v6-round4`. Since 12 December 2026 the main site also has the header that comes down at the top of the
screen and the new Contact (the company name on the screen of the taxi); that version is saved for good on the branch
`v6-round5`, and the main site as it was just before it (10 December) on the branch `v6-main-10dec`.

To go back, you only need to write to Claude: "go back to version 4", "go back to version 5", "go back to version 6
round 1", "go back to version 6 round 2", "go back to version 6 round 3" or "go back to the main site of 10 December" (the branch `v6-main-10dec`, before the new header and Contact). Claude will then point every website that shows version 6 (move-media-v6, and the main site move-media if
version 6 has been merged into it) to the branch `v4-final`, `v5-final`, `v6-round1`, `v6-round2` or `v6-round3` in one step, wait for the new
deploy to finish, and confirm the result to you. Going back to a round of version 6 works exactly the same way as going
back to version 4 or 5: only the name of the branch changes.

If you ever want to do it yourself, it takes one minute:

1. Open https://dashboard.render.com and click the site that shows version 6 (move-media-v6, or the main site
   move-media if version 6 has been merged into it).
2. Open Settings, find Branch, and change it to `v4-final`, `v5-final`, `v6-round1`, `v6-round2` or `v6-round3`. Save.
3. Render rebuilds the site by itself. After about two minutes it shows the version you chose.

Nothing is lost: version 6 stays on its own branch `v6` and can be shown again the same way.

On your laptop, version 6 lives in "Claude outputs/Move-Media-website-v6". Versions 3, 4 and 5 stay in their own folders
there and are never changed.

---

# Version 5 notes (kept for reference)

This branch, `v5`, holds version 5: version 4 made easy, quick and pleasant to scroll. The opening, the first screen, the menu, Who it is for and the copy are those of version 4; the sections after the opening are much shorter, How it works is rebuilt as four rows over the film, Coverage is removed, and a soft pixel trail follows the mouse in the sky of the first screen. Version 4 is frozen on the branch `v4-final` and is never changed. Version 5 is online at https://move-media-v5.onrender.com and is not merged into `main` until Sami approves it in writing.

## How to go back to version 4

Version 4 is saved for good on the branch `v4-final` of this repository (commit b65925c, the state of 9 December 2026). Nothing is ever added to it. The site https://move-media-v4.onrender.com still shows version 4, and so does the main site https://move-media.onrender.com, until Sami decides otherwise.

To go back, you only need to write to Claude: "go back to version 4". Claude will then point every website that shows version 5 to the branch `v4-final` in one step, wait for the new deploy to finish, and confirm the result to you.

If you ever want to do it yourself, it takes one minute:

1. Open https://dashboard.render.com and click the site that shows version 5 (move-media-v5, or the main site move-media if version 5 has been merged into it).
2. Open Settings, find Branch, and change it to `v4-final`. Save.
3. Render rebuilds the site by itself. After about two minutes it shows version 4 again.

Nothing is lost: version 5 stays on its own branch `v5` and can be shown again the same way.

On your laptop, version 5 lives in "Claude outputs/Move-Media-website-v5". Version 4 stays in "Claude outputs/Move-Media-website-v4" and version 3 in "Claude outputs/Move-Media-website-v3"; neither is ever changed.

---

# Version 4 notes (kept for reference)

This branch, `v4`, holds version 4: direction A of the concept round (a camera on a slider moving through the depth of each photograph, chapters joined by focus pulls) with two moments of direction C (a cut on movement in the taxi chapter, and the match cut from the screen to a light in the city in How it works). Version 3 is frozen and is never changed.

## How version 4 works

- `src/gl/` is the film layer: one fixed WebGL2 canvas behind the page draws the opening, the taxi chapter, About (the coast road footage), How it works and the bookend. `gl.js` moves the camera through each photograph's depth map, draws the lens (depth of field), the live rooftop screen and the edit; `screen.js` draws what the screen shows from the master SVGs on the 10-second clock; `site.js` is the director that reads where each chapter is on the page.
- `src/media4/` holds the plates (graded photographs, retouched taxi roofs with the housing unlit), their depth maps and geometry and the coast footage.
- Without WebGL2, if the opening is not ready within about 3 seconds, or with reduced motion turned on, the page is the version 3 page. Add `?v3` to the address to see it on purpose.
- `concepts/` holds the three prototypes of the concept round (online at /concepts/).
- `tools/v4/` holds the picture pipeline and the recording tools; `tools/test_clicks.py` the click, keyboard and form checks.

## How to go back to version 3

Version 3 is saved for good on the branch `v3-final` of this repository. It is the exact last state of version 3 (commit fc7442d) and nothing is ever added to it. The site https://move-media-v3.onrender.com still shows version 3 and is never touched.

To go back, you only need to write to Claude: "go back to version 3". Claude will then point every website that shows version 4 (move-media-v4, and since 3 December 2026 also the main site move-media) to the branch `v3-final`, wait for the new deploy to finish and confirm the result to you.

If you ever want to do it yourself, it takes one minute:

1. Open https://dashboard.render.com and click the site that shows version 4 (move-media-v4, or the main site move-media).
2. Open Settings, find Branch, and change it from `v4` (or `main` for the main site) to `v3-final`. Save.
3. Render rebuilds the site by itself. After about two minutes it shows version 3 again.

Nothing is lost: version 4 stays on its own branch `v4` and can be shown again the same way. Version 2 is saved for good on the branch `v2-final`, and the main site can be pointed back to it in the same way.

On your laptop, version 3 stays in "Claude outputs/Move-Media-website-v3" and version 4 lives in "Claude outputs/Move-Media-website-v4".

---

# Version 3 notes (kept for reference)

A film and a photography book about the city: real photographs and footage of Beirut and Lebanon, with the Move Media rooftop screen composited onto real taxis. Built with Vite, GSAP (ScrollTrigger) and Lenis, as normal files with hashed names.

## Commands

```
npm install
npm run dev      # local preview at http://localhost:5173
npm run build    # writes dist/, the folder that is published
```

## Publishing on Render (static site)

- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Headers: `/assets/*` with `Cache-Control: public, max-age=31536000, immutable` (every file in it has a hashed name).

## Where things live

- `index.html` holds every word and picture of the page (it is written by `tools/gen_html.py`).
- `src/style.css` holds the whole design; `src/main.js` the loader, header, menu, form and video; `src/motion.js` the scroll scenes, loaded after the first screen.
- `src/img/` holds every picture in AVIF and WebP at two or three widths; `src/video/` the one 8-second loop.
- `tools/` holds the picture pipeline (compositing the screen onto real photographs, grading, encoding) and the test scripts (screenshots, Slow 4G measurement, frame rate).
- `CREDITS.md` lists the source and licence of every picture and video.

## Placeholders to fill in

- Launch fleet "Up to 300" (Coverage): shown without a placeholder mark; change it when the final number is known. The launch date reads "Launching soon" until a date is decided.
- Email address (menu, contact, footer, and `EMAIL` in `src/main.js` for the form).
- Phone or WhatsApp number, Instagram account.

## Where it is published

- GitHub: `main` holds version 4 since 3 December 2026 (merged with Sami's written approval), `v4` is where version 4 work happens, `v3` and `v3-final` hold version 3 (frozen), and `v2-final` holds version 2 (commit 61d4ac0, frozen).
- Render: `move-media` (main, version 4, the main site), `move-media-v3` (v3, version 3) and `move-media-v4` (v4, version 4), each built with `npm ci && npm run build`, publishing `dist`.
