# Rocket.Chat Marketplace submission — gate check and exact steps

Checked 2026-12-22 against official Rocket.Chat docs. **Not submitted**:
submission requires accounts in Americo's name (below), and creating those
was out of scope. Everything else is packaged and ready.

## Gate findings (official docs)

- **Accounts required for both routes** (CLI and portal): a Marketplace
  Publisher portal account **and** a Rocket.Chat Cloud account.
  https://docs.rocket.chat/docs/app-submission-to-the-marketplace
  - Cloud: https://cloud.rocket.chat/register (name, email, password,
    accept terms/privacy, confirm email).
  - Publisher: https://marketplace.rocket.chat/publisher/register
- **App model**: TypeScript Apps-Engine app (`app.json` manifest + class
  extending `App`), packaged as a **source** zip with
  `rc-apps package --no-compile` (Marketplace evaluates source, not compiled
  code), or submitted as a draft via `rc-apps submit` and finished in the
  portal. https://docs.rocket.chat/docs/create-an-app and
  https://docs.rocket.chat/docs/app-submission-to-the-marketplace
- **Pricing/fees**: pricing types are Free, One-time purchase, or
  Subscription (USD, per workspace). A **paid** app must connect a Stripe
  account before submission; paid apps cannot be submitted via CLI, only the
  portal. The docs page states no listing fee and no revenue-share figure —
  confirm the current split in the publisher portal before choosing paid.
  These six are packaged as **Free** (funnel to Payhip/Stripe originals, same
  model as the Mattermost plugins), so no Stripe connection is needed.
- **Review**: submit-for-review → Draft → Compiling/Compiled → Approved (or
  Reviewed with reasons by email) → publisher publishes. Content guidelines:
  short description ≤45 chars, long ≤1000 chars, screenshots 1200×600 (max 5),
  privacy-policy summary, documentation URL, support/author details.
  https://docs.rocket.chat/docs/content-guidelines
- **Licence constraints**: docs require submitting app **source** for review;
  no rule found requiring an open-source licence for Marketplace apps.
  Source-Available Licence 1.0 is included per app; if review objects, that
  is a decision for Americo (do not relicence without his say-so).
- **UniC execution**: Apps-Engine apps are sandboxed (no host binary
  execution), so UniC ships check-only, stated plainly in-app and in its
  README. Constantine is read-only by design (never controls a robot).

## Ready packages (source zips, `rc-apps package --no-compile`, verified)

| App | Zip | Short description (≤45) |
|---|---|---|
| ferrilint | `apps/ferrilint/dist/simoesctt-ferrilint_0.1.0.zip` | RPM spec audit in-channel |
| Tesseract | `apps/tesseract/dist/simoesctt-tesseract_0.1.0.zip` | Offline SQLi pattern analysis |
| UniC | `apps/unic/dist/simoesctt-unic_0.1.0.zip` | Uni snippet checker (check-only) |
| Riemann | `apps/riemann/dist/simoesctt-riemann_0.1.0.zip` | EWMA metric anomaly alerts |
| Watchtower | `apps/watchtower/dist/simoesctt-watchtower_0.1.0.zip` | Linux server health alerts |
| Constantine | `apps/constantine/dist/simoesctt-constantine_0.1.0.zip` | Read-only robot fleet alerts |

Rebuild any time: `npm install && npm run package` at the repo root.
Verified before packaging: `tsc --noEmit` clean for all six against
@rocket.chat/apps-engine 1.69, 21/21 logic unit tests pass, all six
`rc-apps package --no-compile` succeed. Not yet tested on a live
Rocket.Chat server (no workspace available) — install one as a Private App
first if a test workspace exists.

## Exact steps for Americo (only he can do these)

1. Create the Rocket.Chat Cloud account: https://cloud.rocket.chat/register
   (confirm the email link).
2. Create the publisher account:
   https://marketplace.rocket.chat/publisher/register (same email).
3. For each app: Publisher portal → **Apps → New App** → upload the zip from
   the table above → name/category/language (suggested category:
   Developer Tools / Productivity; language English) → pricing **Free** →
   screenshots (1200×600, take from a test workspace or reuse app icon art),
   short description from the table, privacy summary: "No external services,
   no telemetry. Webhook apps store only the last report per
   metric/host/robot in the workspace; secrets are admin-set and never
   logged." → documentation URL:
   `https://github.com/SimoesCTT/rocketchat-apps/tree/main/apps/<name>` →
   **Submit for Review**.
4. Watch email for Draft → Compiled → Approved/Reviewed; after approval,
   publish from the portal. Reply to any reviewer questions (marketplace@
   rocket.chat per the content guidelines) — do not change the licence
   without deciding it yourself.

Alternative after step 2: `cd apps/<name> && npx @rocket.chat/apps-cli submit`
(free apps only; still finishes in the portal as a draft).
