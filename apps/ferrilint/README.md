# ferrilint for Rocket.Chat

Audit RPM spec files in-channel: permissions, scriptlets, hardening flags and packaging hygiene.

By SimoesCTT. Rocket.Chat App (TypeScript, Apps-Engine), ported from the
[ferrilint Mattermost plugin](https://github.com/SimoesCTT/ferrilint-mattermost-plugin)
with the same logic and rule codes. No external services, no telemetry.

## Use

- `/ferrilint audit <spec text>` — audit pasted RPM spec text (code fence optional) and post findings with a 0–100 hygiene score.
- `/ferrilint help` — usage.

Checks missing identity fields, plain-HTTP sources, network fetches during
`%prep`/`%build`, dangerous scriptlets (`curl | sh`, `rm -rf`, `chmod 777`,
`setenforce 0`, …), world-writable/setuid modes, missing hardening flags and
missing `%check`/`%changelog`. Spec-text subset only; auditing built
RPM/CPIO/ELF artifacts is the full ferrilint product. Nothing is executed.

## Install (private app)

In your Rocket.Chat workspace: Marketplace → Private Apps → Upload App,
choose the packaged zip (`rc-apps package --no-compile` in this folder), then
configure the app settings. Marketplace listing: see `../../SUBMISSION.md`.

## Original package

- Original: https://github.com/SimoesCTT/ferrilint
- Ready-to-use Linux build: [Buy on Payhip](https://payhip.com/b/UzBgk).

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
