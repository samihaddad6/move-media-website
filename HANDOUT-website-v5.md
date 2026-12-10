# Move Media website: handout for a new chat (version 5)

*Written on 3 December 2026 at the end of the version 4 build chat and kept up to date since; last checked against the live site on 9 December 2026 (state of commit 8c3742a, the straightened-coast opening of 7 December). Read all of this before changing anything on the website.*

*Started on 9 December 2026 from the version 4 handout (state of commit b65925c). Kept up to date after every round of version 5; the version 4 handout stays in the repository as HANDOUT-website-v4.md and in the project as claude/website-v4-handout.md. Read all of this before changing anything on the website.*

## 1. What this is

This is the website of Move Media, a Lebanese advertising company that puts double-sided digital LED screens on the roofs of taxis. The site only presents the company and explains how to contact it. It carries no prices, bundles, discounts or payment. The owner is Sami Haddad, who decides everything about the site.

Version 5 is version 4 made easy, quick and pleasant to scroll (brief: `claude/website-v5-prompt.md` in the project). The opening, the first screen, the menu, the header, the scroll cue, the brand, the facts and the copy stay as in version 4. After the opening the page is much shorter, How it works and Who it is for are rebuilt, and Coverage is removed. Version 4 is still the main website at https://move-media.onrender.com until Sami approves version 5 in writing.

## 2. Where everything is

| What | Where |
|---|---|
| Code | GitHub repository `samihaddad6/move-media-website`. Attach it with add_repo (push access), then `git clone --depth 1` and fetch the branch you need. |
| Version 5 | Branch `v5`, created from `v4-final`. All version 5 work happens here. **Do not merge `v5` into `main` until Sami approves it in writing.** |
| Version 4 (frozen) | Branch `v4-final` (commit b65925c, 9 December 2026). Never commit to `v4` or `v4-final` again. |
| Main | Branch `main`, still version 4 (same content as `v4-final`). |
| Version 3 and 2 (frozen) | `v3`, `v3-final` (fc7442d) and `v2-final` (61d4ac0). Never commit to them. |
| Live version 5 | https://move-media-v5.onrender.com (Render static site `move-media-v5`, id `srv-dccgtndbedkc73e61u50`, branch v5, auto-deploy on) |
| Main site | https://move-media.onrender.com (`srv-dc1pfvl9fdbs73bggfcg`, branch main). Shows version 4. Leave it alone. |
| Live version 4 | https://move-media-v4.onrender.com (`srv-dc5cevff3r2c73ec6hp0`, branch v4). Leave it alone. |
| Live version 3 | https://move-media-v3.onrender.com (`srv-dc3jnld9el5s738n26a0`). Never touch it. |
| Render workspace | `tea-dbb82gu1egvs73dlo1v0`. Pass it as `workspaceId` on every Render call. All sites build with `npm ci && npm run build` and publish `dist`. |
| Sami's laptop copy | `/Users/samihaddad/Downloads/Move-Media-logo-kit/Claude outputs/Move-Media-website-v5`. Never change `Move-Media-website-v4` or `Move-Media-website-v3`. |
| Brand kit | `/Users/samihaddad/Downloads/Move-Media-logo-kit` (master SVGs, usage guide) |
| Project docs | `claude/website-v5-prompt.md` (the brief), `claude/website-v5-handout.md` (this handout), and the version 4 prompt, handout and design note |

**Going back to version 4** must stay possible in one step. If Sami writes "go back to version 4", point every Render site that shows version 5 (`move-media-v5`, and `move-media` if v5 was merged) to the branch `v4-final`, deploy, wait for `live`, and confirm. The README explains the same steps for him in simple words. Going back to version 3 or 2 works the same way with `v3-final` or `v2-final`.

## 3. Rules Sami has set (do not break them)

**Content**
- Use only facts Sami has given. Invent no clients, numbers or claims, and add no prices.
- The rooftop screens in every picture show only Move Media content (the logo and symbol from the master SVGs), never invented brands.
- Write all copy in English, with no em dashes anywhere.
- Keep the version 3 story, the order of the sections and the copy unless Sami asks for a change.
- Add no descriptive captions under pictures.
- Name no regions as the coverage, and show no launch date (see section 6).

**Pictures**
- Use only images of Lebanon, with no imagery that is obviously somewhere else.
- No AI-generated city imagery, with one exception Sami asked for on 3 December 2026: the taxi on the corniche at night (his own AI image, treated to look less generated). Use no other AI imagery unless he asks.
- Never use the old Mercedes taxi photograph.
- The Beirut night photograph may only be cropped from the left, so the port always stays in the frame.

**Look**
- No bloom, neon, lens flares, particles, scanning or glitch effects. **One deliberate exception, asked for by Sami on 9 December 2026:** the pixel trail in the sky of the first screen (`src/sky.js`, after primero.com). It must stay calm and soft, like a cloud being drawn in dots, never sparks or glitches.
- Orange (#FF5A1F) appears only where a screen gives off light, and as the single accent colour.
- Brand: Ink #0B0B0C, white, Sunset Orange #FF5A1F, Inter Display. Never retype or alter the master SVGs.
- How it works no longer follows the version 2 system (lifted by the version 5 brief). **Who it is for stays exactly as in version 4** (Sami, 9 December 2026), except that the names of the closed rows are dimmed to 42 percent instead of 30 so they meet the 3:1 contrast for large text.

**Process**
- Never change the v3 folder, the v3 branches, the v3 site or `Move-Media-website-v3.html`.
- Never commit to `v4` or `v4-final`, and never change the v4 laptop folder or the v4 site.
- Coverage is removed in version 5 (brief, 9 December). Name no regions anywhere.
- Never change the `v2-final` branch.

## 4. How Sami likes to work

- Write formally and in plain words, with proper sentences and no jargon. Never use em dashes.
- When he must decide or do something technical, explain in simple words what it is, why it is needed and whether it is optional, with simple steps.
- When he asks how best to do something, answer the question rather than starting to build. Examples he gives are illustrations, not literal requests.
- He reviews on a MacBook Air (Apple M2) and **his usual browser is Chrome** (confirmed 3 December 2026). Check every change in his laptop's browser before telling him it is done.
- After each round, tell him briefly what changed, point by point, and give him the link.

## 5. What he has approved or rejected (so nothing gets undone)

| Date | Feedback | What was done (keep it) |
|---|---|---|
| 28 Nov | Concept round: chose direction A (a camera on a slider) with some moments of C | Built that way. See the design note. |
| 28 Nov | Pictures looked like "an old screen", not clear | Removed the moving grain, drew the canvas at full pixel ratio, sharpen only what is in focus, keep out-of-focus light smooth. **Never add grain back.** |
| 28 Nov | Loved the real coast road footage (sea, cars moving) | It is the background of About and a tile in Coverage. |
| 29 Nov | The coast clip showed only as a still in his browser | Re-encoded with faststart (1080p 7.8 MB, 720p 3.9 MB for phones and slow connections). The site retries play on the first touch, click, key or wheel. A still frame shows until the clip plays. |
| 29 Nov | Coverage pictures too small and too far out, movement too weak | Four larger pictures start close around the heading and fly far out while growing, over a 240vh sticky stage. **He said this is exactly what he wanted.** |
| 29 Nov | Menu too simple | A curtain panel slides down, the numbered links rise one by one, and a photo preview per link sits beside them on desktop. |
| 29 Nov | Step 3 of How it works passed in under a second | The section is now 700vh (640vh on phones), and step 3 holds on screen. |
| 29 Nov | The "Scroll down" cue should stay until the end | It stays fixed at the bottom middle, adapts its colour to light sections, hides at the very end and while the menu is open, and returns on scrolling up. |
| 29 Nov | The route line in step 4 was hard to see | It is now a warm orange line a few pixels wide, brightest near the moving light. |
| 29 Nov | Did not want the closing skyline blurred | The bookend has no lens blur. **Keep the ending sharp.** |
| 3 Dec | Asked for his taxi-on-the-corniche photo (AI-made) to replace the blurred taxi after the opening and to sit beside the contact form, with Move Media on the screen and a less AI look | Approved the treated picture ("very nice"): enlarged four times, master horizontal logo on black on the screen, old orange glare toned down, background lens blur, darker and calmer colour. It is the side shot (`side-plate-2400.jpg`, new `side-depth.png`, no live screen, `film.sideAt = [0.66, 0.4]`, focal `[0.62, 0.45]` or `[0.73, 0.4]` on phones, gentler push-in on phones), the contact picture (`contact-taxi-*`), and `taxi-wide-*`/`taxi-tall-*` (backup page, menu preview, Who it is for). On wide screens the first taxi caption sits at the lower left over the dark road. The treatment scripts and the 3744 px master are in `Move-Media-logo-kit/v4-sources/taxi-corniche` on his laptop. |
| 3 Dec | Open items decided (section 6) | Coverage reads "The fleet moves through Lebanon's busiest roads."; the figures read "Up to 300 / taxis in the launch fleet" and "Launching soon", with no placeholder marks. The figures sit higher (`.coverage .figures { bottom: clamp(116px, 15vh, 140px) }`) so they stay clear of the scroll cue. Version 4 merged into main; version 2 saved on `v2-final`. |
| 4 Dec | Opened the main site at night: pictures slow or missing, scrolling less smooth, the taxi part "skipped" and its text "too basic" | Cause: a first visit with an empty cache on a slower connection missed the 3 s limit and got the backup page, and the taxi chapter was skipped while its plates were still loading. Fixed: limit 6 s; loading order (opening, then side and roof 2400 plates, then coast still and clip, then the 3840 plates, then the page's other pictures two at a time; the Coverage clip only as Coverage comes near); the chapter waits for `film.taxiReady`, not the clip. Taxi chapter now 680vh: the corniche shot held about twice as long, titles set large (`clamp(40px, 5.6vw, 92px)`) with each line rising out of a mask as you scroll (`reveal()` in site.js), a left graduated filter (`scrimL`) behind them on wide screens, and the roof close-up framed higher (`roofTo`) so the second title sits below the screen. At 5 Mbit/s with no cache the opening is ready in 2.7 s and the taxi plates by 3.7 s. |
| 4 Dec | First menu upgrade (photos beside the links, letter roll) felt like the same menu; he did not want the photos, nor the 01 to 05 numbers, and asked for something genuinely different | Rebuilt: no photos, no numbers, no tagline. The panel grows as a circle out of the Menu button and closes back into it (`--cx`/`--cy` set on open). The chapters are full-width rows with hairlines that draw across, then the words rise. Pointing at a row lights it like a rooftop screen: an orange band slides in from the edge the pointer crossed (`.mq`, direction set in main.js) and the word runs past in ink between black master symbols (`symbol-black.svg`); it leaves through the edge the pointer crosses. Keyboard focus lights the row too; on touch the tapped row lights as the menu closes. (Approved and merged to main on 4 December, see the next row.) |
| 4 Dec | Approved the second menu ("very nice"); asked for a more breathtaking hero; picked options A and D from four mockups and asked to scroll through both | Menu merged to main. **Hero previews on the v4 link only:** `?hero=a` ("on the move." rises from behind the horizon on load and sinks behind the city with the scroll; drawn in the photo shader at the depth of the sky, `uWords`, with the traced horizon `city-front.png` / `city-tall-front.png` in front; hero 210svh) and `?hero=d` (black frame with MOVE cut out, Beirut inside; the camera flies into the ring of the O while the city zooms out, then the headline rises; composite shader `uKnock`; hero 260svh; on phones the words stack: "on the / move." and "MO / VE"). (Superseded: he asked to combine them, see the next rows.) |
| 4 Dec | Asked to merge the two: D's window as an opening that plays by itself (no scrolling, slower), then A's words rise and stay | `?hero=ad`: after the loader, MOVE holds about 1 s, the camera flies into the ring of the O over about 4.6 s (scale to 60, eased), the black frame lets go at about 4.3 to 4.9 s, and the words rise from 4.4 s over 2.4 s; then A's behaviour (sinking with the scroll). `film.animUntil` keeps the film redrawing every frame until the opening has finished. |
| 4 Dec | Very satisfied with the combined opening; asked to remove the sound completely and put everything on main | The combined opening (D's window playing by itself, then A's words) is now the only opening with the film: the `?hero` parameter and the A-only and D-only drafts are removed (`hero = 'ad'` in site.js; the DOM headline stays for screen readers and for the backup page). **The sound is gone**: no Sound button, no script, no `night-bed.mp3`, no sound credits; the keyboard order is skip link, logo, Menu, Contact. **Do not add sound back.** Merged to main. |
| 4 Dec | On his phone: the opening (MOVE, then the Beirut photo and "on the move") was blurry, and the four-picture Coverage spread was badly placed | Cause of the blur: every touch device was treated as a weak GPU, so the film drew at 1.25 x 0.6 = 0.75 of the CSS pixels (293 px wide on an iPhone). Now only genuinely weak chips (old Intel, older Mali and Adreno, PowerVR, software renderers) get the light film; phones draw at up to 2x (780 x 1688 on an iPhone); the adaptive quality still steps down to 0.8 if frames run long. `?strong` forces full quality for tests. The horizon traces (`city-front.png`, `city-tall-front.png`) are redrawn smooth (strong median and Gaussian smoothing, a one-pixel soft edge) and read at the depth of the sky, so the words meet the horizon cleanly. Coverage spread on phones (700 px and below) only: four equal squares, mirrored, two above and two below the title, drifting apart symmetrically (`PHONE` vectors in motion.js); the desktop spread is unchanged. |
| 4 Dec | Screenshot from his iPhone (browser opened from the Claude app, about 395 x 666): still a little soft, and "Digital advertising" ran into the logo and Menu | The film may now draw at up to 3x (`dprMax` 3 for capable chips), and the MOVE frame canvas at up to 3x. On phones the opening keeps the top of the picture (city `focal` `[0.5, 0.12]`), so the horizon sits lower on short screens, and the words shrink a little when needed so the whole block stays below the bar (`limit` in `drawWords`). Checked at 395 x 666, 390 x 844 and 360 x 640. |
| 7 Dec | The words looked as if they stood behind the sea, and were cut roughly along the horizon; he asked for them in front of the sea and behind the city, as if coming out of the sea | The words now stand in the water: the sea is behind them, the buildings and the port in front of them, and below a waterline they are under the surface, so they rise out of the sea and sink back into it on scroll. They meet the water softly and leave a faint, rippled reflection. The masks of what stands in front (`city-front.png` 2560 wide, `city-tall-front.png`) now trace the real outline of the city, made with `tools/citymask.py` (the buildings are darker than the water in each column). The waterline is `water` in `prepare()` (0.466 wide, 0.472 phone). The full stop after "move" is no longer drawn (it was always hidden under the horizon). |
| 7 Dec (2) | He liked how "on" rises from behind the buildings and wanted all the words like that; asked to tilt the photo so the line between the city and the sea is straight | That line is not one slope (level on the left, dropping through the middle, level at the port), so a tilt could not straighten it and would have tilted the horizon. Instead each column of the wide picture below the horizon is stretched or squeezed a little so the top of the city lies at one height (`tools/flatten_coast.py`, with `tools/sky.py`); the sky and the horizon are untouched. Applied to `city-3840.jpg`, `city-2560.jpg` and `city-depth.png`; `city-front.png` traced again; the port point of How it works step 3 moved with it (`portAt` y 0.4748). Waterline 0.474 wide. On phones the picture shows only the port, whose line was already level: the waterline is now at the pier (0.506), so the cranes and lights stand in front of the words. |
| 7 Dec (3) | The crane change (cranes in front of the V and the E, lights glowing over the words) did not work out; he asked to go back to the previous version | Reverted (`git revert b23b475`): the opening is again exactly as on 7 Dec (2). The crane attempt stays in the history if it is wanted again. |

## 6. Open items: Sami's decisions (3 December 2026)

1. **Coverage text.** Applied. The text reads "The fleet moves through Lebanon's busiest roads." Name no regions anywhere on the site as the coverage. Area-based advertising is still undecided, so do not mention it.
2. **Launch date.** Applied. The figure reads "Launching soon". Show no date anywhere until Sami gives one.
3. **Fleet size.** Applied. "Up to 300 taxis in the launch fleet", with the placeholder mark removed. Sami will give the final number later (the plan is 200 to 300); change it only then.
4. **Contact details.** Still placeholders, by Sami's choice: email, phone or WhatsApp, and Instagram in the menu, Contact and the footer, and `EMAIL` in `src/main.js` (currently `contact@example.com`, which the contact form uses). Replace them only when Sami gives the real details.
5. **Merge v4 into main.** Done on 3 December 2026 with Sami's written approval (merge commit c30f22b, main site deployed and checked).

## 7. How the site is built

**Stack:** Vite 6 (multi-page: `index.html` plus `concepts/*.html`), GSAP 3.13 (ScrollTrigger, SplitText), Lenis 1.3 driven by the GSAP ticker (native scrolling on touch), and WebGL2.

**Important: edit `index.html` directly.** `tools/gen_html.py` is out of date (it predates the v4 menu, Coverage and other changes) and reads files that no longer exist. Never run it.

**The film layer** is one fixed WebGL2 canvas (`canvas.film`) behind the page.
- The hero, taxi, about, how and foot sections are transparent and show the canvas.
- The close ("Up close"), why, coverage, who and contact sections are opaque DOM sections that slide over it.
- The page falls back to version 3 without WebGL2, with reduced motion turned on, with `?v3` in the address, or when the opening is not ready within about 6 seconds (raised from 3 on 4 December 2026).

**Files**

| File | What it holds |
|---|---|
| `src/gl/gl.js` | Stage and shots. Depth-map parallax raymarch (22 steps, or 12 on weak hardware), depth of field gathered with mip prefiltering (half resolution when the whole frame is soft), the live LED screen (384×68 LEDs, halation, roof reflection), the route line in step 4 (`route()`), the composite with screen-fixed scrims, and `FilmShot` (video texture with a poster until the clip is live). |
| `src/gl/site.js` | The director. `prepare()` loads the plates: the 2560 or tall opening plate first, the 3840 swapped in later. `run()` maps scroll position to zones: opening, taxi (focus pull, side shot, cut to the roof push-in), about (focus pull to the coast clip), how (step 1 row wipe, step 2 loop, step 3 push-in and match cut, step 4 route), and bookend (pull back, sharp). Adaptive quality, scrim levels, and the video play logic. |
| `src/sky.js` | Version 5: the pixel trail in the sky of the first screen and its mask (see the log, 9 December). |
| `src/how-state.js` | Version 5: which step of How it works is showing, shared by `motion.js` and `site.js`. |
| `tools/v5/` | Version 5: `measure.py` (section lengths), `stills.py`, `record.py` and `compose.sh` (concept recordings on a simulated clock), `loadtime.py`. |
| `src/gl/screen.js` | What the rooftop screen shows, on the 10-second clock. |
| `src/motion.js` | GSAP scenes. The film flag skips the v3 scenes that the canvas replaces. Includes heading reveals, the How it works timer and the Coverage spread (`.k` tiles, `data-k` direction, `data-ks` strength). |
| `src/main.js` | Loader, header and cue theme watching, the scroll cue end state, the menu (open and close, focus trap, Escape, the lit rows), the contact form, and lazy image warm-up after load. |
| `src/style.css` | The whole design. `.gl` rules apply only in film mode. Section heights (version 5): hero 210svh (`.gl.hero-a .hero`), taxi 240vh (220vh on phones), about 140vh, How it works in normal flow (four rows of 46vh). |
| `src/media4/` | Plates and depth maps, the geo JSONs, `city-front.png` and `city-tall-front.png` (masks of what stands in front of the opening's words: the outline of the city and the port, made with `tools/citymask.py`), `symbol-black.svg` (menu band), `coast-highway-1080.mp4`, `coast-highway-720.mp4`, `coast-poster.jpg`, and the logo and symbol SVGs. |
| `src/img/` | Version 3 pictures (AVIF and WebP), used by the opaque sections and the fallback. |
| `tools/citymask.py`, `tools/flatten_coast.py`, `tools/sky.py` | The opening's picture work (7 December): `flatten_coast.py` straightens the line between the city and the sea in the wide picture (run it on the originals, which are in git history before 7 December and on the laptop in `Move-Media-logo-kit/v4-sources/city-before-straightening`); `citymask.py` traces the outline of the city: `python3 tools/citymask.py src/media4/city-3840.jpg src/media4/city-front.png 2560 0.397` and `python3 tools/citymask.py src/media4/city-tall-1200.jpg src/media4/city-tall-front.png 1200 0.387`. |
| `CREDITS.md` | The source and licence of every picture and clip. Add to it for any new media. |
| `DESIGN-NOTE-v4.md` | Design decisions. It is mirrored in the project as `claude/website-v4-design-note.md`; keep both the same. |
| `HANDOUT-website-v4.md` | This handout. It is mirrored in the project as `claude/website-v4-handout.md`; keep both the same. |

**Debug hooks in the browser console**
- `window.__mmCost(y)`: real GPU cost of a frame at scroll position y, in milliseconds.
- `window.__mmVideo()`: state of the coast clip (file, ready, paused, time, buffered, error).
- `?v3` forces the version 3 page.

**Measured performance:** every scene draws in 3 to 15.5 ms on Sami's M2 at 2880×1800. The opening is ready in about 1.5 s at 10 Mbit/s and about 2 s on his connection. Keep it under the 16.7 ms frame budget, and keep the site light for slow Lebanese connections.

## 8. Workflow and gotchas

**Build and test**
- `npm ci`, then `npx vite build`.
- Run `python3 tools/test_clicks.py` (desktop) and `python3 tools/test_clicks.py m` (phone). There are 34 checks, and all must pass. They use Google Chrome with SwiftShader WebGL.
- To capture stills, write a short Playwright script: open the page in `npx vite preview`, scroll with mouse wheel steps (not a single `scrollTo`, which the scroll scenes may not follow), wait, then take a screenshot. Select the Coverage picture with `.coverage [data-grow]`: the first `[data-grow]` on the page belongs to About and is hidden in film mode.
- For local previews with video, use `npx vite preview`. Python's `http.server` does not support range requests, so videos stall on it.

**Publish**
1. Commit on `v4`.
2. Push with `git -c push.negotiate=true push origin v4`. Pushing tags is refused (403), so use branches.
3. Bring `main` up to date: since main already contains the v4 history, `git checkout main && git merge v4` (or push `v4` to `main` when main has nothing of its own) and push main the same way.
4. Trigger both deploys yourself with `mcp__Render__trigger_deploy`: `srv-dc5cevff3r2c73ec6hp0` (v4) and `srv-dc1pfvl9fdbs73bggfcg` (main), workspace `tea-dbb82gu1egvs73dlo1v0`. Automatic deploys have not fired reliably.
5. Wait until `get_deploy` reports `live`, usually in under a minute.
6. Note that the cloud workspace cannot open onrender.com, so check the live site in the laptop's browser.

**Check on Sami's laptop**
- Use the built-in browser (`mcp__remote-devices__Claude_Browser__*`). It runs on Chrome's engine, like Sami's own browser.
- When the browser pane is hidden, the page is throttled, the scroll scenes stop updating, and the film layer may not start in time (the page then shows the version 3 fallback). In that state, check text and structure with JavaScript or `get_page_text`, and do layout checks locally with Playwright and Chrome; ask Sami to show the pane (Cmd+Shift+B) when a visual check on his machine matters. Use `__mmCost` for real timings.
- The laptop sometimes goes offline. If it does, say so and continue with what does not need it.

**Copy changes to the laptop folder**
- `device_commit_files` with `force: true` overwrites existing files. Each staged file must be 25 MB or less, so split large archives into parts of about 20 MB.
- Before overwriting, compare the laptop file's checksum with the previous commit, so that no edit of Sami's is lost.
- Deleting is not allowed by default. Put transfer files in a `_to_delete` subfolder and tell Sami he can remove it.
- Before running `tar --overwrite`, run `chmod -R u+w src public`, because some files there are read-only.
- The connected folders may change between sessions. Check `get_device_info` first.

**Technical pitfalls already met**
- Never bind a texture that is also the render target (WebGL feedback loop). The LED sampler always gets a safe texture.
- Regenerate mips whenever the depth-of-field radius is above 4.
- Headline line masks need `padding: 0.16em` so descenders are not cut.
- Keep bottom text clear of the scroll cue (fixed 28px from the bottom, about 70px tall): text on narrower windows (1280px and below) and phones sits higher, and the Coverage figures sit at least 116px from the bottom.
- Videos must be encoded with `-movflags +faststart`, so the browser can start playing before the whole file arrives.

**Design tools assessed on 3 December 2026** (Sami asked whether 21st, Unslop, Hairline, Astryx and Hallmark could make the site more striking): Astryx and 21st supply React component templates and do not fit this hand-built Vite and WebGL site; Hairline draws isometric line figures, a different visual language from the photographic film; Hallmark's audit mostly contradicts approved choices (labels above headings, white text, the v2 system) and its real finding was small (the Who it is for lines now stay visible without JavaScript); Unslop found the copy plain, noting only that "all day" and "across the city" repeat (copy left unchanged by the rule above). None of them was judged able to make the site more striking, so the design was left as it is.

**Commits** end with the attribution lines the session gives.

## 9. Version 5: easy scrolling (the rules of the brief)

- The page always answers the scroll; nothing feels stuck, captured or slowed down.
- No section pinned for more than about 150vh, except the taxi chapter (up to about 250vh).
- Most motion plays by itself in 0.6 to 1.2 s as a section enters; scroll-tied motion only for short, small moves.
- Transitions between chapters take less than one screen of scrolling.
- The stretch from the end of the first screen to the contact form must be at least 50 percent shorter than version 4.
- One Lenis instance on the GSAP ticker, tuned light and immediate; native scrolling on touch; no snapping.
- Headlines and short text readable as soon as their section is on screen.

**Version 4 measured on 9 December 2026** (local build, Chrome, film mode), from the end of the first screen to the top of Contact:

| Section | 1440 x 900 | 390 x 844 |
|---|---|---|
| Taxi chapter | 680vh | 680vh |
| About | 300vh | 300vh |
| How it works | 700vh | 640vh |
| Up close | 207vh | 215vh |
| Why taxi tops | 345vh | 260vh |
| Coverage | 410vh | 410vh |
| Who it is for | 229vh | 259vh |
| **Stretch to Contact** | **25,846 px (28.7 screens)** | **23,331 px (27.6 screens)** |

Version 5 must stay under 12,923 px at 1440 x 900 and under 11,666 px at 390 x 844. The measuring script is `tools/v5/measure.py`.

## 10. Version 5 log

| Date | Round | What was done |
|---|---|---|
| 9 Dec | Setup | `v4-final` frozen from `v4` (b65925c); `v5` created from it; Render site `move-media-v5` created; README section "How to go back to version 4"; this handout started; laptop folder `Move-Media-website-v5` created. |
| 9 Dec | Research | Built-in browser at 1440 x 900: Apple AirPods Pro (32 screens, one pinned scene of 250vh, videos that play on entry), Rivian R2 (two short pinned stages where a picture grows to full bleed, sideways galleries), Polestar 4 (dark held stills about two screens each), A24 (full-bleed stills with huge titles sliding over one another at normal speed). None uses scroll snapping or long scrubs. 21st references: Scroll 01, Sticky Content Wrapper and Sticky Scroll Reveal (a picture that stays and changes while steps scroll past); Hover Expand, Elastic Gallery and Tailwind Image Accordion (a row of pictures where one opens). |
| 9 Dec | Concept round | Prototyped in the real site on `v5`, switched with `?dir=a`, `?dir=b` or `?dir=c` (default a). Shared by all three: Coverage removed (section, menu and footer links, scripts, `jounieh` and `beirut-aerial` pictures); the figures "Up to 300 / taxis in the launch fleet" and "Launching soon" close Why taxi tops; Lenis `lerp: 0.16`; Up close and Why tightened; pictures in Up close and the contact picture develop in about a second as they arrive; the route line in Why draws itself in time. In `site.js`, `beat()` plays a move in time once the scroll passes its point (and back when the visitor scrolls back); `howState.step` (`src/how-state.js`) tells the film which step of How it works is showing. Recordings: `tools/v5/record.py` (simulated clock, frame-exact) and `tools/v5/compose.sh`. |
| 9 Dec | Concept results | Recordings (in the laptop folder `Move-Media-website-v5/concept-round`), version 4 beside each direction at 0.75 screens per second. Contact reached (desktop / phone): version 4 42.6 s / 41.2 s; A 20.8 s / 20.7 s; B 18.8 s / 18.2 s; C 17.8 s / 17.6 s. Stretch to Contact at 1440 x 900: version 4 25,846 px; A 11,140 px (57% shorter); B 9,852 px (62%); C 9,095 px (65%). Found on the laptop: How it works costs about 305 ms the first time it draws (to prepare in advance in the build). Waiting for Sami's choice. |
| 9 Dec | Choice | Sami chose direction A ("none of them really made me say wow, so if you can do better, do better"), asked to keep Who it is for as it was, and sent `claude/sky-trail-prompt.md` (the pixel trail) to run alongside. Plan: `docs/superpowers/plans/2026-12-09-v5-build.md`. |
| 9 Dec | Build | The `?dir` switch and directions B and C removed. Who it is for: version 4 markup, styles and `setupWho()` back (names of closed rows at 42 percent). **Three new moments:** (1) at the end of How it works the camera follows the travelling light and the lens lets it go soft (beat `out` in `site.js`, `routeHead()` finds the light), then a cut to the LED pixels full screen, which settle into their place in Up close; (2) the taxi on the corniche fills the screen as Contact arrives and settles beside the form (both with `settle()` in `motion.js`: decoded in advance, transform and clip-path only, framed exactly as object-fit: cover, played once); (3) each step number of How it works rolls into place (`roller()`). Shots are drawn once out of sight after the opening (`warmStep()`), so the first sight of How it works no longer costs about 0.3 s. Step 3 and 4 moves shortened to 1.3 s and 2.0 s. The scroll cue now steps aside while words pass under it (`.veiled`, checked five times a second), so it never covers text. Version 3 page: How it works 320vh (300vh on phones); its step buttons work. |
| 9 Dec | Sky trail | `src/sky.js`: 4 px cells, a Gaussian brush (radius 40 px, sigma 14 px) along the mouse path, more intensity where the mouse moves faster (capped), decay 0.94 per 60 Hz frame, 8 x 8 Bayer dither, three tones from the dusk sky (rgba(176,202,212,.5), rgba(204,219,228,.66), rgba(242,240,234,.78)), squares 1 px smaller than their cells. Drawn only above the line where the sea meets the sky (`film.skyTop` 0.397 wide, 0.387 tall; the city outline of `city-front.png` never rises above it, see `tools/citymask.py`), mapped exactly as the film frames the picture (gl.js `cover()` and the zoom, with the drift), never over the words (the film's own words canvas, `film.wordsCanvas`, blurred into a blocked map) and never under the header. Only after the opening and only at the very top; scrolling stops new pixels; only the box holding the trail is redrawn; the loop stops when empty; the canvas is released after 3 s without movement. Drift: at most 14 px across and 8 px up or down, 6 percent of the remaining distance per frame, inside the city camera (`cam.shift`, added to `uZoomTo` in gl.js), so the picture, the words and the city move together; back to rest when the mouse leaves. Off on touch, with reduced motion and on the version 3 page. `SKY_FOOT = false` in `sky.js` is the switched-off option for the closing skyline. |
| 9 Dec | Tests | `tools/test_clicks.py` updated (Coverage gone, Who it is for and How it works links, no picture left full screen, no text overlapping text from top to footer, trail aria-hidden and absent on phones; optional size argument such as `1920x1080`): 36/36 at 1024 x 768, 375 x 812, 1440 x 900 and 1920 x 1080. Impeccable detector on the built page: no findings at 1280 x 800 or 390 x 844. Reduced motion: version 3 page, no trail, no full-screen picture, all headings visible. |
| 9 Dec | Measurements | Stretch from the end of the first screen to Contact: 1440 x 900 12,141 px (version 4 25,846 px, 53 percent shorter); 390 x 844 11,290 px (version 4 23,331 px, 52 percent shorter). Sections (1440 x 900): taxi 240vh, About 140vh, How it works 247vh in normal scrolling (no pin), Up close 178vh, Why taxi tops 315vh (with the figures), Who it is for 229vh. Contact reached at 0.75 screens per second about 21 s after the opening (version 4 about 43 s). Loading with an empty cache (`tools/v5/loadtime.py`): the opening is ready at 1.3 s at 10 Mbit/s and 2.6 s at 5 Mbit/s. Film cost on the M2 (`__mmCost`, laptop, 9 December): 2 to 9 ms per frame in every chapter, at most 28 ms the first time a chapter is drawn (was 305 ms). A live frame-rate run needs the browser pane visible (it is throttled to 1 frame per second when hidden). |
