---
description: Permanent GitHub, security, verification, and Android APK release workflow for DainikMantra.
---

# DainikMantra — Permanent GitHub & Android Release Workflow

This repository (`https://github.com/dainikmantra/dainikmantra`) houses the DainikMantra website (`apps/web`), Expo Android app (`apps/mobile`), shared packages (`packages/shared`), and Supabase configuration (`supabase/`).

## 1. Branch Management
- `main` must always contain stable, reviewed code.
- Create a dedicated branch before starting work:
  - `feature/<feature-name>` for new features
  - `fix/<issue-name>` for bug fixes
  - `chore/<task-name>` for maintenance, config, or workflow tasks
- Never force-push or directly overwrite `main`.
- Never merge into `main` or delete branches without explicit user approval.

## 2. Development & Verification Workflow
Before making edits:
1. Check the current branch and `git status`.
2. Pull the latest relevant changes from remote.
3. Create the appropriate `feature/`, `fix/`, or `chore/` branch.
4. Inspect existing implementation before editing.
5. Preserve existing website (`apps/web`), shared (`packages/shared`), and Android (`apps/mobile`) behavior unless scoped to change it.

After edits:
1. Run `npm run typecheck`.
2. Run relevant tests (`npm run test:shared`, etc.).
3. Run `npm run build:web` whenever `apps/web` or `packages/shared` is affected.
4. Run Expo/Android checks (`npx expo export --platform android` / `npx expo-doctor` in `apps/mobile`) whenever `apps/mobile` or `packages/shared` is affected.
5. Review `git status` and `git diff`.
6. Commit changes with meaningful messages on the working branch.
7. Push the working branch to GitHub (`origin`) and prepare a Pull Request for review and approval.

## 3. Android APK & Play Store Release Workflow
Whenever Android functionality changes:
- Determine explicitly whether a new native Android build is required.
- Generate a new APK for native dependency, `app.json`/`eas.json` config, permission, or native-code changes.
- For JavaScript-only changes, evaluate whether EAS Update is suitable and configured before recommending it.
- Never assume an already-installed APK updates automatically.
- Keep Android `package` / application ID (`com.dainikmantra.app`) unchanged.
- Increment `version` / `android.versionCode` appropriately for new release builds.
- Use `--profile preview` in `apps/mobile/eas.json` for internal testing APKs.
- Generate `--profile production` (`.aab`) or publish to Google Play Store **only** after explicit user approval.

## 4. Security & Supabase Rules
- Never commit `.env`, `.env.local`, passwords, access tokens, `service_role` keys, SMTP credentials, or signing secrets.
- Keep `.gitignore` updated.
- Use only public `EXPO_PUBLIC_*` / `VITE_*` Supabase publishable/anon keys in client apps.
- Never disable Supabase Row Level Security (RLS) to work around an application issue.

## 5. Required Task Report
After every task, always report:
1. Branch name
2. Files changed
3. Features added or fixed
4. Tests/checks performed and exact results
5. Git commit hash
6. GitHub push status & PR link
7. Whether a new Android APK build is required
8. EAS build link (if a build was generated)
