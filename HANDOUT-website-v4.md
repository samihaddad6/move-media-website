# Move Media website: handout for a new chat

*Written on 3 December 2026 at the end of the version 4 build chat. Read all of this before changing anything on the website.*

## 1. What this is

This is the website of Move Media, a Lebanese advertising company that puts double-sided digital LED screens on the roofs of taxis. The site only presents the company and explains how to contact it. It carries no prices, bundles, discounts or payment. The owner is Sami Haddad, who decides everything about the site.

Version 4 is the current version and the one Sami treats as the main website. It is a film-studio-style page: one WebGL camera moves through real Lebanese photographs and footage as the visitor scrolls.

## 2. Where everything is

| What | Where |
|---|---|
| Code | GitHub repository `samihaddad6/move-media-website`. Clone it with `git clone https://github.com/samihaddad6/move-media-website` (attach it to the session first with add_repo, push access). |
| Version 4 | Branch `v4`. All work happens here. |
| Version 3 (frozen) | Branches `v3` and `v3-final` (commit fc7442d). Never commit to either one. |
| Version 2 | Branch `main`. **Do not merge v4 into main until Sami says so in writing.** He has called v4 "the main version", but he has not given that written go-ahead. |
| Live version 4 | https://move-media-v4.onrender.com (Render static site `move-media-v4`, id `srv-dc5cevff3r2c73ec6hp0`, branch v4) |
| Live version 3 | https://move-media-v3.onrender.com (`srv-dc3jnld9el5s738n26a0`, branch v3). Never touch it. |
| Live version 2 | https://move-media.onrender.com (`srv-dc1pfvl9fdbs73bggfcg`, branch main) |
| Render workspace | `tea-dbb82gu1egvs73dlo1v0`. Pass it as `workspaceId` on every Render tool call, or the call fails with "no workspace selected". |
| Sami's laptop copy | `/Users/samihaddad/Downloads/Move-Media-logo-kit/Claude outputs/Move-Media-website-v4` (version 3 sits next to it in `Move-Media-website-v3`, never changed). The `concept-round` folder there holds the concept videos and is not in git. |
| Brand kit | `/Users/samihaddad/Downloads/Move-Media-logo-kit` (master SVGs, usage guide) |
| Project docs | `claude/website-v4-prompt.md` (the full original brief), `claude/website-v4-design-note.md` (design decisions), and the older v2 and v3 notes and prompts |

**Going back to version 3** has to stay possible in one step. If Sami writes "go back to version 3", point `move-media-v4` on Render to the branch `v3-final`, deploy, and confirm. The README in the repository explains the same steps for him.

## 3. Rules Sami has set (do not break them)

**Content**
- Use only facts Sami has given. Invent no clients, numbers or claims, and add no prices.
- The rooftop screens in every picture show only Move Media content (the logo and symbol from the master SVGs), never invented brands.
- Write all copy in English, with no em dashes anywhere.
- Keep the version 3 story, the order of the sections and the copy unless Sami asks for a change.
- Add no descriptive captions under pictures.

**Pictures**
- Use only images of Lebanon, with no imagery that is obviously somewhere else.
- No AI-generated city imagery.
- Never use the old Mercedes taxi photograph.
- The Beirut night photograph may only be cropped from the left, so the port always stays in the frame.

**Look**
- No bloom, neon, lens flares, particles, scanning or glitch effects.
- Orange (#FF5A1F) appears only where a screen gives off light, and as the single accent colour.
- Brand: Ink #0B0B0C, white, Sunset Orange #FF5A1F, Inter Display. Never retype or alter the master SVGs.
- How it works and Who it is for stay in the version 2 system.

**Process**
- Never change the v3 folder, the v3 branches, the v3 site or `Move-Media-website-v3.html`.
- Never merge into main without Sami's written approval.

## 4. How Sami likes to work

- Write formally and in plain words, with proper sentences and no jargon. Never use em dashes.
- When he must decide or do something technical, explain in simple words what it is, why it is needed and whether it is optional, with simple steps.
- When he asks how best to do something, answer the question rather than starting to build. Examples he gives are illustrations, not literal requests.
- He reviews on a MacBook Air (Apple M2). Whether his usual browser is Safari or Chrome has not been confirmed. Check every change in his laptop's built-in browser before telling him it is done.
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

## 6. Open items the site does not yet reflect

These come from later decisions about the company. Ask Sami before changing them.

1. **Coverage names regions.** The text reads "At launch, the fleet covers Beirut, Matn and Keserwan." Since December, Sami may go beyond those regions and does not want them named as the coverage. He has not yet decided whether to offer area-based advertising.
2. **Launch date.** Coverage shows "January 2027 launch date, Placeholder, to be confirmed". Sami has said there is no launch date now (30 Nov) and none should be presented.
3. **Fleet size.** "Up to 300 taxis in the launch fleet" is marked as a placeholder. The plan is 200 to 300 screens, leaning towards 300.
4. **Contact details are placeholders**: email, phone or WhatsApp, and Instagram, in the menu, Contact, the footer, and `EMAIL` in `src/main.js` (currently `contact@example.com`, which the contact form uses).
5. **Merging v4 into main** waits for Sami's written approval.

## 7. How the site is built

**Stack:** Vite 6 (multi-page: `index.html` plus `concepts/*.html`), GSAP 3.13 (ScrollTrigger, SplitText), Lenis 1.3 driven by the GSAP ticker (native scrolling on touch), and WebGL2.

**Important: edit `index.html` directly.** `tools/gen_html.py` is out of date (it predates the v4 menu, Coverage and other changes) and reads files that no longer exist. Never run it.

**The film layer** is one fixed WebGL2 canvas (`canvas.film`) behind the page.
- The hero, taxi, about, how and foot sections are transparent and show the canvas.
- The close ("Up close"), why, coverage, who and contact sections are opaque DOM sections that slide over it.
- The page falls back to version 3 without WebGL2, with reduced motion turned on, with `?v3` in the address, or when the opening is not ready within about 3 seconds.

**Files**

| File | What it holds |
|---|---|
| `src/gl/gl.js` | Stage and shots. Depth-map parallax raymarch (22 steps, or 12 on weak hardware), depth of field gathered with mip prefiltering (half resolution when the whole frame is soft), the live LED screen (384×68 LEDs, halation, roof reflection), the route line in step 4 (`route()`), the composite with screen-fixed scrims, and `FilmShot` (video texture with a poster until the clip is live). |
| `src/gl/site.js` | The director. `prepare()` loads the plates: the 2560 or tall opening plate first, the 3840 swapped in later. `run()` maps scroll position to zones: opening, taxi (focus pull, side shot, cut to the roof push-in), about (focus pull to the coast clip), how (step 1 row wipe, step 2 loop, step 3 push-in and match cut, step 4 route), and bookend (pull back, sharp). Adaptive quality, scrim levels, and the video play logic. |
| `src/gl/screen.js` | What the rooftop screen shows, on the 10-second clock. |
| `src/motion.js` | GSAP scenes. The film flag skips the v3 scenes that the canvas replaces. Includes heading reveals, the How it works timer and the Coverage spread (`.k` tiles, `data-k` direction, `data-ks` strength). |
| `src/main.js` | Loader, sound button, header and cue theme watching, the scroll cue end state, the menu (open and close, focus trap, Escape, preview photos), the contact form, and lazy image warm-up after load. |
| `src/style.css` | The whole design. `.gl` rules apply only in film mode. Section heights: hero 150svh, taxi 520vh, about 300vh, how 700vh (640vh on phones), coverage stage 240vh. |
| `src/media4/` | Plates and depth maps, the geo JSONs, `coast-highway-1080.mp4`, `coast-highway-720.mp4`, `coast-poster.jpg`, `night-bed.mp3` (the optional quiet sound, off by default), and the logo and symbol SVGs. |
| `src/img/` | Version 3 pictures (AVIF and WebP), used by the opaque sections and the fallback. |
| `CREDITS.md` | The source and licence of every picture, clip and sound. Add to it for any new media. |
| `DESIGN-NOTE-v4.md` | Design decisions. It is mirrored in the project as `claude/website-v4-design-note.md`; keep both the same. |

**Debug hooks in the browser console**
- `window.__mmCost(y)`: real GPU cost of a frame at scroll position y, in milliseconds.
- `window.__mmVideo()`: state of the coast clip (file, ready, paused, time, buffered, error).
- `?v3` forces the version 3 page.

**Measured performance:** every scene draws in 3 to 15.5 ms on Sami's M2 at 2880×1800. The opening is ready in about 1.5 s at 10 Mbit/s and about 2 s on his connection. Keep it under the 16.7 ms frame budget, and keep the site light for slow Lebanese connections.

## 8. Workflow and gotchas

**Build and test**
- `npm ci`, then `npx vite build`.
- Run `python3 tools/test_clicks.py` (desktop) and `python3 tools/test_clicks.py m` (phone). There are 34 checks, and all must pass. They use Google Chrome with SwiftShader WebGL.
- The still-capture scripts used during the build lived outside the repository and are gone in a new session. To capture stills, write a short Playwright script: open the page, scroll to a fraction of a section, wait, then take a screenshot.
- For local previews with video, use `npx vite preview`. Python's `http.server` does not support range requests, so videos stall on it.

**Publish**
1. Commit on `v4`.
2. Push with `git -c push.negotiate=true push origin v4`. Pushing tags is refused (403), so use branches.
3. Trigger the deploy yourself with `mcp__Render__trigger_deploy` (service `srv-dc5cevff3r2c73ec6hp0`, workspace `tea-dbb82gu1egvs73dlo1v0`). Automatic deploys have not fired reliably.
4. Wait until `get_deploy` reports `live`, usually in under a minute.
5. Note that the cloud workspace cannot open onrender.com, so check the live site in the laptop's browser.

**Check on Sami's laptop**
- Use the built-in browser (`mcp__remote-devices__Claude_Browser__*`).
- When the browser pane is hidden, the page is throttled to about 30 frames a second. Use `__mmCost` for real timings instead of watching the frame rate.
- The laptop sometimes goes offline. If it does, say so and continue with what does not need it.

**Copy changes to the laptop folder**
- `device_commit_files` with `force: true` overwrites existing files. Each staged file must be 25 MB or less, so split large archives into parts of about 20 MB.
- Deleting is not allowed by default. Put transfer files in a `_to_delete` subfolder and tell Sami he can remove it.
- Before running `tar --overwrite`, run `chmod -R u+w src public`, because some files there are read-only.
- The connected folders may change between sessions. Check `get_device_info` first.

**Technical pitfalls already met**
- Never bind a texture that is also the render target (WebGL feedback loop). The LED sampler always gets a safe texture.
- Regenerate mips whenever the depth-of-field radius is above 4.
- Headline line masks need `padding: 0.16em` so descenders are not cut.
- Keep bottom text clear of the scroll cue: text on narrower windows (1280px and below) and phones sits higher.
- Videos must be encoded with `-movflags +faststart`, so the browser can start playing before the whole file arrives.

**Commits** end with the attribution lines the session gives.
