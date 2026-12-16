# DainikMantra — Audio & Deity Image Upload Guide (Owner / Admin)

To add your own **Aarti, Bhajan, Mantra, Chalisa, Stotra, Meditation, Instrumental, or Temple audio MP3 files** or **AI-generated deity portraits**, follow these two simple steps:

---

## 1. Adding New MP3 Files

1. Place your `.mp3` file in the matching directory under `apps/web/public/assets/audio/`:
   - **Aarti (by Deity):** `apps/web/public/assets/audio/aarti/<deity>/`
     - Example filenames: `shiv_aarti.mp3`, `ganesh_aarti.mp3`, `hanuman_aarti.mp3`, `durga_aarti.mp3`
     - Deity folders: `shiva`, `ganesh`, `hanuman`, `vishnu`, `krishna`, `durga`, `lakshmi`, `saraswati`, `surya`, `shani`
   - **Other Categories:**
     - `apps/web/public/assets/audio/bhajan/`
     - `apps/web/public/assets/audio/mantra/`
     - `apps/web/public/assets/audio/chalisa/`
     - `apps/web/public/assets/audio/stotra/`
     - `apps/web/public/assets/audio/meditation/`
     - `apps/web/public/assets/audio/instrumental/`
     - `apps/web/public/assets/audio/temple/`

2. Register the track in `packages/shared/src/data/audioLibrary.ts`:
   - Add an `AudioItem` object to `AUDIO_LIBRARY` with `filePath: '/assets/audio/aarti/shiva/shiv_aarti.mp3'`, `downloadFilename: 'shiv_aarti.mp3'`, duration, ownership/license info, `availabilityStatus: 'AVAILABLE'`, `downloadPermitted: true`, `publicationStatus: 'PUBLISHED'`.
   - For Aarti tracks, set `audioId: '<your-new-audio-id>'` on the matching entry in `AARTI_CATALOG`.
   - The track will immediately appear in **भक्ति संगीत**, **Search**, **God-wise Aarti Library**, **Deity Playlists**, and **MP3 Download** with zero UI code changes!

---

## 2. Adding New AI-Generated Deity Portraits (Daily Rotation)

1. Place your `3:4` vertical deity images (`.webp` or `.jpg`, recommended `720×960` or higher) under `apps/web/public/assets/images/deities/<deity>/`.
2. Add a `DeityImageRecord` in `DEITY_IMAGE_COLLECTION` (`packages/shared/src/data/deityImages.ts`) with `approvalStatus: 'APPROVED'`, `isActive: true`, and optional `festivalSlug` (e.g. `'maha-shivratri'`, `'diwali'`).
3. Once a deity has 2 or more approved active images, the IST Daily Rotation Engine automatically rotates them without repeating consecutive days!
