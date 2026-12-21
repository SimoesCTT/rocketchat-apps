# Riemann for Rocket.Chat

Metric anomaly alerts for ops channels: EWMA residual detection over a secret-authenticated webhook.

By SimoesCTT. Rocket.Chat App (TypeScript, Apps-Engine), ported from the
[Riemann Mattermost plugin](https://github.com/SimoesCTT/riemann-mattermost-plugin)
with the same logic and rule codes. No external services, no telemetry.

## Use

POST metric samples to the app webhook endpoint (App Info → APIs → `webhook`)
with header `X-Riemann-Secret: <secret>`:

```json
{"metric": "api.latency_ms", "value": 812.5}
```

Optional: `threshold` (absolute alert level), `room_id` (override alert room).
EWMA mean/variance per metric (alpha 0.2, persisted), 8-sample warmup, then
alerts when the residual exceeds the configured z-score threshold.

- `/riemann status` — settings and tracked metrics.
- `/riemann test` — synthetic spike through the detector.
- `/riemann help` — usage.

Compact EWMA detector for chat alerting, **not** the full Riemann-CTT
Reservoir model.

## Install (private app)

In your Rocket.Chat workspace: Marketplace → Private Apps → Upload App,
choose the packaged zip (`rc-apps package --no-compile` in this folder), then
configure the app settings. Marketplace listing: see `../../SUBMISSION.md`.

## Original package

- Original: https://github.com/SimoesCTT/Riemann-CTT-Reservoir
- Full Riemann-CTT Reservoir: [Payhip](https://payhip.com/b/6zHrs).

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
