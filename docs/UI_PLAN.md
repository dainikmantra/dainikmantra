# DainikMantra — Initial UI/UX & Brand Plan

## 1. Brand Identity & Logo

- **Primary Logo:** Stored at `brand/dainikmantra-logo.png` (and mirrored to `apps/web/public/images/logo.png` and `apps/mobile/assets/logo.png` in Phases 2 & 6).
- **Visual Motif:** Sacred golden arch, radiant Om symbol, saffron lotus, glowing clay diya, classic dark-brown serif wordmark, and Devanagari tagline (`मंत्र | पूजा विधि | राशिफल | दैनिक साधना`).

---

## 2. Colour Palette (Brand Specification)

| Token | Hex | Usage |
|---|---|---|
| `--bg-cream` | `#FFF9F0` | Primary page background (warm, peaceful, low eye-strain) |
| `--bg-surface` | `#FFFFFF` | Card & modal surface background |
| `--bg-warm-tint` | `#F6EDE0` | Subtle secondary containers, weekday pills, inactive tabs |
| `--saffron-primary` | `#E58A24` | Primary CTAs (`Start Jaap`, active tab indicator, highlights) |
| `--saffron-hover` | `#C97316` | Interactive hover/pressed state |
| `--maroon-secondary` | `#762C24` | Sacred accents, category badges, secondary devotional headings |
| `--gold-accent` | `#D4A84F` | Borders, lotus/diya highlights, sacred dividers, badges |
| `--gold-soft` | `#F8ECCD` | Soft highlight badges (e.g., today's weekday tag) |
| `--text-primary` | `#35251F` | Headings, Devanagari mantra text, primary body copy |
| `--text-secondary` | `#6B5248` | Supporting explanations, subtitles, metadata |
| `--border-subtle` | `#EADBC8` | Soft card outlines (`1px solid`) |
| `--success` | `#2E7D32` | Jaap completion & verified mantra badge |
| `--error` | `#B3261E` | Form validation & reset confirmation warnings |

---

## 3. Typography System (Hindi, Sanskrit & English)

- **Devanagari / Sanskrit & Hindi:** `Noto Serif Devanagari` (for sacred mantras & shlokas) + `Noto Sans Devanagari` (for readable Hindi UI, pooja steps, and elderly-friendly legibility).
- **English / Latin UI:** `Cormorant Garamond` or `Lora` (display headings matching the classic serif logo) + `Inter` / `Plus Jakarta Sans` (clean body text & numerals).
- **Accessibility Targets (Elderly & Beginner Friendly):**
  - Minimum body font size: `16px` (`18px–22px` for Pooja steps and Mantra meanings).
  - Mantra Devanagari display on Jaap screen: `28px–38px` with generous line height (`1.65`).
  - Minimum tap target size: `48px × 48px` on mobile and web buttons; Jaap counter button `160px+` circular touch target.
  - High contrast (`>= 7:1` for `#3E190C` on `#FFFDF8`).

---

## 4. Navigation Structure (5 Core Sections)

Consistent across Website and Mobile:

1. **Home (`/`):** Daily spiritual dashboard
2. **Pooja (`/pooja`):** Weekday-wise pooja library & detailed vidhi
3. **Jaap (`/jaap`):** Interactive mantra counter + Mantra Library + Music quick-access
4. **Rashifal (`/rashifal`):** Daily 12-sign Hindi horoscope
5. **Profile (`/profile`):** Preferences, saved mantras, Jaap history, subscription, account

**Layout Adaptation:**
- **Desktop Web (`>= 768px`):** Clean top header bar with Brand Logo on left, 5 centered nav links, and subtle Login/Profile action + persistent compact Devotional Audio mini-bar when playing.
- **Mobile Web (`< 768px`) & Android App:** Top compact brand header + fixed bottom 5-tab navigation bar with clear icons and Hindi/English labels.

---

## 5. Home Page Wireframe Layout (IST-Driven)

```
┌──────────────────────────────────────────────────────────┐
│ [Logo] DainikMantra        Home  Pooja  Jaap  Rashifal  Profile │
├──────────────────────────────────────────────────────────┤
│  🙏 नमस्ते, साधक                                          │
│  बुधवार, 16 दिसम्बर 2026 (IST) • आज का दिन: श्री गणेश पूजन   │
├──────────────────────────────────────────────────────────┤
│  ┌─────────────────────────┐ ┌────────────────────────┐  │
│  │  TODAY'S FEATURED DEITY │ │  CONTINUE JAAP         │  │
│  │  [Deity Illustration]   │ │  "ॐ गं गणपतये नमः"     │  │
│  │  श्री गणेश जी           │ │  Progress: 42 / 108    │  │
│  │  [आज की पूजा विधि देखें]│ │  [जाप जारी रखें ▶]     │  │
│  └─────────────────────────┘ └────────────────────────┘  │
├──────────────────────────────────────────────────────────┤
│  TODAY'S RECOMMENDED MANTRA                              │
│  ॐ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ...                    │
│  Pronunciation + Simple Hindi Meaning                    │
│  [इस मंत्र का जाप करें (Start Jaap)]  [Mantra Library →] │
├──────────────────────────┬───────────────────────────────┤
│  DAILY RASHIFAL PREVIEW  │  DEVOTIONAL MUSIC & QUOTE     │
│  मेष (Aries) — आज का सार  │  "मन एव मनुष्याणां..."        │
│  [सभी 12 राशियाँ देखें →] │  🎵 Peaceful Flute • [Play]   │
└──────────────────────────┴───────────────────────────────┘
```

*(Note: All cards use soft shadows, `16px` rounded corners, generous whitespace, and zero visual clutter.)*
