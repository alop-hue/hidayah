# Hidayah — هداية

Offline-first Quran companion built with **Expo SDK 57** (React Native, expo-router, TypeScript). Scripture works fully offline; audio streams or downloads on demand. Arabic-first, right-to-left, with seven languages.

> **هداية** — *guidance.* A complete mushaf in one calm, beautiful app.

## Features

- **Quran** 114 surahs, juz/page browsing, Uthmani Hafs text, 9 translations, 3 tafsir sources (Ibn Kathir, As-Sa'di, Jalalayn), tajweed coloring, word-by-word, verse sheet (bookmark / note / copy / share), full-text search
- **Mushaf reader** inline verse flow with ornate ayah markers, unified theme palette, and five reading presets (Mushaf, Comfort, Large, Compact, Contrast)
- **Memorization mode** verse-repeat audio (×1/×3/×5/×10), tap-to-hide self-testing, per-verse memorized tracking, per-surah progress grid
- **Audio** 12 reciters (Alafasy, Al-Dosari, Al-Muaiqly, Al-Ghamdi, Al-Shuraim, Basit, Husary, Minshawi, …), background playback, sleep timer, playback speed, gapless surahs, offline downloads
- **Hadith** 9 books (Bukhari, Muslim, Nasa'i, Abu Dawud, Tirmidhi, Ibn Majah, Muwatta Malik, Riyad as-Salihin, Nawawi 40), search, bookmarks, share
- **Prayer times**  11 calculation methods (adhan lib), GPS or manual coordinates, qibla direction, per-prayer reminders with athan sounds, offsets, and an exact-alarm flow on Android
- **Daily tools**  Qibla compass, Tasbih counter, morning/evening adhkar, Hijri calendar + Islamic events, 99 Names study + quiz, private activity progress
- **Share studio**  turn any verse into a themed, shareable image
- **Customizable home**  reorder or hide dashboard tiles; choices persist locally
- **i18n**  7 languages: English, العربية, Türkçe, Bahasa Indonesia, اردو, Français, Deutsch (full RTL support)
- **Liquid-glass UI**  frosted dock, glass top bars, OLED-black canvas, one restrained sage accent

## Screenshots

| | | |
|:---:|:---:|:---:|
| ![الرئيسية](website/public/screenshots/home.png) | ![فهرس السور](website/public/screenshots/quran.png) | ![المصحف](website/public/screenshots/reader.png) |
| ![الأذكار](website/public/screenshots/dhikr.png) | ![القبلة](website/public/screenshots/qibla.png) | ![الإعدادات](website/public/screenshots/settings.png) |

## Website

- Live site: **https://alop-hue.github.io/hidayah/**
- Live in-browser demo: **https://alop-hue.github.io/hidayah/demo/**
- Source: [`website/`](website/) (Vite + vanilla JS, localized in 7 languages)

## Getting started

```bash
npm install
npx expo start          # dev server (Expo Go / dev client)
npx expo run:android    # native build
```

## Building the Android APK (CI)

Local native builds are heavy, so the APK is produced by GitHub Actions —
`.github/workflows/build.yml`:

1. Push to `master` (or run the workflow manually from the **Actions** tab).
2. Open the finished run and download **hidayah-debug-apk** (installable right away)
   or **hidayah-release-apk**.
3. Or push a tag to get a public download link:
   ```bash
   git tag v1.0.0 && git push origin v1.0.0
   ```
   The APKs are attached to the GitHub Release for that tag.

The workflow runs typecheck + tests, regenerates the native project with
`expo prebuild`, and builds both variants with Java 17 and a Gradle cache.

Data lives in `assets/data/` (bundled gzip SQLite DB, reciter list, adhkar, athan sounds). On first launch the app unpacks `quran.db.gz` into the document directory and gates the UI until ready.

## Verification

```bash
npx tsc --noEmit                    # typecheck
npm test                            # unit tests (jest-expo)
npx expo export --platform android  # validates bundling + assets
```

CI (`.github/workflows/ci.yml`) runs typecheck, tests, and an Android export on every push.

## Architecture

```
app/                  expo-router screens (file-based routes)
src/i18n/             i18next: 7 locales, en.ts is the source of truth for keys
src/theme/            design tokens (colors, spacing, typography) + ThemeProvider
src/components/ui/    GlassBar, FloatingDock, ScreenHeader, shared primitives
src/db/               quran.db (bundled, read-only) + local user db (bookmarks/notes/activity)
src/store/            zustand persisted settings (expo-sqlite kv-store)
src/services/         prayer times, notifications, audio player + downloads
src/features/quran/   tajweed colorizer, recitation timing, word-by-word, presets
scripts/build-aux-data.mjs  regenerates the auxiliary Qira'at/timing data
```

## Data sources

Quran text & translations: Tanzil / quran-api. Tafsir: public JSON archives. Hadith: HadithsJSONFormat archive. Recitations: mp3quran.net. Adhan: archive.org. App code: MIT.
**give feedback immediately if any of the info is wrong**
## Privacy

No accounts, no analytics, no network required for scripture. All user data is local and can be exported or deleted from the app.
