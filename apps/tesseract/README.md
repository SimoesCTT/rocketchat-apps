# Tesseract for Rocket.Chat

Offline SQL injection pattern analysis for pasted SQL and URL query strings. Never fetches URLs.

By SimoesCTT. Rocket.Chat App (TypeScript, Apps-Engine), ported from the
[Tesseract Mattermost plugin](https://github.com/SimoesCTT/tesseract-mattermost-plugin)
with the same logic and rule codes. No external services, no telemetry.

## Use

- `/tesseract analyze <SQL or URL query string>` — offline analysis, findings posted in-channel.
- `/tesseract help` — usage.

Checks tautologies, `UNION SELECT`, `information_schema`, time-delay
functions, stacked queries, comment truncation, `xp_cmdshell`, `LOAD_FILE`,
`INTO OUTFILE`, error-based extraction, boolean-blind probes, hex literals,
double URL-encoding and quote imbalance. **Never fetches a URL, never
connects to a database** — pure pattern matching on pasted text, so it cannot
be used as an SSRF or scanning tool. Triage aid, not proof of exploitability.

## Install (private app)

In your Rocket.Chat workspace: Marketplace → Private Apps → Upload App,
choose the packaged zip (`rc-apps package --no-compile` in this folder), then
configure the app settings. Marketplace listing: see `../../SUBMISSION.md`.

## Original package

- Original: https://github.com/SimoesCTT/Tesseract-CTT-Rust
- Ready-to-use Linux build: [Buy on Payhip](https://payhip.com/b/25RIu).

## Build / test

```
npm install
npm run compile   # tsc --noEmit against @rocket.chat/apps-engine
npm --prefix ../.. test   # logic unit tests from the monorepo root
```

## Licence

Source-Available Licence 1.0 (see LICENSE). Individual and organisational
use inside Rocket.Chat is permitted; Linux distributions may not package or
redistribute it without prior written permission.

Support: https://github.com/SimoesCTT/rocketchat-apps/issues · amexsimoes@gmail.com
