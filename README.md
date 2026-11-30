# The Intercept: a 404 for Radio Vayu 40.4

A silent radio station is reading a number sequence. Tune the receiver to the worn mark at 40.4 MHz and the numbers turn into the address you just asked for. A red pen corrects it, points to the closest real page, and recovers a line from the last broadcast.

Built with React + Vite for the haX.baby 404 Hackathon, world **Haunted: The Last Transmission**. Radio Vayu is fictional.

## Run it locally

Needs Node 18 or newer. Install once, then:

```bash
npm install
npm run dev       # dev server with hot reload (use a path like /schedual to see the 404)
npm run build     # produces dist/
npm start         # serves dist/ at http://localhost:4040/schedual
npm test          # unit tests for the guessing and cipher logic
```

Opening `dist/404.html` directly from disk will not work, because asset paths start at the site root.

## What is on the page

- **Escape first.** Home and a suggested page appear above the receiver, before any interaction. The Home link works without JavaScript.
- **Receiver.** Drag the dial, use arrow keys, press the step buttons, or choose "Read it for me".
- **It knows the way back.** Typos and nested paths are matched to real pages (`src/lib/routes.js`).
- **Sound with a mute.** Off until you switch it on. Static, carrier tone and beeps are synthesised with Web Audio. Where the browser has a speech voice, it reads the opening digits.
- **Memory.** Up to six missed addresses are kept in `localStorage`, shown on later visits, and can be cleared. Nothing is sent anywhere.
- **Reduced motion.** Animations stop and the address decodes at once.

## How the real 404 works

Vite builds four entry points (`index.html`, `schedule/index.html`, `about/index.html`, `404.html`) into `dist/`. Netlify, Vercel and Cloudflare Pages serve a root `404.html` with status **404** for any missing path on a static site. There are deliberately no rewrites or redirects.

| Host | Setting |
| --- | --- |
| Netlify | `netlify.toml` builds and publishes `dist/` |
| Vercel | `vercel.json` builds and outputs `dist/` |
| Cloudflare Pages | Build command: `npm run build`. Output directory: `dist` |

All three hosts pick up the root `404.html` without any configuration. Do not add a catch-all rewrite or SPA fallback: it would turn every miss into a 200 and break the real 404 status.

The site must sit at the root of its domain. A GitHub Pages project site (`user.github.io/repo/`) would break the asset paths.

After deploying, check the live site:

```bash
npm run check -- https://your-site.example
curl -I https://your-site.example/this-does-not-exist
curl -I https://your-site.example/a/b/c
```

## Files

```
index.html                  home page entry
404.html                    the error page entry
schedule/index.html         schedule entry
about/index.html            about entry
src/App.jsx                 the receiver: tuning, decoding, escape links, memory
src/lib/routes.js           path guessing, red-pen corrections, cipher
src/lib/audio.js            synthesised sound
src/components/             React components (masthead, notice, receiver, slip, log)
src/styles/style.css        all styles
public/assets/              fonts and favicon, copied through to dist/
scripts/                    local server, tests, live checker
```

## Project story

Most 404 pages say a page is missing. This one treats the missing address as the only thing a dead station still has to say. The numbers on the slip really are your URL, using the code printed underneath, so a curious visitor can solve it by hand. The red-pen correction turns the puzzle's answer into the way out.

## AI disclosure

Claude (Anthropic) was used during the sprint to read the event brief, propose concepts (including this one), design the page, write the code, copy and tests, and run local checks.

## Team contribution

- Ajay — concept, React app, receiver and cipher logic, unit tests, local server and live checker.
- <!-- add each teammate here: what they chose, changed and tested -->

If this was a solo submission, say so: "Ajay — all of it."

No AI-generated images or audio files are used.

## Credits

Fonts, all under the SIL Open Font License 1.1 (copies in `licenses/`), packaged by [Fontsource](https://fontsource.org):

- Sofia Sans Extra Condensed, The Sofia Sans Project Authors
- Courier Prime, The Courier Prime Project Authors
- Kalam, Indian Type Foundry
