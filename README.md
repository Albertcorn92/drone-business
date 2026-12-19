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
- The business inbox comes from `brand.email`. After changing it, run `npm run sync:contact` to refresh the Markdown templates, check your Worker secrets and regenerate both demos. The form posts to the same site's `/api/quote`. With no configured route the visitor can copy JSON or open a draft. Vite alone serves the UI. Use Wrangler to run the endpoint locally.
- Keep `part107Verified` and `coiAvailable` off until you confirm the respective statements. Authorization depends on each mission. The certificate default is blank. Enter private details in the studio. Treat shared configuration and Git history as public. Never commit credentials, secrets, client data, images or exports.

- **Mission Scope Estimator** uses illustrative plate counts per visit. Review the counts in [Estimator.tsx](apps/web/src/Estimator.tsx) against your workflow. Set your own ranges in `brand.priceRanges` before changing `showBallparkPricing` to true. Amounts are public source placeholders, not market research. A zero `travelRadiusMiles` means travel is confirmed by address. Priority requests need confirmation.
- The [public demo](apps/web/public/Upstate-Aerial-Ops-Demo.pdf) is a static snapshot. After branding or template changes, load the simulated job and regenerate the five-page PDF in detailed mode. Replace only that public file. CI also generates `review/sample.pdf` and `review/interactive.html` from simulated data. Check names, page count and GPS labels before release.

## Test original drone photos locally

After `npm ci`, run `npm run test-photos`. On a Mac, run `open client-jobs/test-drone-photos`. The script downloads up to five original [OpenDroneMap Helenenschacht](https://github.com/OpenDroneMap/odm_data_helenenschacht) Autel JPEGs (about 75 MB). It checks file sizes, JPEG markers and GPS with Studio’s installed exifr parser. It skips failed samples and reuses verified local files.

1. Back up any active project. Run `npm run dev:studio`, start a separate test job and drop the JPEGs into **Photos & annotations**.
2. Check **EXIF & GPS** for coordinates and compare a pin on a distinctive feature at several zoom levels, in PDF preview and in the offline viewer.
3. To exercise compression, select **High** before import. Repeat imports until the estimate exceeds 20 MB. Select **Email-Safe** and check the downloaded HTML in Finder. Save test exports privately.

These third-party images are for local tests only. Never add them to Git, the website, a public report or a real flight log. The ignored `client-jobs/` folder is outside both apps. CI uses synthetic fixtures only.

## Make a report

1. In Report Studio choose **Load Demo Roof Report** for an editable simulation, or create a job and enter the mission, client, aircraft, weather and actual authorization details. IDs increment locally by browser and year. Check uniqueness across devices.
2. In **Studio settings**, choose a long-edge limit for new imports. Standard uses 2000 px at 85% JPEG quality and High uses 3000 px at 92%. In **Photos & annotations**, browse or drop JPEG and PNG files. The studio reads EXIF from each original before creating a working JPEG. It never enlarges a smaller photo. Cards list the original displayed resolution and working file size. Keep the originals separately for delivery. Select a thumbnail. Use Earlier, Later and Set as cover to arrange the job. Open EXIF & GPS to verify or enter metadata. GPS altitude is not height above ground. Camera time can lack a time zone.
3. Click for a pin or drag a shape. Circles start at the center. Select a number and enter priority, location and an observation. Quick-Insert appends text for review. Check every phrase against the photo. Drag any number to move it. Use zoom and Pan for detail. To create a comparison, attach an earlier file to the current plate, check both dates and match perspective. The slider does not register the two photos. Numbers follow plate order. Undo restores recent drawing, deletion and clearing operations for the current editor session.
4. **Save project file** embeds working images, comparisons and edits in a portable `.uao.json`. Use **Load project file** to reopen it. The browser keeps one automatic IndexedDB draft. Work in one tab. Storage pressure or clearing site data can erase drafts. Use file backups and protect them like original photos, including location data. Files are unencrypted. V1 files retain existing images at their saved resolution. File size, browser memory and available storage still limit large jobs. Split especially large sites into sections.
5. Choose **1-Up Detailed Plates** for full notes or **2-Up Compact Plates** for a photo log with references to the findings index. Comparisons keep a dedicated side-by-side page. The index and GPS references continue on additional pages as needed.
6. Choose **Preview & Export PDF**, check every plate, then **Print / Save as PDF** in Chrome. Choose Letter, portrait, 100% scale, no margins, browser headers and footers off, background graphics on. Review long notes and page breaks before sending. Demo pages carry a simulation label. Start a new job for real client work.

7. **Export Interactive HTML Report** produces a single file. Open it in a browser with JavaScript enabled. Some mail clients block HTML attachments or disable scripting in previews. Use a client-approved transfer method. The report includes camera coordinates and site details. Only following a Maps link sends coordinates to Google. No map loads automatically.

All image processing is client-side. Fonts are bundled locally. The development server binds to loopback. The studio has no submission endpoint, analytics or cloud sync.

## Local post-job workflow

- **Email size.** The live meter estimates the standalone HTML, including the prior images in comparisons. Choose **Studio settings → Email-Safe (<20 MB)** to use Standard for new imports and fit an export copy to 20,000,000 bytes. The exporter accounts for base64 and markup, reallocates unused image space and checks the final file. It preserves project images and PDF quality. If it cannot fit the report, split the job. Check total message size separately, especially with an attached PDF. Some recipients block HTML altogether.
- **Client viewer.** Open the file in a full browser. Copy Findings Summary includes every priority and plate regardless of the current filter. If clipboard permission is unavailable, copy the selected text manually. Print / Save PDF includes all plates. The studio PDF remains the detailed branded format.
- **Handoff & Billing.** Add an optional link, copy the subject and body, and attach the reviewed files manually. Enter quantities, rates, fees and terms. When enabled, the manual tax rate applies to the entire subtotal including fees. Confirm the applicable treatment before using it. Print the invoice draft independently. The project and local draft store invoice details. Client reports omit billing fields and the optional media link. Keep `paymentInstructions` in the public brand config generic. Enter private instructions locally.
- **Mission details → Save to Local Flight Log.** Use a distinct job ID and date combination per mission, with positive whole minutes. Re-saving that pair asks before replacing the log entry. Flight Log lists entries, excludes simulated data from totals and exports a labeled CSV including demo rows. The log lives separately in IndexedDB on the same browser profile and origin. Project files do not back it up. Export regularly before clearing browser storage. This is a local business record, with no automatic filing.
- V1 and V2 projects open in V3. Keep an original project backup before resaving in the newer format.

## Operations

Start with the [launch checklist](docs/ops/launch-checklist.md) for GitHub visibility, Cloudflare and inbox setup.

The [flight checklist](docs/ops/preflight-and-shotlist.md), [draft agreement](docs/ops/client-agreement-template.md) and [outreach kit](docs/ops/b2b-outreach-kit.md) are repository resources excluded from both builds. Treat repository content as public. Complete templates only in private job folders and have a New York attorney review the agreement before use.

## Verify

```sh
npm run check
npm run build
CHROME_BIN="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node --experimental-strip-types scripts/smoke.mjs
```

The first command runs TypeScript without emitting files and checks copy in both apps, the brand package and the ops templates, then exercises annotation geometry. The second builds both apps. The optional smoke test runs against both development servers and the static builds with a fresh browser profile and synthetic data. GitHub Actions also runs these checks on code pushes to main. Use real human review for claims, flight decisions and client-provided text.

## Deploy the website with Cloudflare Workers

The root [wrangler.jsonc](wrangler.jsonc) bundles [the Worker](apps/web/src/worker.ts) and only the public web build. Report Studio, internal documents and job files stay off Cloudflare. A static upload by itself has no quote handler.

### Connect GitHub

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/) choose **Workers & Pages → Create application → GitHub**. Authorize access to the repository and select **Albertcorn92/drone-business**. Choose a Worker project.
2. Use the settings below. The Worker name must match the root Wrangler file. If the name is taken, change both together.
3. Select **Save and Deploy**. Open the generated workers.dev address. The root Worker supplies the live origin for canonical, OpenGraph and Twitter image URLs. Configure a custom domain on the Worker if desired. Test using the final URL.
4. Add runtime secrets as described below. Until then, quote delivery stays in fallback mode.

| Setting | Value |
| --- | --- |
| Worker name | `upstate-aerial-ops` |
| Production branch | `main` |
| Root directory | Repository root, leave default |
| Build command | `npm run build:web` |
| Deploy command | `npx --yes wrangler@4 deploy` |
| Node | 22.12+ (set `NODE_VERSION` in build settings if needed) |
| Static assets | `./apps/web/dist`, binding `ASSETS` in Wrangler |
| Script | `apps/web/src/worker.ts`, selected in Wrangler |

### Connect delivery

In **Workers & Pages → upstate-aerial-ops → Settings → Variables and Secrets → Add**, choose **Secret**. Paste each name and its value, use **Add variable** for more entries, then deploy the changes. Use the deployed Worker's runtime settings. Build variables, GitHub and browser code must never contain delivery keys or webhook URLs.

| Delivery option | Worker secrets |
| --- | --- |
| Resend | `RESEND_API_KEY` for sending and `QUOTE_TO_EMAIL` for the monitored inbox. For production also set `QUOTE_FROM_EMAIL` to a sender on your verified Resend domain. Without a sender the Worker uses Resend’s testing address `onboarding@resend.dev` for testing with your own Resend account inbox. |
| Formspree | Set `QUOTE_WEBHOOK_URL` to the form’s full HTTPS endpoint from **Integration**. Confirm the notification inbox in Formspree. Leave `RESEND_API_KEY` unset. |
| Other webhooks | `QUOTE_WEBHOOK_URL` with the complete private HTTPS endpoint. Slack incoming hooks and Discord webhooks get platform-specific payloads. Other JSON endpoints get the quote fields. Use an approved private destination for contact and site details. |

The React quote form submits only to `/api/quote`. The Worker forwards validated fields to Formspree as JSON. A visitor email sets the [reply address](https://help.formspree.io/articles/building-your-form/special-fields), while phone-only requests use `phone`. The Worker adds a subject and passes site details, estimator choices and access notes. An unconfirmed response keeps the email and copy options available.

When both Resend keys are present, Resend takes priority. A failed delivery attempt does not retry through another service. The Worker accepts JSON up to 12 KiB, checks the contact and site fields, looks for a blank honeypot and requires 1.8 seconds on the page. These are basic spam checks. Add Cloudflare rate limiting for the POST route if needed. The handler does not keep a quote database.

### Test before sharing

1. Submit a synthetic quote using your own contact details and wait for **Request Sent**. This means provider acceptance. Confirm receipt in your actual inbox or webhook destination before advertising the form. Check the Resend sender domain or webhook permissions if delivery fails.
2. Test the PDF link, the drawer on a phone, and the live site's `/og-card.png` and `/favicon.svg`. Share the final HTTPS URL in a new message. Messaging clients may cache earlier previews.
3. For local Worker testing run `npm run build:web`, then `npx --yes wrangler@4 dev` at the repository root. Omit secrets for fallback testing. To exercise real delivery use only a controlled test destination and an ignored root `.dev.vars` file. Configured providers receive real submissions.

References · [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) · [Static asset routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) · [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [Resend API](https://resend.com/docs/api-reference/emails/send-email)
