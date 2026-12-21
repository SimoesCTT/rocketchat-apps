# SimoesCTT Rocket.Chat Apps

Six Rocket.Chat Apps (TypeScript, Apps-Engine) by Americo Simoes (SimoesCTT),
ported from the Mattermost plugins with the same logic and rule codes.
No external services, no telemetry.

| App | What it does | Original package |
|---|---|---|
| [ferrilint](apps/ferrilint) | `/ferrilint audit <spec>` — RPM spec audit in-channel, 0–100 hygiene score | [ferrilint](https://github.com/SimoesCTT/ferrilint) · [Payhip](https://payhip.com/b/UzBgk) |
| [Tesseract](apps/tesseract) | `/tesseract analyze <SQL>` — offline SQLi pattern analysis, never fetches URLs | [Tesseract CTT](https://github.com/SimoesCTT/Tesseract-CTT-Rust) · [Payhip](https://payhip.com/b/25RIu) |
| [UniC](apps/unic) | `/unic check <code>` — static Uni snippet check (**check-only**: Apps-Engine sandbox cannot execute host binaries) | [UniC](https://github.com/SimoesCTT/UniC) · [Payhip](https://payhip.com/b/OZlFm) |
| [Riemann](apps/riemann) | EWMA metric anomaly alerts via secret-authenticated webhook + `/riemann status` | [Riemann-CTT Reservoir](https://github.com/SimoesCTT/Riemann-CTT-Reservoir) · [Payhip](https://payhip.com/b/6zHrs) |
| [Watchtower](apps/watchtower) | Linux server health alerts (disk/memory/load/failed services) via webhook + `/watchtower status` | [Watchtower S$299/mo](https://buy.stripe.com/cNi3co6aze4p7ZL1rlbbG06) · [Server Audit S$499](https://buy.stripe.com/aFa3co0Qf3pL1BnfibbbG05) |
| [Constantine](apps/constantine) | **Read-only** robot fleet status/fault alerts via webhook + `/constantine status`. Never controls a robot. | [Constantine](https://github.com/SimoesCTT/Constantine-Rust-Platform) · [Payhip](https://payhip.com/b/A96nj) |

Webhook apps (Riemann, Watchtower, Constantine) expose a public API endpoint
named `webhook` (App Info → APIs shows the full URL), authenticated by a
secret header (`X-Riemann-Secret` / `X-Watchtower-Secret` /
`X-Constantine-Secret`). The webhook is disabled until an admin sets the
secret in the app settings; alerts post to the configured alert room.

## Install (private app, today)

Marketplace → Private Apps → Upload App, choose
`apps/<name>/dist/simoesctt-<name>_0.1.0.zip` (build it first, below), then
configure settings. Marketplace submission steps: [SUBMISSION.md](SUBMISSION.md).

## Build / test / package

```
npm install
npm run compile   # tsc --noEmit for all six apps vs @rocket.chat/apps-engine 1.69
npm test          # 21 logic unit tests (node --test)
npm run package   # rc-apps package --no-compile for all six (source zips)
```

## Licence

Source-Available Licence 1.0 per app (see each `apps/<name>/LICENSE`).
Individual and organisational use inside Rocket.Chat is permitted; Linux
distributions may not package or redistribute without prior written permission.

Support: https://github.com/SimoesCTT/rocketchat-apps/issues · amexsimoes@gmail.com
