# Constantine for Rocket.Chat

Read-only robot fleet status and fault alerts. Never controls a robot; safety interlocks stay on the robot.

By SimoesCTT. Rocket.Chat App (TypeScript, Apps-Engine), ported from the
[Constantine Mattermost plugin](https://github.com/SimoesCTT/constantine-mattermost-plugin)
with the same logic and rule codes. No external services, no telemetry.

## Use

> **SAFETY: This app NEVER controls a robot.** It only receives and displays
> status. No motion, start, stop, or e-stop-reset commands exist, by design.
> Safety interlocks stay on the robot itself.

Fleet agents POST status JSON to the app webhook endpoint (App Info → APIs →
`webhook`) with header `X-Constantine-Secret: <secret>`:

```json
{"robot_id":"arm-01","state":"running","battery_percent":73,
 "fault_codes":[],"estop":false}
```

Alerts on e-stop, fault state, offline, any fault code, or low battery
(unless charging). States: `idle`, `running`, `paused`, `charging`, `fault`,
`estop`, `offline`, `maintenance`.

- `/constantine status` — last report per robot.
- `/constantine test` — synthetic fault report.
- `/constantine help` — usage.

## Install (private app)

In your Rocket.Chat workspace: Marketplace → Private Apps → Upload App,
choose the packaged zip (`rc-apps package --no-compile` in this folder), then
configure the app settings. Marketplace listing: see `../../SUBMISSION.md`.

## Original package

- Original: https://github.com/SimoesCTT/Constantine-Rust-Platform
- Buy Linux Constantine: https://payhip.com/b/A96nj (US$29.99).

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
