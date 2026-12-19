# Commercial drone documentation

Two React, TypeScript, Vite and Tailwind CSS applications share a brand package, a fictional roof job and the same SVG annotation renderer. Read [SCOPE.md](SCOPE.md) before quoting or publishing.

## Start on your Mac

Use Node 22.12+ with npm. From the repository root run the following in Terminal.

```sh
npm install
npm run dev:web
```

Open http://127.0.0.1:5173. In a second terminal at the repository root, run `npm run dev:studio` and open http://127.0.0.1:5174. Keep that origin and browser profile for draft recovery. Stop either server with Control-C.

## Before publishing

- Edit [packages/brand/brand.config.ts](packages/brand/brand.config.ts). Change `brand.name` once for the wordmark, browser titles, report footers and new job prefixes. Existing job IDs stay intact. Set area, tagline, email and phone there. See [ASSETS.md](ASSETS.md) for imagery.
- The stock address is a placeholder. With no endpoint the form prepares JSON for copying and, after you set a real email, offers an email draft. The visitor still needs to send it. For live submissions set `endpoint` to a public HTTPS Formspree or webhook URL accepting JSON and allowing the site origin. Test success and error paths and review the processor's privacy terms. The form never touches the report studio.
- Keep `part107Verified` and `coiAvailable` off until you confirm the respective statements. Authorization depends on each mission. The certificate default is blank. Enter private details in the studio. This repo is public, including shared configuration and Git history. Never commit credentials, secrets, client data, images or exports.

- **Mission Scope Estimator** uses illustrative plate counts per visit. Review the counts in [Estimator.tsx](apps/web/src/Estimator.tsx) against your workflow. Set your own ranges in `brand.priceRanges` before changing `showBallparkPricing` to true. Amounts are public source placeholders, not market research. A zero `travelRadiusMiles` means travel is confirmed by address. Priority requests need confirmation.
- The [public demo](apps/web/public/Upstate-Aerial-Ops-Demo.pdf) is a static snapshot. After branding or template changes, load the simulated job and regenerate the five-page PDF in detailed mode. Replace only that public file. CI also generates `review/sample.pdf` and `review/interactive.html` from simulated data. Check names, page count and GPS labels before release.

## Make a report

1. In Report Studio choose **Load Demo Roof Report** for an editable simulation, or create a job and enter the mission, client, aircraft, weather and actual authorization details. IDs increment locally by browser and year. Check uniqueness across devices.
2. In **Studio settings**, choose a long-edge limit for new imports. Standard uses 2000 px at 85% JPEG quality and High uses 3000 px at 92%. In **Photos & annotations**, browse or drop JPEG and PNG files. The studio reads EXIF from each original before creating a working JPEG. It never enlarges a smaller photo. Cards list the original displayed resolution and working file size. Keep the originals separately for delivery. Select a thumbnail. Use Earlier, Later and Set as cover to arrange the job. Open EXIF & GPS to verify or enter metadata. GPS altitude is not height above ground. Camera time can lack a time zone.
3. Click for a pin or drag a shape. Circles start at the center. Select a number and enter priority, location and an observation. Quick-Insert appends text for review. Check every phrase against the photo. Drag any number to move it. Use zoom and Pan for detail. To create a comparison, attach an earlier file to the current plate, check both dates and match perspective. The slider does not register the two photos. Numbers follow plate order. Undo restores recent drawing, deletion and clearing operations for the current editor session.
4. **Save project file** embeds working images, comparisons and edits in a portable `.uao.json`. Use **Load project file** to reopen it. The browser keeps one automatic IndexedDB draft. Work in one tab. Storage pressure or clearing site data can erase drafts. Use file backups and protect them like original photos, including location data. Files are unencrypted. V1 files retain existing images at their saved resolution. File size, browser memory and available storage still limit large jobs. Split especially large sites into sections.
5. Choose **1-Up Detailed Plates** for full notes or **2-Up Compact Plates** for a photo log with references to the findings index. Comparisons keep a dedicated side-by-side page. The index and GPS references continue on additional pages as needed.
6. Choose **Preview & Export PDF**, check every plate, then **Print / Save as PDF** in Chrome. Choose Letter, portrait, 100% scale, no margins, browser headers and footers off, background graphics on. Review long notes and page breaks before sending. Demo pages carry a simulation label. Start a new job for real client work.

7. **Export Interactive HTML Report** produces a single file. Open it in a browser with JavaScript enabled. Some mail clients block HTML attachments or disable scripting in previews. Use a client-approved transfer method. The report includes camera coordinates and site details. Only following a Maps link sends coordinates to Google. No map loads automatically.

All image processing is client-side. Fonts are bundled locally. The development server binds to loopback. The studio has no submission endpoint, analytics or cloud sync.

## Operations

The [flight checklist](docs/ops/preflight-and-shotlist.md), [draft agreement](docs/ops/client-agreement-template.md) and [outreach kit](docs/ops/b2b-outreach-kit.md) are repository resources excluded from both builds. This repository is public. Complete templates only in private job folders and have a New York attorney review the agreement before use.

## Verify

```sh
npm run check
npm run build
CHROME_BIN="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node scripts/smoke.mjs
```

The first command runs TypeScript without emitting files and checks copy in both apps, the brand package and the ops templates, then exercises annotation geometry. The second builds both apps. The optional smoke test runs against both development servers and the static builds with a fresh browser profile and synthetic data. GitHub Actions also runs these checks on code pushes to main. Use real human review for claims, flight decisions and client-provided text.

## Deploy only the web app

In Cloudflare Pages, connect this GitHub repository, select `main`, leave the root directory at the repository root, and use the following build settings.

| Setting | Value |
| --- | --- |
| Framework | None (custom) |
| Node version | 22.12 or later |
| Build command | `npm run build:web` |
| Output directory | `apps/web/dist` |

For a manual static upload, run `npm run build:web` locally and upload only the contents of `apps/web/dist`. Keep `apps/report-studio`, project files and client imagery off the public host. Check the deployed form, links and mobile layout. [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
