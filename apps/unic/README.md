# UniC for Rocket.Chat

Check Uni language snippets in-channel (static, check-only; Rocket.Chat Apps cannot execute host binaries).

By SimoesCTT. Rocket.Chat App (TypeScript, Apps-Engine), ported from the
[UniC Mattermost plugin](https://github.com/SimoesCTT/unic-mattermost-plugin)
with the same logic and rule codes. No external services, no telemetry.

## Use

- `/unic check <code>` — static check of a Uni snippet (code fence optional).
- `/unic help` — usage and a sample program.

**Check-only, honestly:** Rocket.Chat Apps run in the Apps-Engine sandbox and
cannot execute a host binary, so this app cannot compile or run snippets
(unlike the Mattermost plugin, where an admin may opt in to a configured
`unic` binary, disabled by default). It checks the 16 KiB size cap, delimiter
balance (string/comment aware), entry point and obvious shapes. Nothing is
executed. Full compile/run across VM/C/JS/Python/Rust/WASM/x86-64 back ends
is the UniC product.

## Install (private app)

In your Rocket.Chat workspace: Marketplace → Private Apps → Upload App,
choose the packaged zip (`rc-apps package --no-compile` in this folder), then
configure the app settings. Marketplace listing: see `../../SUBMISSION.md`.

## Original package

- Original: https://github.com/SimoesCTT/UniC
- Ready-to-use Linux build: [Buy on Payhip](https://payhip.com/b/OZlFm).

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
