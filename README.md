# Personal Color

**Live site:** https://peterkuo.github.io/personal-color/

**Public directory:** https://peterkuo.github.io/webApps/

A private, 100% on-device four-season personal color draping studio and self-assessment tool. Zero uploads, zero ads, zero accounts — works offline in any modern browser.

> **Current status:** `v002 · Beta` — English & Traditional Chinese (`zh-TW`) UI ready; feedback welcome before expanding to all 18 UI locales and 12 seasonal sub-types.

## Key Features
- **100% local privacy:** Live front-camera video and imported selfies are rendered strictly inside your browser's Canvas. Nothing is ever uploaded or written to browser storage.
- **Built-in sample model:** Try drapes immediately without granting camera permission or picking a photo.
- **Four-season draping & Split Compare:** Rotate through 32 hue-aligned swatches across **Spring Warm Bright**, **Summer Cool Soft**, **Autumn Warm Deep**, and **Winter Cool Vivid**, or compare matching color families across any two seasons side-by-side.
- **Gold / silver jewelry check:** Toggle warm gold, cool silver, or side-by-side gold/silver earrings and neckline arcs to spot undertone shifts.
- **5-question guided quiz:** Daylight-oriented prompts for veins, metals, eyes/hair contrast, white fabric response, and sun reaction produce a weighted seasonal match with secondary influence.
- **Shareable PNG color card:** Export crisp **4:5 (1080×1350)** or **9:16 (1080×1920)** PNG palette cards showing your 8 best colors, 4 colors to avoid, styling notes, and an **optional** portrait embed (off by default for privacy).

## Privacy & Analytics
- Photos, camera frames, quiz answers, and saved swatches never leave your device. Only preferences (language, quiz answers, selected season, saved swatches, card label) are saved locally in your browser.
- Online visits on `https://peterkuo.github.io/personal-color/` send a single anonymous page-view ping to [GoatCounter](https://taione.goatcounter.com/) with the fixed path `/personal-color/` (no URL parameters, no image data, no offline pings).

## Install & Offline Use
- **iPhone / iPad (Safari):** Share → **Add to Home Screen** → **Add**.
- **Android (Chrome):** Menu `⋮` → **Install** or **Add to Home screen**.
- **Offline HTML:** Open `?` Help and click **Download offline HTML** (or press `Ctrl+S` / `⌘S`). The downloaded file works completely offline and never auto-updates.

## Limitations & Disclaimer
- Live front camera requires HTTPS or `localhost`. On plain HTTP LAN previews, upload a local photo instead.
- This self-assessment is for everyday styling and makeup inspiration, not a clinical or professional diagnosis.

## Development
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License
I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

Released under the [MIT License](./LICENSE).
