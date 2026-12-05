# Is Device Working?

[isdeviceworking.com](https://isdeviceworking.com) is a free, browser-based hardware testing site for checking common computer peripherals in one place. (The project started as "Peripheral Lab"; the Cloudflare Worker and repository keep that name.)

It includes tests for:

- Microphone input
- Decibel meter (live sound level, peak/average/minimum, history)
- Audio output and music playback
- Bass and subwoofer tones (20–200 Hz presets and sweep)
- Webcam preview
- Gamepad buttons, sticks, axes, and vibration
- Keyboard key detection
- Mouse buttons, wheel, and movement
- Internet speed sampling

## Features

- Light, dark, and system theme support
- Language selector
- Feedback popup with local text-file storage
- Real-time keyboard and mouse highlighting
- Gamepad visual tester with vibration controls
- Audio test tracks for bass balance, instrument separation, and soundstage
- Local speed test sampling for download and upload

## Tech Stack

- Next.js (App Router): every test is a pre-rendered page with its own title, description and canonical URL
- React
- Astryx design system (neutral theme)
- Lucide React icons
- API routes for feedback (`/api/feedback/`) and the upload speed test (`/api/speed-upload/`)

## Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Or build and run the production server:

```bash
npm run build
npm run serve
```

Then open:

```text
http://127.0.0.1:5190/
```

## Available Scripts

- `npm run dev` starts the Next.js development server on port 5190.
- `npm run build` builds the production site into `.next`.
- `npm run serve` (or `npm start`) runs the production build on port 5190.
- `npm test` runs the unit and API tests (Vitest).
- `npm run test:coverage` runs them with a coverage report; it fails below 80%.
- `npm run test:e2e` runs the browser tests (Playwright) in the installed Microsoft Edge, desktop and phone sizes. It reuses a server already running on port 5190, or builds and starts one.

## Testing

- `tests/unit/logic.test.js` covers the detection rules in `src/lib/detectors.js` (double-click, chatter, scroll skips, drift, DPI, polling and refresh rate, stick drift, gamepad de-duplication), the tone generator, and the device helpers.
- `tests/unit/content.test.js` checks that every test has text, a heading and search metadata, and that the sitemap and robots files are right.
- `tests/unit/api.test.js` covers both API routes (validation, size limits, origin checks, rate limits). It fakes the file system, so it never writes feedback.
- `tests/e2e/` loads every page in a real browser and exercises the main flows. The feedback test intercepts the request, so nothing is saved.
- Tests that need real hardware readings (sensor drift, DPI, polling rate, stick drift, ghosting) can only be checked by hand with the device.

## Project Layout

- `src/app/` holds the routes: the homepage, one page per test (`[test]`), API routes, `sitemap.js` and `robots.js`.
- `src/components/` holds the site frame (sidebar, theme and language menus, feedback dialog) and the shared test page layout.
- `src/tests/` holds one file per hardware test.
- `src/lib/tests.js` lists every test with its URL and search title/description. Add new tests here.
- `src/lib/detectors.js` holds the pure decision logic behind the test results.
- `src/lib/apiGuards.js` holds rate limiting, origin checks and size-limited body reads for the API routes.
- `src/i18n.js` holds all on-page text and translations.

## Notes

- Feedback is emailed to you through [Web3Forms](https://web3forms.com) when `NEXT_PUBLIC_WEB3FORMS_KEY` is set. The browser sends it directly, because the Web3Forms free plan only accepts browser submissions; the key is public by design. Without a key (for example when running locally), feedback is saved to `feedback.jsonl`, one JSON object per line (set `FEEDBACK_FILE` to change the path).
- The API routes allow 5 feedback messages and 40 speed-test uploads per visitor per minute, reject requests from other websites, and stop writing feedback once the file reaches 50 MB.
- Every response sends security headers (Content-Security-Policy, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), configured in `next.config.mjs`.
- Browser permissions are required for microphone, webcam, audio device selection, and gamepad detection.
- Some browsers only expose certain audio devices after microphone or camera permission is granted.
- Gamepads usually appear after pressing a button on the controller.

## Deployment

The site is set up for **Cloudflare Workers** through the [OpenNext adapter](https://opennext.js.org/cloudflare) (`wrangler.jsonc`, `open-next.config.ts`).

- `npm run cf:preview` builds the Cloudflare version and runs it locally on Cloudflare's runtime at http://127.0.0.1:8787.
- `npm run cf:deploy` builds and deploys from your computer (needs `npx wrangler login` once).
- To deploy on every push instead, connect the GitHub repository in the Cloudflare dashboard (Workers & Pages → Create → Import a repository) with build command `npx @opennextjs/cloudflare build` and deploy command `npx @opennextjs/cloudflare deploy`.
- `NEXT_PUBLIC_…` settings are baked in when the site is built, so add them under **Build variables and secrets** in the Cloudflare dashboard, not only as runtime variables.
- The Workers free plan allows a 3 MiB (compressed) bundle; this site is about 2.4 MiB, mostly the link preview image generator. Check with `npx wrangler deploy --dry-run --outdir .wrangler/dry-run`.
- Headers for files Cloudflare serves directly (`/_next/static`, `public/`) are in `public/_headers`; page headers come from `next.config.mjs`.
- Leave "I'm Under Attack" mode and Bot Fight Mode off so visitors never see a browser check.
- Visits are counted with **Cloudflare Web Analytics** (no cookies), set up in the dashboard under Analytics → Web analytics with automatic setup: Cloudflare adds its beacon script to each page at the edge, so there is nothing in the code except the two Content-Security-Policy entries in `next.config.mjs` (`static.cloudflareinsights.com` for the script, `cloudflareinsights.com` for the reports). Removing them silently stops the counting.

Before going live:

- Set `NEXT_PUBLIC_SITE_URL` to the public address (for example `https://example.com`) so canonical links and the sitemap point to the real domain.
- Create a free Web3Forms access key for the email address that should receive feedback, and set it as `NEXT_PUBLIC_WEB3FORMS_KEY`. Serverless hosts cannot write the local `feedback.jsonl` file, so without a key the feedback form will fail. See `.env.example` for all settings.
- The rate limits are kept in memory per server instance. On serverless hosting, move them to a shared store (for example Upstash Redis) for a strict limit.
- The speed test downloads from and uploads to Cloudflare (`speed.cloudflare.com`), so it uses none of your hosting bandwidth. Your own `/api/speed-upload/` is only a fallback for networks that block Cloudflare.
- `Strict-Transport-Security` (HTTPS only, one year) is sent by the production build. Hosts serve over HTTPS by default, so nothing to do; browsers ignore it over plain HTTP.
