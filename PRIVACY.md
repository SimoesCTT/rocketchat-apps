# Privacy Policy — SimoesCTT Rocket.Chat Apps

Last updated: 2026-12-22
Publisher: Americo Simoes (SimoesCTT)
Contact: amexsimoes@gmail.com

This policy covers the free Rocket.Chat Marketplace apps published by
SimoesCTT: ferrilint, Tesseract, UniC, Riemann, Watchtower and Constantine.

## What the apps collect

Nothing leaves your Rocket.Chat workspace.

- **No telemetry.** The apps send no usage data, analytics or crash reports
  to SimoesCTT or any third party.
- **No external services.** The apps make no outbound network calls.
- **No advertising, no tracking, no cookies.**

## What the apps store

Everything is stored inside your own Rocket.Chat workspace, under your
workspace administrator's control:

- **Slash-command apps** (ferrilint, Tesseract, UniC) process the text you
  type in the command and reply in-channel. They store nothing.
- **Webhook apps** (Riemann, Watchtower, Constantine) store only the
  **last report per metric, host or robot** so the status command can show
  it. Older reports are overwritten, not accumulated.
- **Webhook secrets** are set by your workspace administrator, are used only
  to authenticate incoming reports, and are **never logged** or displayed.

## Data you send to the apps

Report data (metric values, server health figures, robot status) comes from
your own systems, sent by your own agents to your own workspace. SimoesCTT
never receives, sees or stores it.

## Removal

Uninstalling an app from your workspace removes the app and its stored
last-report data with it.

## Contact

Questions about this policy: amexsimoes@gmail.com
