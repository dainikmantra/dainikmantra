# DainikMantra — Production Readiness Report

- **Date:** 2026-12-21
- **Branch:** `chore/production-readiness-audit`, based on `main` @ `518e8a6`
- **Scope:** Android app (`apps/mobile`), website (`apps/web`), shared package, Supabase SQL and Edge Functions.

## Release decision: **NOT READY FOR PRODUCTION**

The engineering base is sound. RLS was verified on the live database, and the payment code is now hardened and unit-tested. Several **critical product gaps** still block a public launch, and none of them is a code defect that can be fixed safely without your decision or credentials:

1. **Payments are not connected.** The Razorpay Edge Functions are not deployed (live probe: HTTP 404) and the app never calls them. The Android paywall locks Jaap, Rashifal, Music and Mantra details, but no real user can unlock them, while the screen advertises a ₹1 trial and ₹999/month.
2. **Premium content is not protected on the server.** All published content is readable with the public anon key. The paywall is only a blur in the app.
3. **Content is not production-grade.** Every live Rashifal row is demo content (24 demo rows, 0 real). 16 of the 25 published mantras are still `NEEDS_REVIEW`.
4. **Legal and contact pages are placeholders.** The support email is `support@dainikmantra.example`, and the "Legal Placeholder — Review Before Launch" badges are still shown. The privacy text also promises account deletion, which does not exist yet.
5. **No end-to-end, device or browser testing has been run yet.** The checks in this report are static checks, unit tests, builds and live read-only database probes.

Recommended path: **READY FOR STAGING** (internal testers only) once the preview APK from this branch is smoke-tested on a device.

---

## 1. Audit summary

| Area | Status | Notes |
|---|---|---|
| Android app | Works, with business blockers | Builds, exports and passes 20/20 expo-doctor checks. Several real bugs were fixed. The paywall cannot be passed (no payments). |
| Website | Works | Builds. 404 page, code splitting and titles added. Legal and contact pages are placeholders. No SEO domain, sitemap or OG tags. |
| Backend / Edge Functions | Code hardened, **not deployed** | Payment logic now has 7 unit tests. Deno type-checking and deployment were not possible here (no Deno or Supabase CLI). |
| Database / RLS | **PASS** for privacy | Verified live: anon cannot read any user table, subscriptions or webhook events. Users cannot write their own subscription (verified in SQL grants and policies). |
| Authentication | Partially verified | Phone OTP code reviewed. Real SMS needs MSG91/Twilio. Not run end to end in this session. |
| Payments | **BLOCKED** | Needs Razorpay Test Mode keys, a plan id, a webhook secret, function deployment and client checkout integration. |
| Security | No critical leaks found | No secrets are tracked in git or its history. Only public keys ship in the apps. 8 moderate/low transitive npm advisories. |
| Performance | Improved | Web initial JS went from 927 kB to 805 kB. Further gains need the static data split (see remaining issues). |

## 2. Completed work (this branch)

| # | Severity | Issue | Fix | Files |
|---|---|---|---|---|
| 1 | Critical | Payment test mode **accepted live `rzp_live_` keys**, so real charges could occur while flagged "test" | Mode and key validation: test requires a test key, live requires a live key | `supabase/functions/_shared/subscriptionLogic.ts`, `razorpay-create-subscription` |
| 2 | High | Starting checkout again **overwrote an active or trialling subscription** to `pending` (paying user loses access) | Returns 409 when an entitlement exists | `razorpay-create-subscription` |
| 3 | High | Supabase write errors were ignored, so a failed write could still report success | `mustSucceed` on every write. Webhook returns 500 so Razorpay retries | all Razorpay functions, `_shared/http.ts` |
| 4 | High | A webhook that failed once was **dropped forever** (its retry was treated as a duplicate). A random event-id fallback broke idempotency | Failed or stale events are re-processed; stable event id | `razorpay-webhook` |
| 5 | Medium | Out-of-order webhook events could downgrade `active` to `trial` | Guarded status transitions | `subscriptionLogic.ts` |
| 6 | Medium | User-facing functions had no CORS preflight, and invalid JSON caused crashes | Preflight, JSON guards, encoded ids | Razorpay functions |
| 7 | High | Migrations **fail on a fresh database** (`rls_auto_enable()` does not exist there) | Guarded `REVOKE` (same effect where the function exists) | `supabase/migrations/20261216181500_…sql` |
| 8 | High | Android: **switching tracks stopped playback**, because expo-audio re-creates the player whenever its source changes | Frozen initial source; switching uses `replace()` | `apps/mobile/src/context/MobileStateContext.tsx` |
| 9 | High | Offline Jaap sessions could be **uploaded to the next account** that logs in | Queue items carry `ownerUserId`; flush filters by owner | `offlineCache.ts`, both `userSyncService.ts`, `types.ts` |
| 10 | Medium | Logout left the previous user's favourites and history visible | Cleared on logout (mobile and web) | both state contexts |
| 11 | Medium | Jaap could count past the target (109/108), and undo-then-recount created **duplicate completed sessions** | Counting and undo blocked after completion | both state contexts |
| 12 | Medium | Android Pooja: choosing a deity snapped back to the deep-link deity | Param applied once | `apps/mobile/app/(tabs)/pooja.tsx` |
| 13 | Medium | New users got fake pre-filled favourites and a sample playlist | Empty defaults | `offlineCache.ts`, `storageService.ts` |
| 14 | Medium | Failed preference and favourite syncs were silent | Translated sync notice | `MobileStateContext.tsx` |
| 15 | High | Production users were told to use "Development Simulation", "Supabase Test Phone Numbers" or "configure environment variables" | Plain production copy (hi/en) | `translations.ts`, `phoneAuthService.ts`, `errorMessages.ts` |
| 16 | High | Demo Rashifal was presented as today's horoscope | Visible translated demo disclosure (Android and web) | `rashifal.tsx`, `RashifalPage.tsx` |
| 17 | Medium | Web: unknown `/deities/x` showed Shiva and unknown `/mantras/x` showed the first mantra; `*` silently redirected | Real 404 and not-found pages | `apps/web/src/App.tsx`, `NotFoundPage.tsx` |
| 18 | Medium | Web: `?next=` was used unvalidated after login | Same-site relative paths only | `AuthPage.tsx` |
| 19 | Medium | Web: one 927 kB bundle; every page had the same title | Route-level `lazy()` (805 kB initial); per-route bilingual titles | `App.tsx` |
| 20 | High | Web reminders looked active but the web never sends notifications | States that delivery is by the Android app; translated permission state; correct vibration message | `ProfilePage.tsx`, `SettingsPage.tsx` |
| 21 | Low | Dead code; undeclared `expo-asset`; stale `reset-password` deep link; no not-found screen | Removed, declared, dropped; branded `+not-found` | `apps/mobile/*` |

## 3. Testing report

| Test | Method | Expected | Actual | Result |
|---|---|---|---|---|
| TypeScript (shared, mobile, web) | `npm run typecheck` | 0 errors | 0 errors | **PASS** |
| Shared unit tests (i18n, entitlement, content, media) | `npm run test:shared` | all pass | 14/14 | **PASS** |
| Payment logic unit tests (mode guard, overwrite guard, transitions, idempotency, HMAC, ₹1 refund guard) | `npm run test:functions` | all pass | 7/7 | **PASS** |
| Web production build | `npm run build:web` | builds | built; initial chunk 805 kB, pages split | **PASS** |
| Android JS bundle | `npx expo export --platform android` | exports | 4.1 MB Hermes bundle | **PASS** |
| Expo project health | `npx expo-doctor` | no issues | 20/20 | **PASS** |
| RLS: anon reads profiles, preferences, favourites, jaap_sessions, user_roles | live REST probe with public key | 0 rows | 0 rows each | **PASS** |
| RLS: anon reads subscriptions and webhook events | live REST probe | denied | HTTP 401 / 42501 | **PASS** |
| RLS: anon sees unpublished mantras | live REST probe | 0 | 0 | **PASS** |
| Storage: anon lists private `user-profiles` | live Storage probe | nothing | 0 items | **PASS** |
| Content readiness: Rashifal | live probe | real rows | 24 demo, 0 real | **FAIL** |
| Content readiness: mantra review | live probe | 0 unreviewed published | 16 `NEEDS_REVIEW` published | **FAIL** |
| Edge Functions deployed | live probe | 2xx/4xx | HTTP 404 (not deployed) | **BLOCKED** |
| Dependency vulnerabilities | `npm audit --omit=dev` | none high/critical | 2 low, 6 moderate (transitive: Expo tooling, react-native-svg CSS parser); the only automatic fix downgrades Expo | **PASS with notes** |
| Edge Functions Deno type-check / deploy | `deno check`, `supabase functions deploy` | — | Deno and Supabase CLI not installed here | **NOT TESTED** |
| Phone OTP end to end (test number and real SMS) | device | — | not run | **NOT TESTED** |
| Razorpay Test Mode checkout, verify, webhook, cancel, refund | Razorpay test account | — | needs credentials | **BLOCKED** |
| End-to-end journey (sections 11.D 1–14) | device and browser | — | not run | **NOT TESTED** |
| Browsers (Chrome, Firefox, Edge, Safari), devices and screen sizes | manual or Playwright | — | not run | **NOT TESTED** |
| Negative tests (bad OTP, offline, server failure) | device | — | not run (offline queue and payment guards are unit-covered) | **NOT TESTED** |

## 4. Remaining issues

### Critical: need your decision or credentials

| Issue | Impact | Proposed fix / next step |
|---|---|---|
| Payments not integrated (functions undeployed, no client checkout) | Paywalled features are unreachable for real users | Either (a) connect Razorpay Test Mode: set `RAZORPAY_KEY_ID`/`SECRET`/`PLAN_ID`/`WEBHOOK_SECRET`/`RAZORPAY_MODE=test`, deploy the 4 functions, add Razorpay checkout to `SubscriptionScreen`, and verify the ₹1 auth + refund behaviour with Razorpay; or (b) launch free and hide the pricing and paywall UI until payments are ready. |
| Server-side premium enforcement | Paywall bypassable with the public anon key | Decide which content is premium. Then add `is_premium` plus a `private.has_active_entitlement()` RLS function, and signed URLs for premium audio (SQL drafted in the DB audit notes). |
| Rashifal has only demo data | Users see generic text daily (now disclosed) | Source and publish real daily Rashifal, or remove the feature for launch. |
| 16 published mantras `NEEDS_REVIEW` | Unverified scripture shown as authoritative | Editorial review, or unpublish until verified (`UPDATE … SET publication_status='DRAFT' WHERE verification_status='NEEDS_REVIEW'`). Needs approval. |
| Legal, privacy and contact placeholders; account deletion promised but missing | Not launchable; Play Store requires an account-deletion path | Provide reviewed legal text and a support email. Build a delete-account Edge Function (auth user + storage cleanup). |
| Real SMS OTP provider | Real users cannot log in unless SMS is configured | Configure MSG91 (DLT template) or Twilio in Supabase Auth; then deploy `send-sms-hook` if MSG91 is used. |

### High / Medium: safe follow-ups not done in this pass

- **Web hosting SPA fallback.** There is no `_redirects`/`vercel.json`, so deep links and the password-reset email can 404 on refresh. Add one once the host is chosen.
- **Web SEO.** There is no production domain in the code, so no canonical, OG/Twitter tags, `robots.txt` or `sitemap.xml`. Add these once the domain is confirmed.
- **Preview APKs share the production package** `com.dainikmantra.app` and include the dev simulator. Use a separate preview `applicationId` via `app.config.js`.
- **Guests and free users can play audio from the Android mini player** without the paywall. Resolve together with the payments decision.
- **Web has no premium gating, while Android does.** Decide whether web is intentionally free.
- **Remaining web bundle is 805 kB**, mostly static devotional data re-exported from `@dainikmantra/shared` plus supabase-js. Lazy-load the static fallback data and add `manualChunks`.
- **The 523 kB PNG logo is shown at 50–64 px.** Convert it to WebP/SVG and add width/height.
- **Unused duplicate assets:** `apps/web/public/audio/*.wav` and `public/images/deities/*.webp` (3.6 MB). Remove them along with the dead `music.ts` exports and `webImagePath`; the tests must be updated in the same change.
- **DB hardening** (all non-destructive, need approval to apply):
  - CHECK constraints on subscription dates and `jaap_sessions`;
  - column-level `profiles` UPDATE grants;
  - webhook payload retention;
  - `updated_at` on `jaap_sessions`.
- **Password minimum is 6 characters on web.** Raise it to 8+ in the UI and in Supabase Auth together.
- **The web service worker cache has no versioning.**
- **`allowBackup` is unset on Android** (defaults to true). Decide whether to disable it.
- **Local `supabase/config.jsonc` differs from the hosted setup:** SMS is disabled and `seed.sql` is missing. This affects local development only.
- **No error monitoring** (e.g. Sentry), no CI workflow, and no documented backup/restore drill.

## 5. Production readiness scorecard

| Area | Score |
|---|---|
| Type safety and builds | PASS |
| Unit tests (shared and payment logic) | PASS |
| Database privacy (RLS, live) | PASS |
| Secrets hygiene | PASS |
| Payment code correctness (unit level) | PASS |
| Payment integration (deployed and live) | BLOCKED |
| Premium entitlement enforcement (server) | FAIL |
| Content readiness (Rashifal, mantra review) | FAIL |
| Legal and compliance pages, account deletion | FAIL |
| Phone OTP with real SMS | BLOCKED |
| Bilingual UI | PASS (static) / NOT TESTED (device) |
| End-to-end, device and browser testing | NOT TESTED |
| Web SEO and hosting config | FAIL (needs domain and host) |
| Monitoring, CI, backups | NOT TESTED |

## 6. Approvals needed

- Merge `chore/production-readiness-audit` into `main`.
- An internal preview APK (version 1.2.2, versionCode 7). `app.json` changed, so a new native build is required.
- Payment strategy: connect Razorpay Test Mode, or launch free.
- Credentials for Razorpay Test Mode and the SMS provider, plus function deployment.
- The content actions (unpublish unreviewed mantras and demo Rashifal) and the DB hardening migration.
