# Image and branding guide

The original flight graphic and demo diagrams ship with the source. No map tiles, remote fonts, customer photos or third-party drone renders are needed.

| Slot | Source | Replacement |
| --- | --- | --- |
| Header and report logo | `packages/brand/Logo.tsx` | The wordmark takes its text from the shared config. Preserve the 52 × 40 emblem viewBox and currentColor for light and dark uses. |
| Hero aircraft | `apps/web/src/FlightGraphic.tsx` | For a cutout, put a transparent 1600 × 1180 WebP at `apps/web/public/aircraft.webp` and return `<img className="airframe" src="/aircraft.webp" alt="" />` in FlightGraphic. Keep the aircraft centered with space around the rotors. |
| Hero backdrop | `.hero` in `apps/web/src/web.css` | For a wide flight photo, put a 2400 × 1350 optimized WebP in the same public folder. Layer a dark left-to-right overlay over the image and check title contrast. Keep the subject on the right. Check the stacked mobile layout separately. |
| Services | `symbols` in `apps/web/src/main.tsx` | The six custom line drawings use 40 × 40 coordinates and follow the order of services in the brand config. |
| Roof overview and two details | `packages/brand/demo.ts` | The views share one original vector roof scene. To substitute cleared images, use embedded JPEG or PNG data URLs, update aspect to displayed width divided by height and reposition each finding. Keep the demo label and use fictional telemetry. |
| Client cover and plates | Local studio only | Drop originals into Photos & annotations. The cover follows Set as cover. Plates use the full aspect ratio. Do not place real jobs in a public folder. |

Finding positions are measured in percent from the top-left of the displayed image. Each shape stores a start and an end point. After cropping, rotation or substitution, review every overlay in the browser and in a printed PDF. Remove identifying details and embedded location data from any assets cleared for public release.

## Link previews

The web build injects brand metadata and service areas into the initial HTML. The Worker resolves URLs against the requested origin. The favicon is the small emblem in `apps/web/public/favicon.svg`. The 1200 × 630 PNG in `apps/web/public/og-card.png` uses the site's original flight drawing and local fonts. After a brand change, run the Chrome smoke test described in README, inspect `review/og-card.png` and replace the public PNG. Check the separate PDF snapshot too.
