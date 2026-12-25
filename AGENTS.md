# Personal Color — Project Guidelines

This repository is an independent static web app built with `webapp-kit` guidelines.

## Scope & Exceptions
- Folder, GitHub repository, and GitHub Pages path are all `personal-color` (`https://peterkuo.github.io/personal-color/`).
- Current release: `v001 · Beta` (the `version.js` file keeps strict `v001` format; `· Beta` and `by TaiOne` are rendered as non-clickable plain text in the header).
- **Beta language exception**: Per `publishing.md` Beta allowance, UI translations are complete in English (`en`) and Traditional Chinese (`zh-TW`) first; unsupported browser locales safely fall back to English. `tools/directory-names.json` contains all 18 localized directory display names.
- **Privacy boundary**: Camera frames and imported selfies stay strictly in memory/Canvas inside the browser. Never persist image data to `localStorage`, URLs, analytics, or network requests.
- **History archive exception**: `tools/history.mjs` allows the single R042 external `target="_blank"` link to `https://peterkuo.github.io/webApps/` inside `offline.html` verification while keeping all asset and network prohibitions strict.
- Share button placement follows R053 (interactive quiz/result/card app): placed in the main top bar and color card export panel.

## Commands
- Prepare version & offline HTML: `node tools/prepare-preview.mjs`
- Regenerate icons: `node tools/icons.mjs`
- Run verification tests: `node --test tools/verify.mjs`
- Start local preview: `node tools/preview.mjs`
- Publish (after explicit user approval): `node tools/publish.mjs` (or from `webapp-kit`: `node tools/publish-app.mjs personal-color --publish`)
