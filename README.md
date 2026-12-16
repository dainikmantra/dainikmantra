# DainikMantra (दैनिक मंत्र)

**Tagline:** हर दिन, हर मंत्र, हर आस्था।

A simple, authentic, and peaceful Hindu spiritual platform built for daily pooja guidance, verified Sanskrit mantras with Hindi meanings, interactive mantra jaap counting, devotional music, and daily rashifal.

## Workspace Structure

```
dainikmantra/
├── apps/
│   ├── web/              # Responsive Website & PWA (React + Vite + TypeScript)
│   └── mobile/           # Android & iOS-ready Mobile App (React Native + Expo + TypeScript)
├── packages/
│   └── shared/           # Shared domain types, brand tokens, IST utilities, constants
├── supabase/             # Database schema, RLS policies, seed data, Edge Functions
├── brand/                # Official DainikMantra logo & brand assets
├── docs/                 # Architecture, 10-phase roadmap, and UI/UX plan
├── .env.example          # Environment variable template (safe placeholders)
├── .gitignore
└── package.json          # npm workspaces root manifest
```

## Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [10-Phase Development Roadmap](docs/ROADMAP.md)
- [UI/UX & Brand Plan](docs/UI_PLAN.md)

## Setup (Once Phase 2+ Apps Are Initialized)

1. Copy `.env.example` to `.env` (and per-app `.env` as needed) with your Supabase & Sandbox credentials.
2. Run `npm install` from the repository root.
3. Start the web app with `npm run dev:web` or mobile with `npm run dev:mobile`.
