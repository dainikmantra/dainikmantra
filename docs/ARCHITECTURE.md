# DainikMantra — System Architecture

> **Tagline:** हर दिन, हर मंत्र, हर आस्था।  
> **Platforms:** Responsive Web App (PWA-capable), Android Mobile App (React Native + Expo), iOS-Ready Mobile Codebase, Shared Supabase Backend.

---

## 1. High-Level Architecture

DainikMantra uses a **monorepo** architecture (`npm workspaces`) so that the Web app (`apps/web`) and Mobile app (`apps/mobile`) share core domain logic, design tokens, TypeScript types, IST timezone logic, and validation schemas via `packages/shared`, while connecting to a single **Supabase** backend (`supabase/`).

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT PLATFORMS                              │
│                                                                         │
│   ┌───────────────────────────┐       ┌─────────────────────────────┐   │
│   │   Web App (apps/web)      │       │  Mobile App (apps/mobile)   │   │
│   │   React + Vite + TS       │       │  React Native + Expo + TS   │   │
│   │   PWA + Responsive UI     │       │  Android + iOS-Ready        │   │
│   └─────────────┬─────────────┘       └──────────────┬──────────────┘   │
│                 │                                    │                  │
│                 └──────────────┬─────────────────────┘                  │
│                                ▼                                        │
│                  ┌───────────────────────────┐                          │
│                  │  Shared Core              │                          │
│                  │  (packages/shared)        │                          │
│                  │  - Domain Types & Enums   │                          │
│                  │  - IST Date/Weekday Logic │                          │
│                  │  - Design Tokens          │                          │
│                  │  - Validation Schemas     │                          │
│                  └─────────────┬─────────────┘                          │
└────────────────────────────────┼────────────────────────────────────────┘
                                 │ HTTPS / WSS (Anon Key + User JWT)
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       SHARED SUPABASE BACKEND                           │
│                                                                         │
│  ┌──────────────┐  ┌──────────────────┐  ┌───────────────────────────┐  │
│  │ Supabase Auth│  │ PostgreSQL + RLS │  │ Supabase Storage          │  │
│  │ (Email/Pass, │  │ 16 Core Tables   │  │ - Permitted Audio         │  │
│  │  Reset, JWT) │  │ Role-Based Admin │  │ - Deity Illustrations     │  │
│  └──────────────┘  └──────────────────┘  └───────────────────────────┘  │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │ Supabase Edge Functions (Deno / TypeScript — Server-Side Only)    │  │
│  │ - create-subscription (Razorpay Sandbox Mandate / ₹1 Trial)       │  │
│  │ - verify-payment (HMAC-SHA256 signature verification)             │  │
│  │ - razorpay-webhook (Idempotent webhook handler)                   │  │
│  │ - cancel-subscription (User-initiated easy cancellation)          │  │
│  │ - delete-account (Authenticated account & data deletion)          │  │
│  └───────────────────────────────┬───────────────────────────────────┘  │
└──────────────────────────────────┼──────────────────────────────────────┘
                                   │ Server Secrets Only
                                   ▼
                        ┌─────────────────────┐
                        │ Razorpay API        │
                        │ (Sandbox First)     │
                        └─────────────────────┘
```

---

## 2. Platform Breakdown

### A. Responsive Website (`apps/web`)
- **Stack:** React 19, Vite, TypeScript, React Router, Lucide Icons, Tailwind CSS (or clean CSS custom properties + modular tokens).
- **Features:**
  - Public SEO-friendly routes for daily pooja, Sanskrit mantra library, devotional music, and daily rashifal.
  - Persistent 5-section navigation (Desktop top header + Mobile bottom tab bar).
  - Protected routes for personal Jaap sync, Profile, and Admin Dashboard (`/admin`).
  - PWA manifest & service worker support for installable web experience and static asset caching.

### B. Mobile Application (`apps/mobile`)
- **Stack:** React Native, Expo (Managed Workflow), TypeScript, Expo Router, `expo-av` / `expo-audio`, `expo-haptics`, `expo-notifications`, `expo-secure-store`.
- **Android Focus:**
  - Hardware back-button handling across tabs and modal/detail screens.
  - Android notification channels for daily pooja and mantra reminders (strictly opt-in).
  - Haptic/vibration feedback on Jaap tap (toggleable).
  - Background/ongoing audio playback controls where platform permissions allow.
- **iOS-Ready Architecture:**
  - Standard Expo APIs and SafeArea handling with platform-agnostic business logic imported from `packages/shared`.
  - No claim of iOS completion until physically/simulator tested on iOS.

### C. Shared Package (`packages/shared`)
- **Purpose:** Eliminate duplicated business logic between Web and Mobile.
- **Contains:**
  - **Brand & Design Tokens:** Exact colors (`#FAF5EB` cream, `#D95D1E` saffron, `#D4A037` gold, `#3E190C` dark brown), typography scale, spacing.
  - **IST Timezone Utilities:** Deterministic date/weekday resolution in `Asia/Kolkata` (`UTC+05:30`) so daily deity, pooja, mantra, and rashifal transition accurately at midnight IST regardless of user device timezone.
  - **Domain Models & Types:** TypeScript interfaces matching all 16 PostgreSQL tables.
  - **Reference Constants:** 5 primary nav sections, 7 configurable weekdays, 12 Rashis (Mesh to Meen), 13 Mantra categories, Jaap target presets (`11`, `21`, `51`, `108`, custom).

---

## 3. Database & Security Architecture (Supabase)

### Core Tables (16 Tables, UUID PKs, Timestamps)
1. `profiles` — User profile (`id` FK `auth.users`, `full_name`, `preferred_language`, `zodiac_sign`, `role`: `'user' | 'admin'`).
2. `deities` — Deity metadata, description, verified illustration URL, publish status.
3. `weekdays` — Configurable Sunday–Saturday traditions (`day_index` 0–6, primary/secondary deity FKs, regional-variation disclaimer).
4. `pooja_guides` — Weekday/deity pooja overview, significance, samagri list (JSONB), preparation notes.
5. `pooja_steps` — Ordered Hindi step-by-step pooja vidhi linked to `pooja_guides`.
6. `mantra_categories` — The 13 core Hindu mantra categories.
7. `mantra_sources` — Authoritative Vedic, Puranic, or traditional references and tradition notes.
8. `mantras` — Devanagari text, Hindi transliteration/pronunciation, simple Hindi meaning, detailed explanation, suggested count, `verification_status` (`verified | pending_review | draft`), `is_published`.
9. `mantra_audio` — Verified/permitted audio files in Supabase Storage linked to mantras.
10. `jaap_sessions` — User chanting sessions (`user_id`, `mantra_id`, `target_count`, `completed_count`, `status`: `in_progress | completed`, `duration_seconds`, `session_date_ist`).
11. `saved_mantras` — User favorites (`user_id`, `mantra_id`).
12. `horoscope_content` — Date-specific (`publish_date` IST) rashifal for all 12 signs with career, finance, relationships, health, lucky colour/number, `source_name`, `is_published`.
13. `music_tracks` — Original/public-domain devotional audio tracks by category (`flute`, `meditation`, `om_chanting`, `temple_ambience`, `instrumental`, `ambient`).
14. `subscriptions` — Plan terms (configurable by admin), trial status (`₹1`), recurring amount (`₹999/month`), Razorpay IDs, `next_debit_at`, `status`.
15. `payment_transactions` — Immutable audit log of charges, refunds, and webhook events.
16. `notification_preferences` — Opt-in toggles for daily pooja, daily mantra, preferred IST chanting time, push token metadata.

### Security & Privacy Principles
- **Row Level Security (RLS):** Enabled on every table.
  - Public content tables (`deities`, `weekdays`, `pooja_guides`, `pooja_steps`, `mantras`, `mantra_categories`, `mantra_sources`, `mantra_audio`, `horoscope_content`, `music_tracks`) allow `SELECT` for published/verified rows only.
  - User-owned tables (`profiles`, `jaap_sessions`, `saved_mantras`, `subscriptions`, `payment_transactions`, `notification_preferences`) restrict access to `auth.uid() = user_id`.
  - Admin writes require `profiles.role = 'admin'` checked via RLS security-definer helper and backend functions.
- **Secret Isolation:** `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` exist **only** in Supabase Edge Function secrets, never in `apps/web` or `apps/mobile`.
- **Guest Access:** Visitors can browse Home, Pooja, Mantra Library, Jaap Counter (local storage), Devotional Music, and Rashifal without forced sign-up. Auth is required only for cloud-synced history, favorites, profile preferences, and subscriptions.

---

## 4. Payments Architecture (Phase 7 — Gated by Approval)

- **Gateway:** Razorpay Subscriptions API in **Sandbox Mode** first.
- **Commercial Terms (Admin-Configurable):**
  - Introductory Trial: ₹1 (explicitly disclosed duration and conversion terms).
  - Recurring Plan: ₹999/month.
- **Compliance & Safety:**
  - Explicit informed consent UI before mandate authorization.
  - Server-side order/subscription creation and cryptographic signature verification.
  - Idempotent webhook endpoint for `subscription.activated`, `subscription.charged`, `payment.failed`, `subscription.cancelled`.
  - Clear one-click cancellation flow and visible next debit date.
  - **No real charges** until sandbox tests pass and explicit user approval is given.

---

## 5. Architectural Decisions Log

1. **Monorepo with `packages/shared`:** Prevents drift between Web and Mobile on IST weekday switching, mantra types, and Jaap logic.
2. **IST-First Daily Content:** All daily transitions (`Today's Deity`, `Recommended Mantra`, `Daily Rashifal`) compute the calendar day in `Asia/Kolkata` rather than relying on the browser/device local timezone.
3. **Content Verification Gate:** Mantras carry explicit `mantra_sources` and `verification_status` so unverified or fabricated Sanskrit texts are never published.
4. **No Feature Bloat:** Strictly excludes social feeds, live pandit booking, AI chatbots, or complex kundli charts in the MVP.
