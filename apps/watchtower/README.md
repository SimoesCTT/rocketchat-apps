# Watchtower for Rocket.Chat

Linux server health alerts: disk, memory, load and failed services via a secret-authenticated webhook.

By SimoesCTT. Rocket.Chat App (TypeScript, Apps-Engine), ported from the
[Watchtower Mattermost plugin](https://github.com/SimoesCTT/watchtower-mattermost-plugin)
with the same logic and rule codes. No external services, no telemetry.

## Use

A tiny agent on each Linux host POSTs a health report to the app webhook
endpoint (App Info → APIs → `webhook`) with header
`X-Watchtower-Secret: <secret>`:

```json
{"host":"web-1","disk_used_percent":93.2,"memory_used_percent":61.0,
 "load1":3.4,"cpu_count":4,"failed_services":["nginx.service"]}
```

Alerts post only on threshold breach; healthy reports are stored silently.

- `/watchtower status` — last report per host.
- `/watchtower test` — synthetic unhealthy report.
- `/watchtower help` — usage.

This app is the free in-chat alerting piece of the Watchtower managed
monitoring service.

## Install (private app)

In your Rocket.Chat workspace: Marketplace → Private Apps → Upload App,
choose the packaged zip (`rc-apps package --no-compile` in this folder), then
configure the app settings. Marketplace listing: see `../../SUBMISSION.md`.

## Original package

- Original: https://www.facebook.com/profile.php?id=1563465390172845
- Managed service: [Watchtower — S$299/month per server](https://buy.stripe.com/cNi3co6aze4p7ZL1rlbbG06), starting with a fixed-price [Server Audit — S$499](https://buy.stripe.com/aFa3co0Qf3pL1BnfibbbG05).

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
