# Move Media website: handout for a new chat (version 6)

*Updated on 10 December 2026: round 4 approved and made the main website (section 18). Started on 9 December 2026 from the version 5 handout (state of commit 112aa93, frozen on `v5-final`). Kept up to date after every round of version 6; the version 5 handout stays in the repository as HANDOUT-website-v5.md and in the project as claude/website-v5-handout.md. Read all of this before changing anything on the website. Where this handout and the version 6 brief (`claude/website-v6-prompt.md`) disagree, the brief wins.*

## 1. What this is

This is the website of Move Media, a Lebanese advertising company that puts double-sided digital LED screens on the roofs of taxis. The site only presents the company and explains how to contact it. It carries no prices, bundles, discounts or payment. The owner is Sami Haddad, who decides everything about the site.

Version 6 keeps the loading screen, the opening (MOVE, the flight into the O, the words rising out of the sea, as approved on 7 December), the first screen, the menu of 4 December, the header, the scroll cue, Contact and the footer. It adds a new reveal to the menu (the lit rows are discovered under the mouse, after the home page of landonorris.com) and replaces the whole middle of the page with one continuous story told over the film. Version 4 is still the main website at https://move-media.onrender.com until Sami approves version 6 in writing.

## 2. Where everything is

| What | Where |
|---|---|
| Code | GitHub repository `samihaddad6/move-media-website`. Attach it with add_repo (push access), then `git clone --depth 1 -b v6`. |
| Version 6 | Branch `v6`, created from `v5-final`. All version 6 work happens here. **Do not merge `v6` into `main` until Sami approves it in writing.** |
| Version 6 round 4 (frozen) | Branch `v6-round4` (commit 252e093, 10 December 2026): round 4 as approved, with the pointer study still in it. Never commit to it. |
| Version 6 round 3 (frozen) | Branch `v6-round3` (commit 92c892c, 10 December 2026): round 3 as delivered, before round 4. Never commit to it. |
| Version 6 round 2 (frozen) | Branch `v6-round2` (commit 5473ebe, 10 December 2026): round 2 as delivered, before round 3. Never commit to it. |
| Version 6 round 1 (frozen) | Branch `v6-round1` (commit 3a2630a, 10 December 2026): concept B as built on 9 December, before round 2. Never commit to it. |
| Version 5 (frozen) | Branch `v5-final` (commit 112aa93, 9 December 2026). Never commit to `v5` or `v5-final` again. |
| Version 4 (frozen) | Branch `v4-final` (commit b65925c). Never commit to `v4` or `v4-final` again. |
| Main | Branch `main`: version 6 round 4 since 10 December 2026 (merged with Sami's written approval). |
| Version 3 and 2 (frozen) | `v3`, `v3-final` (fc7442d) and `v2-final` (61d4ac0). Never commit to them. |
| Live version 6 | https://move-media-v6.onrender.com (Render static site `move-media-v6`, id `srv-dcciqos0916s73ftmf10`, branch v6, auto-deploy on, but it has not fired: trigger deploys yourself with `trigger_deploy`). Concept B is the home page; concept A of the concept round is only in git (commit e77b20f). |
| Live version 5 | https://move-media-v5.onrender.com (`srv-dccgtndbedkc73e61u50`, branch v5). Leave it alone. |
| Main site | https://move-media.onrender.com (`srv-dc1pfvl9fdbs73bggfcg`, branch main). Shows version 4. Leave it alone. |
| Live version 4 | https://move-media-v4.onrender.com (`srv-dc5cevff3r2c73ec6hp0`). Leave it alone. |
| Live version 3 | https://move-media-v3.onrender.com (`srv-dc3jnld9el5s738n26a0`). Never touch it. |
| Render workspace | `tea-dbb82gu1egvs73dlo1v0`. Pass it as `workspaceId` on every Render call. All sites build with `npm ci && npm run build` and publish `dist`. |
| Sami's laptop copy | `/Users/samihaddad/Downloads/Move-Media-logo-kit/Claude outputs/Move-Media-website-v6` (the concept round recordings in its `concept-round` folder). Never change the folders of earlier versions. |
| Brand kit and sources | `/Users/samihaddad/Downloads/Move-Media-logo-kit` (master SVGs; `v4-sources/raw` holds the Pexels clips downloaded with permission on 28 November, two of which version 6 uses) |
| Project docs | `claude/website-v6-prompt.md` (the brief), `claude/website-v6-handout.md` (this handout), and the version 5 and 4 handouts |

**Going back to version 4, version 5 or version 6 round 1** must stay possible in one step. If Sami writes "go back to version 4", "go back to version 5" or "go back to version 6 round 1" (or "round 2", "round 3"), point every Render site that shows version 6 (`move-media-v6`, and `move-media` if v6 was merged) to `v4-final`, `v5-final`, `v6-round1`, `v6-round2` or `v6-round3`, deploy, wait for `live`, and confirm. The README explains the same steps for him in simple words.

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
- No bloom, neon, lens flares, light beams, particles, glowing outlines, scanning or glitch effects, and nothing that looks like science fiction or a video game. Every screen should look like a still from a film and every movement like a real camera. (The version 5 pixel trail in the sky was removed in version 6 at Sami's request: it came from a prompt that misunderstood what he wanted.)
- Orange (#FF5A1F) appears only where a screen gives off light, and as the single accent colour.
- Brand: Ink #0B0B0C, white, Sunset Orange #FF5A1F, Inter Display. Never retype or alter the master SVGs.
- Version 6 brief: the whole middle of the page (from the end of the first screen to Contact) may be redesigned, Who it is for included. The content and the facts stay; the copy may be rewritten into one story, but every new or changed sentence is shown to Sami.

**Process**
- Never change the v3 folder, the v3 branches, the v3 site or `Move-Media-website-v3.html`.
- Never commit to `v4` or `v4-final`, and never change the v4 laptop folder or the v4 site.
- Coverage is removed (version 5 brief) and stays removed. Name no regions anywhere.
- Never commit to `v5` or `v5-final`, and never change the v5 laptop folder or the v5 site.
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
| `src/main.js` | Loader, header (hides on scroll down, comes down when the mouse nears the top, section 19) and cue theme watching, the scroll cue end state, the menu (open and close, focus trap, Escape, the lit rows), the contact form, and lazy image warm-up after load. |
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

## 9. Version 6: what the brief asks (summary)

- The middle of the page is one story in one big page or two or three acts, with no hard edges inside an act and at most one strong transition between acts.
- The page always answers the scroll: every turn of the wheel moves something visibly; nothing is held, captured or skipped. No long pinned holds where scrolling changes nothing; no moves that play by themselves after the visitor has scrolled past them.
- At an ordinary pace every line of text stays readable for at least about two seconds, and every important picture or move is seen in full.
- Length: shorter than version 4 (28.7 screens from the end of the first screen to Contact), roughly 14 to 20 screens.
- At least three breathtaking moments, built from real camera moves, real photographs and footage of Lebanon, and the live rooftop screen.
- Menu: the lit rows are discovered under the mouse (see section 10).

## 10. How version 6 is built

**The story.** `index.html` (concept B, "The window", since the build of 9 December) holds the middle of the page as one `section.story` with a sticky `.story-stage` inside it, `(len + 1)` screens tall. Each part of the story is a `.beat` (`data-beat`), placed on the scroll in screens from the top of the story by `src/story-def.js` (`CONCEPTS.b`: `len`, `beats`, `anchors`, `timer`, `parts`). `src/story.js` reads the scroll every frame (called from the film's loop in `gl/site.js`): a beat's lines rise out of their masks in about 0.9 s as the visitor reaches it (in time, so no line is left half way), the beat drifts a little with every turn of the wheel, and leaves in about 0.4 s when the visitor passes it. The anchors `#about`, `#how` and `#who` are moved out of the stage and placed on the scroll at `anchors`. `src/story-b.js` adds concept B's own page moves (the white paper and its window, the statement lit word by word, the drifting photographs, the two faces, the sideways cards). Without the film (the version 3 page, reduced motion) the story is a normal page of pictures and words in the same order (`html:not(.gl)` rules).

**The markup** of the story is written by `tools/v6/story_html.py b` (it replaces everything between the hero and Contact; the pictures come from `tools/v6/pictures-v5.html`, the picture markup of version 5). Edit the copy there and run it again; do not hand-edit the generated story in the HTML.

**The film.** `src/gl/site.js` keeps the opening exactly as on 7 December (the sky trail and the drift are gone) and hands the story to `src/gl/film-b.js` (`filmB`), which reads the same position `s` (screens into the story) and the same beat numbers. New in `gl.js`: the fleet (`uFleet[24]`, small warm lights of other screens in the city, lit one after another), and unlit LEDs drawn as faint dark-grey dots so the screen looks real close up. The footage (`film.clips`) is fetched only when the visitor nears it (`film.want`: 1 fetch, 2 play) and plays only while seen. The one clip is `traffic-day-*` (Beirut traffic by day, Pexels 5681670, Herve Piglowski), graded and cut to 9 seconds (1080p 4.0 MB, 720p 2.1 MB), behind the figures. (The bay clip of concept A was removed with it.)

**The menu (round 3).** The trail under the mouse of rounds 1 and 2 is gone at Sami's request (10 December): with a mouse, pointing at a row lights it as on 4 December, an orange band sliding in from the edge the pointer crossed with the word running past in ink between black symbols, and leaving through the edge it crosses (`main.js`, as in `v5-final`). `src/menu-reveal.js` is deleted (it stays in the history on `v6-round2`); `src/brush.js` remains for the white-page reveal. Touch screens, keyboard focus and reduced motion are unchanged.

**The printed paper (build, 9 December).** Sami found the white pages a bit empty and asked for no picture behind them. The white is the window's own shadow (`.window`, `box-shadow: 0 0 0 300vmax #fff`); over it lies `.paper-deco`, clipped with `path(evenodd, ...)` so it stops at the edge of the window: `.paper-dots` (a matrix of unlit dots, 14 px pitch, ink at 8.5 percent, moving at a third of the scroll, like the face of the screen when it is off), `.paper-run` ("Digital advertising on the move." written twice, 23vw, ink at 4.5 percent, travelling sideways at 0.45 of the scroll, looping without a seam), and `.paper-frame` (the running foot: the part of the story on the left, "Move Media, Lebanon" on the right, each over a hairline, leaving the middle to the scroll cue). `paperAt(def, s)` in `story-b.js` says when the paper is up and where the window is; the film uses it too.

**The figures (build, 9 December).** After "Two faces" the screen-shaped window opens once more in the paper, onto the traffic of Beirut by day, and grows to the whole frame; "Up to 300 / taxis in the launch fleet" and "Launching soon" stand in white over the dimmed footage; the paper rises again for Who it is for.

**Tools.** `tools/v6/stills.py out W H page s1 s2 ...` (frame-exact stills at story positions, capture mode); `tools/v6/record.py dist page desktop|phone out fps` (frame-exact recordings at 0.75 screens a second, from the version 5 tool); `tools/v6/story_html.py`.

## 11. Version 6 log

| Date | Round | What was done |
|---|---|---|
| 9 Dec | Setup | `v5-final` frozen from `v5` (112aa93); `v6` created from it; Render site `move-media-v6` (`srv-dcciqos0916s73ftmf10`); README section "How to go back to version 4 or 5"; this handout; laptop folder `Move-Media-website-v6`. |
| 9 Dec | Removed | The pixel trail in the sky (`src/sky.js`, its canvas, styles and option for the closing section), the drift of the picture against the mouse, the version 5 middle (taxi chapter, About, How it works rows, beats that play by themselves, the settle cuts into Up close and Contact, the rolling numbers), `src/how-state.js`. Kept: shots drawn once out of sight after the opening (`warmStep`), the scroll cue that steps aside for words, the click checks (to be updated after the choice). |
| 9 Dec | Research | landonorris.com at 1440 x 900 and 390 x 844 (see section 12), then igloo.inc, Apple Vision Pro and lusion.co. |
| 9 Dec | Concept round | Concept A ("One shot") at `/` and concept B ("The window") at `/b.html`, both inside the real site with the real film, photographs and live screen; the menu reveal built once for both (checked on Sami's laptop: the trail uncovers the lit rows and closes behind the mouse). A part that is leaving is gone before the next one rises in its place (no words over words). All menu and footer links land at the top of their part on both concepts (live site, laptop). |
| 9 Dec | Concept results (round) | Recordings in the laptop folder `Move-Media-website-v6/concept-round`, version 4 beside each concept at 0.75 screens a second, plus the menu reveal at 1440 x 900. Stretch from the end of the opening to Contact: version 4 25,846 px (28.7 screens) at 1440 x 900 and 23,331 px (27.6) at 390 x 844; A 16,560 px (18.4 screens) and 15,530 px (18.4); B 17,010 px (18.9) and 15,952 px (18.9). Contact reached (recording time, the opening excluded): version 4 42.6 s desktop, 41.2 s phone; A 28.8 s and 28.8 s; B 29.5 s and 29.5 s. Each part of the story is on screen for 1.85 screens (about 2.5 s at that pace; its words fully risen and readable for about 2 s). Film cost on the M2 with the pane hidden (`__mmCost`, 2880 x 1800): 2 to 17 ms; the macro of concept A (5.7 screens in) is the most expensive and must be brought under 16.7 ms in the build (smaller lens radius there). Waiting for Sami's choice. |

## 12. Research notes (9 December 2026)

**landonorris.com** (about 15 screens on a laptop, 12 on a phone). What makes it feel so good: (1) the home page is one piece, because the background colour itself travels (dark olive, grey-green, warm paper, black) instead of sections with hard edges; (2) each part hands over by an object that crosses the boundary (a signature drawn across the statement, two photographs that slide in from both sides and become one full-width picture); (3) type at two extremes: a giant statement in capitals mixed with a contrasting serif, and tiny captions above photographs; (4) photographs scattered at different depths drift past at different speeds, with small captions, so scrolling always moves something; (5) the mouse changes what you see: on the home page a soft brush shape follows it and uncovers the helmet under the face, closing behind it within about a second; (6) it stays easy to scroll because nothing is pinned for long: there is one sideways track and a few short sticky moments, Lenis smoothing, and everything else moves at the page's own speed. What we must not copy: their graphic effects (scribbles, neon lime colour, glitchy helmet slices), their fonts, words and assets.

**igloo.inc**: a single 3D scene; the scroll drives one camera path, so every topic is a new framing of the same world; acts are joined by passing through fog. Responsive because the scene renders continuously and the scroll only moves the camera. Its "wow": the igloo assembling from its blocks as you scroll. Ours: the one camera that goes from the taxi into the pixels and out to the city.

**Apple Vision Pro**: statements that sharpen out of a blurred photograph (a focus pull, like ours), full-bleed scenes with one headline, and the "theatre" moment where the camera pulls back from the content on a screen to reveal where the screen is. Ours: the pull back from the rooftop screen to the taxi and the city. Long page (about 36 screens) but always moving.

**lusion.co**: the first scene sits in a framed window with rounded corners inside the page and grows; the page and the scene feel like one object. Ours: concept B's window the shape of the rooftop screen.

**21st references** (ideas only, the site is not React): sticky scroll reveal (a picture that stays while steps scroll past) and the image accordion were already studied in version 5; nothing more was needed for this round.

## 13. The concept round (9 December 2026): what each concept is

**Concept A, "One shot"** (`/`, `src/gl/film-a.js`, `CONCEPTS.a`, 17.4 screens of story). Act I, the screen (3.9 screens): from the city the lens finds the taxi on the corniche ("Move Media is a Lebanese advertising company."), a slider moves along it, a cut on the movement lands on the roof ("On the roof of a taxi."), and the camera pushes into the screen until each LED is a dot of light. Act II, how it works (7.4 screens): inside the screen the advertisement lights row by row (1), the loop runs with the 10-second clock (2), the camera closes on the symbol and the match cut finds the same light in the city at night, where the other screens of the fleet light up one after another (3), the light travels its route (4). Act III, across the city (6.2 screens): the camera lifts to the sky and the night turns into day over the bay ("Bright by day and by night."), the real traffic of Beirut under "Up to 300 / taxis in the launch fleet" and "Launching soon", then Who it is for as one list, each line with its own picture in the film (also on mouse over). Breathtaking moments: the push from the taxi into the pixels; the match cut from the symbol to one light in the city and the fleet lighting up; the night turning into day.

**Concept B, "The window"** (`/b.html`, `src/gl/film-b.js`, `src/story-b.js`, `CONCEPTS.b`, 17.9 screens of story). Act I, the page (4.9 screens): a white sheet rises over the city; a very large statement lights word by word, "roofs of taxis" in orange; photographs of the screen drift past "The screen, in detail." at different speeds, with the captions of Up close. Act II, the window (7.4 screens): a line opens in the page into a window the exact shape of the rooftop screen, and through it the live screen of the taxi fills the window: the advertisement lights row by row (1), the loop runs (2); the window grows to the whole frame as the camera pulls back to the roof, closes on the symbol and finds the same light in the city with the fleet (3), the route (4). Act III, the page again (5.7 screens): "Two faces, one on each side." as two photographs that slide in from both sides and meet, the figures in ink, and Who it is for as a row of cards that travels sideways. Breathtaking moments: the window that is the screen; the window growing into the whole frame and the pull back to the taxi; the two faces meeting.

**Copy changed or new** (both concepts unless marked): About paragraph shortened to "We place double-sided digital LED screens on the roofs of taxis. Brands book space on the screens, and their advertisements travel through the city all day." (B splits it: the first sentence joins the statement, the second stands under it); "On the roof of a taxi." (A) and "Two faces, one on each side." (B) now carry "A double-sided digital screen, seen at street level from both sides of the road." (round 2 changed this again, see section 15: each side always shows the same advertisement, so the sentence about a different one is gone everywhere); step 1 now reads "You send us the advertisement you would like to run. There is nothing to print and nothing to install." (from Why taxi tops); "Bright by day and by night." with its existing sentence stands on its own in A and as a caption in B; the heading "Four reasons the roof of a taxi works." and the separate reasons "It goes where people are.", "Seen from both sides of the road." and "Nothing to print." are no longer separate (their facts live in the steps and the lines above). No new facts or claims.

## 14. The build of concept B (9 December 2026)

Sami chose concept B ("I like the concept B more") and asked for three things: the white pages less empty, with no picture behind them; the Beirut highway footage behind "Up to 300 / Launching soon"; the menu shape a bit bigger, dragging more behind it. Plan: `docs/superpowers/plans/2026-12-09-v6-build.md`.

| Round | What was done |
|---|---|
| Build | Concept B made the home page (`b.html`, `film-a.js` and the bay clip removed); the printed paper; the window onto the traffic for the figures; the menu shape about 170 px across with a 1.0 to 1.6 s trail; step 2 lengthened to the others (story 18.75 screens); the version 3 page (no film, reduced motion) given a calm white layout for the new parts. |
| Checks | `tools/test_clicks.py` updated (story anchors, no text over text at every 0.37 screen from top to footer, the header dark on the paper and light on the film, the menu reveal only with a mouse, the sky trail gone): 38/38 at 1440 x 900, 1920 x 1080, 1024 x 768 and 375 x 812. Reduced motion: no film, no menu canvas, every heading and line of the story visible. Impeccable detector: three findings, all expected: "content hidden at rest" (the story shows one part at a time as the visitor reaches it; without JavaScript and with reduced motion everything is visible), "overused font" (Inter Display is the brand typeface), "flat hierarchy" (raw HTML without the stylesheet). |
| Measurements | Stretch from the end of the opening to Contact: 17,775 px at 1440 x 900 and 16,669 px at 390 x 844 (19.75 screens; version 4 28.7 and 27.6). Contact reached at 0.75 screens a second 30.6 s after the opening (version 4 42.6 s); recordings `Move-Media-website-v6/build/v6-as-built-*-next-to-v4.mp4` on the laptop. Each part on screen 1.6 to 2.3 screens: 2.1 to 3.1 s at 0.75 screens a second, about 2 s or more with every line risen. Film cost on Sami's M2 (2880 x 1800, pane hidden, warm frames): 0 to 13 ms (the paper parts draw nothing); the first sight of a part up to 21 ms once. Loading with an empty cache (local build, Chrome): the loader lets go at 2.4 s unthrottled, 2.7 s at 10 Mbit/s and 3.5 s at 5 Mbit/s, the film ready each time. |
| Laptop | Live site checked on Sami's MacBook in the built-in browser (pane hidden, so no live frame rate): the paper, the window onto the traffic (the clip plays), the figures, the bigger menu shape and its trail, phone size. The drifting photographs now pass between the title and the running foot (`.gal { bottom: 64px }`). A live frame-rate run still needs the pane shown (Cmd+Shift+B). |

## 15. Round 2 (10 December 2026)

Brief: `claude/website-v6-round2-prompt.md`. Commits on `v6` from b9f69bb; round 1 frozen on `v6-round1` (3a2630a). README section renamed "How to go back to version 4, version 5 or version 6 round 1".

**The two faces (copy).** Each side of the screen always shows the same advertisement. Never write that a side can show a different one. Changed sentences: the text under "Two faces, one on each side." now reads "Two digital screens, one on each side of the roof, seen at street level from both sides of the road."; the second caption of "The screen, in detail." now reads "Two screens, one on each side of the roof." The same sentences were replaced in the unused tool inputs (`tools/v6/pictures-v5.html`, `tools/gen_html.py`). The meta description and the alt texts never carried the sentence. The version 3 page (no film, reduced motion) uses the same markup, so it changed too. `test_clicks.py` fails if "different one", "different advertisement" or "same advertisement or" appear anywhere in the page.

**"The screen, in detail."** Photographs about 20 percent bigger (`clamp(216px, 27.6vw, 432px)` and `clamp(204px, 24vw, 384px)`; phones 67vw and 60vw, about 15 percent). They travel in lanes worked out in `story-b.js` (`layout()`): on a laptop two lanes beside the title (1 and 3 on the left, 2 and 4 on the right) at two different speeds, each photograph narrowed if needed so it never reaches the title; on a phone one lane under the title (`.gal` now starts at 172 px). Each lane's speed is set from the length of the part so every caption is fully in view for about two seconds at 0.75 screens a second; the photographs fade in with the title. To give them that time the part is longer: 0.3 screens on a laptop, 1.4 on a phone (`build()` in `story-def.js` moves everything after it; story 19.05 screens on a laptop, 20.15 on a phone). Measured (Chrome, 0.75 screens a second): captions readable 2.0 to 2.2 s at 1440 x 900, 1920 x 1080 and 1024 x 768, 1.9 to 2.0 s at 375 x 812 and 390 x 844; no overlap with the title, the running foot or each other at any position.

**The menu shape, exactly on the pointer.** Causes found and measured: (1) the open shape followed the pointer through a spring with a time constant of about 90 ms, so at 1,000 to 2,000 px a second it sat 90 to 180 px behind, while the trail (laid at the real pointer) ran ahead of it; (2) the soft edge was made by a blur filter applied once per round shape (up to 420 a frame) over a canvas the size of the window: rebuilt on Sami's M2, that way of drawing took 43 ms a frame with 40 shapes and up to 330 ms with 420 (the test includes a read back, so the real page was somewhat faster, but always far over the 16.7 ms budget), hence the stutter and the visible delay; (3) the lit strips and the canvases were rebuilt in the frame the menu opened. Fixes in `src/brush.js` and `menu-reveal.js` (see section 10). Measured on the M2 (live site, built-in browser, pane hidden so the app capped it near 30 frames a second): the shape's centre is 0 px from the pointer's reported position in every frame (the canvas front edge read back agrees within 3 to 7 px, the soft edge); the page's own work per frame takes 0.2 ms (median), 0.9 ms (95th percentile), 2.1 ms at most (the graphics chip's share is not in these figures; the frame-rate run covers it). Locally (Chrome, software rendering, 1440 x 900 at 2x) round 1 ran at 2 to 3 frames a second during a stroke and round 2 at 59. A frame-rate run with the pane visible (Cmd+Shift+B) is still to be done.

**The reveal on the white pages** (`src/page-reveal.js`, canvas `.page-lit` in the story stage, under the header, cue and menu). On the statement, "The screen, in detail.", "Two faces" and "Who it is for", only when the paper is fully up: the same brush (exactly on the pointer, about 140 px across, a short trail that closes in 0.3 to 0.5 s). Options on the v6 link: `?reveal=a` "Screen on" (the dark face of the screen with its unlit pixels; the words in the shape drawn again in white from the page's own font, position, mask and opacity; the orange words stay orange), `?reveal=b` "Sunset" (Sunset Orange, words drawn again in ink), `?reveal=c` "Lit pixels" (default and recommendation: the paper stays white and its matrix of dots lights up orange under the pointer, never on a letter), `?reveal=off`. Photographs and the window onto the film are cut out of the shape; it fades out under the header band and around the scroll cue; nothing on touch screens or with reduced motion; it draws only while the pointer, the trail or the page moves. Measured on the M2: 0 px from the pointer; 0.1 ms median, 1 ms at the 95th percentile (options a and c). Recordings: `Move-Media-website-v6/round-2/reveal-option-*-1440x900.mp4` (frame-exact, simulated clock).

**Pointer options** (`/pointer-options.html`, `src/pointer-options.*`; the site's pointer is unchanged and `test_clicks.py` checks it). Research: landonorris.com, lusion.co, locomotive.ca and basement.studio keep the system pointer everywhere (lusion adds a label only over its showreel); cuberto.com uses a follower circle with an exclusion blend that grows over links. Five options on the page: 1 the usual pointer (recommended), 2 an orange point, 3 a point and a ring (inverted), 4 the usual arrow with a small lit pixel beside its tip over links, 5 nine pixels. Recordings `round-2/pointer-option-1..5.mp4` (the system arrow is drawn in for the recording, since screenshots do not show it).

**Tests.** `tools/test_clicks.py`: 43 checks at 1440 x 900, 1920 x 1080 and 1024 x 768, 42 at 375 x 812, all passing (new: the two-faces sentence, the photographs never over the title or the running foot, the menu shape and the white-page reveal on the pointer and only with a mouse, the pointer options page leaves the home page's pointer alone; the header-colour check now reads the beat positions from the definition). Impeccable detector: the pale running line of the paper (decorative, hidden from screen readers) reads as low contrast; "cramped padding" on full-bleed sections (false positives); the menu's running line as a marquee (approved, runs only under the pointer); nothing new from round 2.

## 16. Round 3 (10 December 2026)

Sami's feedback on round 2 ("a lot better than before"), handled in commit fa89150 and after; round 2 frozen on `v6-round2` (5473ebe).

1. **Menu and footer links land where the part is in**, not where it starts on a blank or half-risen page: About when every word of the statement is lit (`anchors.about` 1.9), How it works when the window is fully open (`how` = step 1 + 0.3), Who it is for when the paper is up and the cards are in place (`who` = who + 0.4) (`story-def.js`). `test_clicks.py` checks that each one opens with its words risen and the paper up.
2. **The menu band of 4 December is back** (see section 10).
3. **"Screen on" is the reveal of the white pages** (`REVEAL_DEFAULT = 'a'`; `?reveal=b`, `?reveal=c`, `?reveal=off` still work for comparison). It now also runs on steps 1 and 2 of How it works, around the window (the window is cut out); the 10-second timer is drawn again in white under the shape and keeps running there. Fixed on the way: after a fast jump past "The screen, in detail.", its photographs could stay visible over the next part.
4. **From the skyline to the white page, an arc closing at the top** (Sami's clarification: not a circle in the middle). The white page rises from below with a round edge; the city at night is left in a half circle hanging from the top edge, the width of the screen across, which closes into the top (`story-b.js`, the `iris` branch: a circle centred on the middle of the top edge, radius from the far bottom corners to 0, `clip-path: path(evenodd, ...)` on `.paper`; paper phase 1 now `seg(s, -0.4, 0.45)`). The scroll cue turns dark as soon as the white passes it, the header once the white reaches its corners. It follows the scroll both ways. Recording `round-3/arc-from-the-skyline-to-the-white-page-1440x900.mp4`.
5. **Pictures of the pointer options**: `round-3/pointer-options-on-the-website.jpg` (each option on the real site: a link over the city, the white page, a menu row, the film, a text field) and one close-up per option. Still nothing applied to the site.

## 17. Round 4 (10 December 2026)

Sami: "very nice"; asked for every passage to or from the white page to be the curved-edge transition, a bit slower so it shows at an ordinary pace (he did not notice the first one at first), and for brand new pointer ideas (the round 2 options were "horrible"). Commit 26244ce; round 3 frozen on `v6-round3` (92c892c).

**One arc for every passage** (`paperAt()` in `story-b.js`). The paper always shows everything but a circle centred on the middle of the top edge (`hole`, 0 none, 1 reaching the bottom corners). Onto the white page the circle closes: from the skyline (now over 1.45 screens, `seg(s, -0.9, statement - 0.05)`, about twice as long as round 3), from the city route of step 4 to Two faces (0.7 screens), and from the traffic to Who it is for (0.7). Off the white page it opens from the top: from step 2 to step 3 (the window keeps its size and the page opens around it while the camera pulls back; `w1.grow` 0.67 screens) and from Two faces to the figures (the window opens first, then the arc; `w2.grow` 0.6). Eased with a gentle sine. While the first screen is still scrolling up, the paper is held to the screen (`position: fixed` while s < 0), so the arc always meets the top edge. The header and the scroll cue follow the arc (dark while white is under them). The white-page reveal is cut where the arc has opened. To keep words from ever being half covered, the statement starts at 0.6 (was 0.4) and Two faces 0.4 screens later, the figures and Who it is for 0.65 later (story 19.7 screens on a laptop, 21.1 on a phone). Recording `round-4/arc-from-the-skyline-slower-1440x900.mp4`.

**Pointer ideas** (`src/pointer-lab.js` and `.css`; on the home page only with `?pointer=1` to `5`, loaded on demand, never by default; `/pointer-options.html` rebuilt for them, with a "Try it on the website" link). Research: Cuberto and many studio sites (a disc that inverts colours, growing over links), the iPadOS pointer (snaps to a button and takes its shape), contextual labels ("View", "Drag", "Open") in agency sites, and landonorris.com and lusion.co, which keep the system pointer. Ideas: 1 the rooftop screen (a small point at the tip, a tiny black rooftop screen beside it showing the symbol and, over links, the link's name in lit orange pixels); 2 the lens ("Screen on" everywhere: a disc that turns what is beneath it to its black-and-white negative with `backdrop-filter: grayscale(1) invert(1)`, wide over links, a fine ring over photographs and the film); 3 the magnetic frame (a soft point that settles around a link as a rounded orange frame); 4 the viewfinder (four camera focus corners that lock onto links and open wider over pictures); 5 the label (a point that opens into a round label saying what a click does). All move inside the pointer event to the exact position (no lag); the text cursor returns in fields; nothing on touch screens; no transitions with reduced motion. Pictures: `round-4/pointer-ideas-on-the-website.jpg` and `pointer-idea-1..5.jpg`.

## 18. Round 4 approved, made the main website (10 December 2026)

Sami: "let's keep the pointer as it was and put the round 4 version as the main website. It is very nice." Done: round 4 frozen on `v6-round4` (252e093, with the pointer study); then on `v6` the pointer study was taken off the site (the `?pointer` hook in `main.js`, `pointer-options.html`, `src/pointer-lab.*`, `src/pointer-options.*`; all still on `v6-round4`), the site keeps the usual pointer, and `v6` was merged into `main` (main's own tree was identical to `v4-final`, so the merge carries version 6 unchanged). The main site `move-media` (`srv-dc1pfvl9fdbs73bggfcg`) was deployed from `main` and checked on Sami's laptop. Going back to version 4 now means pointing `move-media` (and `move-media-v6`) to `v4-final`.

## 19. The header comes down at the top of the screen (10 December 2026)

Sami: "every time that you move your mouse up to, like, for example, the 10% of the screen on the top, the menu bar appear, the bar with the Move Media logo that you can press, and the menu and contact option."

**Behaviour** (`src/main.js`, the header block). The scroll rule is unchanged: the header hides going down (past 120 px) and returns going up. On top of it, with a mouse only (`(hover: hover) and (pointer: fine)`, `pointerType === 'mouse'`), the header comes down as soon as the pointer enters the top tenth of the screen (never less than the header's height + 8 px; 90 px at 1440 x 900), with the same slide as the scroll (`transform .7s var(--ease)`), and its usual colour for whatever is under it (dark on the film, light on the paper, solid band once off the very top). It stays while the pointer is in that band, 24 px below it, or on the header itself. When the pointer leaves, it waits 0.32 s (a quick pass through the band does not make it flicker), then goes back up only if the scroll had hidden it. Leaving the window through the top (towards the browser tabs) keeps it down; through any other side lets it go. The logo (back to the top), Menu and Contact work from the header brought down this way. After a jump from a link, the header stays down until the next scroll, as before. Phones and tablets: unchanged.

**Code.** `scrollHide` (what the scroll wants) and `peek` (the pointer near the top) are combined in `setBar()`: hidden = `scrollHide && !peek && !menuOpen && !navigating`. The anchor jump's `arrived()` now also clears `scrollHide`.

**Tests.** `tools/test_clicks.py`: 46/46 at 1440 x 900, 45/45 at 375 x 812. A separate check at 1440 x 900: hidden after scrolling down; down within 0.15 s with the pointer at 8 % of the height; still down at 10.5 %; still down 0.1 s after leaving; up again 0.6 s after; Menu opens from it; the logo returns to the top. At 375 x 812 the header still hides on scroll.

**Where it is.** `v6` (and https://move-media-v6.onrender.com) for Sami to try; the main website (`main`) is unchanged until he approves. To drop it, point move-media-v6 back to `main`.
