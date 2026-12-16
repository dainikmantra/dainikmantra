# DainikMantra — 10-Phase Development Roadmap

Each phase ends with build verification, testing of implemented features, an honest error/gap report, and confirmation before major payment/production transitions.

| Phase | Name | Scope & Deliverables | Exit Criteria |
|---|---|---|---|
| **1** | **Project Analysis & Planning** | Inspect workspace, initialize monorepo (`apps/web`, `apps/mobile`, `packages/shared`, `supabase`), place brand logo, document architecture, roadmap, UI plan, dependencies, and `.env.example`. | Workspace initialized; docs complete; user aligned on architecture & UI plan. |
| **2** | **Brand & UI/UX Foundation** | Implement `packages/shared` design tokens & IST utilities; scaffold `apps/web` (React + Vite + TS); embed brand logo; establish cream/saffron/gold/dark-brown theme, Devanagari typography, 5-tab navigation (Home, Pooja, Jaap, Rashifal, Profile), and responsive Home dashboard. | Web app runs locally (`npm run dev`), responsive across mobile/tablet/desktop, zero console errors. |
| **3** | **Core Spiritual Content** | Weekday-wise Pooja library (tradition disclaimer, samagri, Hindi vidhi steps, mantras); searchable Sanskrit Mantra Library across 13 categories with filters, verified sample mantras, Devanagari, Hindi pronunciation/meaning, sources & verification status. | All Pooja & Mantra pages work end-to-end with verified sample dataset and filters. |
| **4** | **Interactive Functionality** | Mantra Jaap Counter (11/21/51/108/custom, undo, reset confirm, local progress protection, duration, session history), Favorites, Devotional Music Player (6 categories, play/pause/volume/progress/repeat with original/public-domain audio), Daily Rashifal (all 12 signs, date & source disclaimer). | All interactive controls verified; no fake buttons; audio & counter tested. |
| **5** | **Shared Backend (Supabase)** | SQL migrations for 16 tables, UUIDs, indexes, RLS policies; Supabase Auth (signup, login, logout, forgot/reset password); Profile management; Account deletion; Cloud sync for Jaap history, favorites & preferences; Privacy Policy & Terms placeholders. | Schema & RLS tested; authenticated user isolation verified; guests retain public browsing. |
| **6** | **Mobile Application (Android + iOS-Ready)** | Expo + TypeScript app in `apps/mobile` sharing `packages/shared` & Supabase; 5-tab native navigation; Android back button; Jaap counter with optional haptics; audio playback; opt-in push notifications; persistent sessions. | Android emulator/device build verified; core flows tested; iOS compatibility preserved. |
| **7** | **Subscription & Payments (Approval Required)** | Razorpay **Sandbox** integration via Supabase Edge Functions; ₹1 trial & ₹999/month configurable terms; explicit mandate disclosure; backend signature & webhook verification; transaction history; failure handling; easy cancellation. | Sandbox E2E tests pass (trial, renewal, failure, cancellation) before any live activation. |
| **8** | **Protected Admin Panel** | Role-guarded `/admin` dashboard: manage deities, mantras & verification status, Hindi meanings, pooja steps, permitted audio uploads, daily rashifal, music tracks, subscription terms/overview, publish toggles. | Non-admin access blocked by backend RLS; admin CRUD verified end-to-end. |
| **9** | **Comprehensive QA & Testing** | Unit/integration tests (`packages/shared`, web components), Auth & RLS security audit, responsive & elderly-usability/accessibility checks, Android testing, payment sandbox verification. | All test suites pass; issues fixed or documented. |
| **10** | **Deployment & Production Readiness** | Web hosting setup, Supabase production config, Android EAS release prep, monitoring/error logging, deployment runbook. *(Requires explicit approval before production launch.)* | Production checklist signed off and deployed cleanly. |

---

## Core Dependency Plan

### Root Workspace
- `npm` workspaces (`>=10.x`), `typescript` (`^5.x`)

### Web (`apps/web`)
- `react`, `react-dom`, `react-router-dom`
- `lucide-react` (clean minimal iconography)
- `@supabase/supabase-js`
- `vite`, `@vitejs/plugin-react`, `vite-plugin-pwa` (for installable PWA support)

### Mobile (`apps/mobile`)
- `expo`, `react-native`, `expo-router`
- `@supabase/supabase-js`, `expo-secure-store`
- `expo-av` (or `expo-audio`), `expo-haptics`, `expo-notifications`
- `react-native-safe-area-context`, `react-native-screens`

### Shared (`packages/shared`)
- Pure TypeScript (zero platform-specific runtime dependencies) so it executes identically in browser, React Native, and Node/Deno tests.
