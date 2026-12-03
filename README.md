# Project C-26 · Version 6.1 — Desktop Edition

**The Coventry College Alien Mystery** is an independent educational fiction archive created and founded by Nima Dirmina. It follows an imagined visit by three extraterrestrial researchers on Wednesday, 2 December 2026. Its photographs are AI-assisted reconstructions made from supplied location photographs. The project has no affiliation with Coventry College.

[English](https://dirminam.github.io/coventry-alien/) · [فارسی](https://dirminam.github.io/coventry-alien/fa/) · [العربية](https://dirminam.github.io/coventry-alien/ar/) · [Русский](https://dirminam.github.io/coventry-alien/ru/) · [Română](https://dirminam.github.io/coventry-alien/ro/)

## Preview locally

Run `node scripts/serve.mjs` from the repository root with Node.js 20 or newer. Open `http://127.0.0.1:8026/coventry-alien/`. The preview serves the same repository subpath as GitHub Pages. The published site uses HTML, CSS and JavaScript with no server runtime, build step, paid service or key.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html`, `pages/` | Static English home page and 30 research sections |
| `fa/`, `ar/`, `ru/`, `ro/` | Generated translations, localized 404 pages and search indexes |
| `content/articles.txt` | Article copy with titles and section headings |
| `content/phases.tsv`, `content/photos.tsv` | Shared record IDs, chronological phases, English copy and asset assignments |
| `content/interface.psv`, `page-text.psv`, `faq.psv` | Localized interface, page names and descriptions, and questions and answers |
| `content/experience.psv`, `dossiers.psv`, `technology.psv` | Themes and interactive controls, visitor profiles, science comparisons and Nima’s introduction |
| `content/locales/<code>/` | Localized articles, phase text and photograph descriptions |
| `assets/images/`, `assets/images/thumbs/`, `assets/images/full/` | Shared WebP previews, responsive thumbnails and full-resolution derivatives |
| `assets/css/`, `assets/js/`, `assets/icons/` | Styles, interactions, generated search index and logo |
| `scripts/` | Local preview, site generation and offline photograph preparation |
| `404.html`, `sitemap.xml`, `robots.txt` | GitHub Pages fallback and search discovery files |
| `manifest.webmanifest`, `sw.js` | Optional install metadata and network-first offline support |

## Ultimate Edition

Version 6.1 serves 165 indexable pages, five language editions, three themes and 47 approved photo records. It refines the existing interface and tools, including the left-to-right and right-to-left layouts, metallic insignia and ND monogram, responsive arrival photograph, compact disclosure, persistent controls and case typography.

The existing palette and component layers are in `assets/css/archive.css`, `experience.css` and `orbit.css`. The latter holds the shared Ultimate Edition treatments. The builder keeps the five localised release labels, disclosure and creator history in `content/orbit.psv`.

The arrival image adds 540- and 900-pixel WebP candidates made from the approved high-resolution derivative. Desktop framing concentrates on the disc and college frontage. Narrow layouts retain the full composition. Source and archive photographs remain unchanged. Regenerate the arrival derivatives and matching app and sharing artwork with `python scripts/prepare_artwork.py --artwork-only --social-fonts C:/Windows/Fonts`.

The intro returns keyboard focus to a visible control. Background visual motion pauses when the document is hidden. The spacecraft renders on demand and keeps its cloak intensity when the motion preference changes.

## Desktop edition

Version 6.1 uses an expanded desktop frame, controlled heading sizes, compact icon menus and a contained photograph in the home composition. The approved mobile drawer and page layout continue to use the existing breakpoints. The desktop-only overrides and title palette live in `assets/css/desktop.css`.

The title's sign hues were sampled from the owner's supplied exterior reference. The sampled sequence for Coventry is approximately `#375596 #386bae #387cbf #4685b0 #a0ab58 #66aa59 #418278 #385660`, with College near `#3f81c4` after rejecting bevels and shadows. The styles adjust these colours for contrast in the light and dark themes. The translated institution names remain text, and the reference photo is private and excluded from the archive.

The supplied recording is exported reproducibly with `ffmpeg -i Coventry_Alien_Silent_Orbit.wav -c:a libmp3lame -q:a 2 -map_metadata -1 coventry-alien-silent-orbit.mp3`. The production player uses that single file and preserves volume and pause settings without modifying the WAV.

## Immersive features

- **Mission soundtrack.** Coventry Alien Silent Orbit is the sole supplied recording. The source WAV remains outside the repository. The deployed 90-second MP3 is 44.1 kHz stereo, encoded with LAME VBR quality 2. The export preserves the channels and sample rate and applies no effects or normalisation.
- **Visitor reconstruction.** The lab uses original parametric WebGL meshes based on the archive's neutral grey figures, with individual scalp, brow, hand and height parameters. These differences are artistic interpretations because the edited photographs do not establish fixed biometrics. The viewer draws textured-looking details procedurally in the shader, uses lightweight lighting and suspends its idle updates offscreen. Existing dossier drawings remain the static fallback. The meshes are stylised and do not use scanned skin, rigging or photogrammetry.
- **Virtual Mission Tour.** The 19 scenes use existing photo IDs and timeline phases. Edit the order and selected records in `scripts/immersive.mjs`. Every scene uses the case chronology and links to its phase and archive record. The tour uses flat photography and a local chapter bookmark. The archived phase 3 outline illustrates the approach to cloaking, since the archive has no image of fully invisible craft.
- **Navigation.** The mobile drawer uses the same generated groups and routes as desktop navigation. It supports Escape, backdrop dismissal, automatic destination closure and focus return. Mobile Settings contains language-independent preference controls and the same soundtrack player as the desktop music menu.

Add translations for new controls in `content/immersive.psv`. Localised titles and summaries for the two new routes are in `content/immersive-pages.psv`. The site still uses the 47 approved archive photographs, with their stable IDs and untouched published bytes.

## Design system and research tools

The site starts in **Extraterrestrial** mode, with a midnight palette and a slow desktop starfield. **Dark** uses graphite and metallic accents. **Archive** uses warm cream. The settings menu also controls a short optional introduction and the audio volume. The theme selector stores the choice under `c26-theme` in the browser. Shared colour tokens and logical layout properties are in `assets/css/experience.css`. Reduced-motion settings stop the starfield and animated model transitions, and narrow touch screens use a still field. Open the desktop music menu or **Settings → Mission soundtrack** on mobile for Play/Pause, mute and volume. The recording loops and resumes from the same position when the browser permits playback. If the browser requires activation, it starts on a trusted interaction. Manual Pause is remembered across pages and visits. Volume and mute are stored locally, and only one tab plays at a time. The six font families are self-hosted as script subsets with their OFL licences in `assets/fonts/`.

The SVG emblem, light and monochrome variants, primary wordmark, visitor diagrams and ND monogram live in `assets/icons/`. The mobile icons and social artwork can be regenerated with `python scripts/prepare_artwork.py --artwork-only --social-fonts C:/Windows/Fonts`.

- **Spacecraft** loads a small dependency-free canvas renderer only on its own page. The renderer projects a fictional mesh in three dimensions. It supports rotation, zoom, a 0–100% refractive cloaking demonstration, component links and cargo inspection. The static cutaway is available without the renderer.
- **The Signal** assigns distinctive geometric glyphs to the five editions’ writing systems. Its encoder, symbol-ID decoder and puzzle run entirely in the browser. The static key and solution also work with scripting disabled.
- **Technology Lab** contains eight illustrated fictional systems with established scientific comparisons. The intensity control adjusts their visual emphasis. The explanatory text is present in the page source.
- **Timeline and archive** share stable phase and photo IDs. The timeline uses a numbered fictional sequence grouped by period. The archive has grid and index modes, a high-resolution viewer, and a comparison slider for documented original pairs.

- **Mission Control and Mission Map** provide a 20-phase console and a six-point conceptual record map.
- **C-26 Intelligence** matches visitor questions to an authored reference list. It uses no model, account, backend or transmitted input.
- **Evidence Scanner** provides visual comparison controls on six archival images. Zoom, brightness and contrast are temporary display settings.
- **Secret Files** presents four fictional notes and a skippable archive-ID puzzle.

See [the Version 4.0 changelog](CHANGELOG.md) for the release scope. New page metadata and shared interface copy live in `content/orbit-pages.psv` and `content/orbit.psv`. The features are built by `scripts/orbit.mjs` and enhanced by `assets/js/orbit-tools.js`.

## Edit articles and translations

Update `content/articles.txt` using `# Article title` and `## Section heading`, with a paragraph on each line. Each localized article file uses the stable English route slug after the first `#`, followed by translated paragraphs and section headings. Only add reviewed markup for links, quotations and lists. Page settings, curated photographs and cross-references are in `scripts/build.mjs`.

The shared pipe-delimited files carry content in the order English, Persian, Arabic, Russian and Romanian. Edit the existing localized cells for labels, metadata and FAQs. Match photograph and phase translations to the stable ID or phase number in each locale’s tables. Avoid pipes inside field text.

Case annotations in `content/field-notes.psv` use the stable route slug followed by one field note per language. They are included in each edition’s article search.

The dedicated creator page reads `introCreator1` through `introCreator6`, `creatorRole` and `creatorCredits` in `content/experience.psv`. The published contact and repository URL are in `scripts/experience.mjs`. The older `#about-the-creator` anchor remains available in the project About article. The dedicated page publishes only Nima Dirmina’s supplied name, role and contact information.

Run `node scripts/build.mjs` after editing. Review and commit the source and the regenerated pages, search indexes and sitemap. The build validates the localized records and refuses incomplete tables.

## Add a language

Add an entry to the `locales` configuration in `scripts/build.mjs` with a URL code, BCP 47 language tag, native name and direction. Append columns to `interface.psv`, `page-text.psv`, `faq.psv`, `field-notes.psv`, `experience.psv`, `dossiers.psv` `technology.psv`, `orbit.psv` and `orbit-pages.psv`. Add `articles.txt`, `photos.psv` and `phases.psv` under `content/locales/<code>/`. Extend the Signal alphabet in `scripts/experience.mjs` and the expected editions and totals in `scripts/check-browser.mjs`. Review the new script’s font stack, direction, search normalization and glyph coverage before publishing.

The English page addresses and record anchors are stable. The selected language is restored on the bare project home address. Explicit language routes remain available. Search loads one localized index on first use and provides suggestions, relevant excerpts, highlights and a category filter. Arabic and Persian letter forms, Arabic-script digits and common accents are normalized locally.

## Expanded records and audio

The second Desktop batch contained 27 files, of which 26 were distinct. The imported records are `C26-22` through `C26-47`. The two identical files shared one SHA-256 and one archive record. All 21 earlier records retain their permanent IDs and approved image files.

The new records use the existing 20 phases. Photographs supply additional views for 13 of those phases, including transport through glass, the rooftop cargo, the café meal and copier trial. The order inside phases 15 and 19 reflects the fictional story sequence. Captions and observation reports are available in all five languages.

- Edit the new title, caption and report in `content/ref2.psv` and the translated phase notes in `content/ref2-notes.psv`. Maintain the block order to keep permanent IDs.
- The approved source digests live in `content/ref2-sources.json`. Use `python scripts/prepare_ref2.py "<path to Desktop/alien/ref2>"` with Pillow to regenerate the three WebP sizes. The helper reads the originals and applies the reviewed privacy masks before export.

## Maintain the photograph archive

Keep the private originals outside the repository. Review identifiable people, vehicle registrations, readable private material, embedded metadata and provenance. Each published photograph receives a phase, location, category, alt text, caption and fictional report.

The offline helper uses Pillow and the source checksums and privacy masks in `scripts/prepare_photos.py`. Run `python scripts/prepare_photos.py "<path to the Desktop alien folder>"` to export the reviewed previews and full-resolution WebPs. Run `python scripts/prepare_artwork.py` afterward to refresh shared 360-pixel thumbnails. To regenerate the optional social card too, pass `--social-fonts C:/Windows/Fonts` or a folder with the Arial font. Check all derivatives whenever the source or masks change.

For a new photograph, append its SHA-256 to the helper’s source list, add relevant masks and add its record to `content/photos.tsv` and each locale’s `photos.psv`. IDs currently follow the source table order. Append records to preserve existing deep links or explicitly recheck all IDs when changing the order. Update the width and height metadata in the generator when adding a photograph with different proportions. Regenerate the site after exporting derivatives.

To add a confirmed before-and-after pair, place its reviewed before-edit WebP in `assets/images/comparisons/`. Use the same framing and aspect ratio for both images. Append its filename stem and alt text on the shared record, and add a translation of that alt text to each matching localized row. The archive uses an overlay slider when scripting is available and side-by-side images otherwise. The supplied set has no confirmed original pairs.

## Offline support and updates

The service worker registers after a home page loads. It requests the network first and uses local copies when the network is unavailable. Previously visited pages and their small assets can stay available offline. Full-resolution photographic downloads and external resources use the network. Bump the cache version in `sw.js` for each release that changes the shell. Activation removes only older C-26 caches, and the site remains usable when service workers are unavailable.

## Publish and verify

Publish the root of `main` under GitHub repository **Settings → Pages → Deploy from a branch**. The committed `.nojekyll` enables direct static publishing. After pushing, check the live home page, archive, high-resolution assets and a missing URL. The project mount is `/coventry-alien/`, also used by the custom 404 at arbitrary URL depths.

Run `node scripts/check-browser.mjs` for the browser suite. Set `C26_BREAKPOINT_MATRIX=1` to check every page between 320 and 1920 CSS pixels at eight specified widths. Install Playwright separately for QA or set `C26_PLAYWRIGHT` to an existing installation. Set `C26_BROWSER` to a compatible Chromium or Edge executable when using a system browser. With a public base URL and trailing slash, the suite checks the deployed site. Screenshots are written to `qa-output/version-6-1-local/` or `qa-output/version-6-1-live/`.

## Search Console and analytics

In your Google account, add the URL-prefix property `https://dirminam.github.io/coventry-alien/` in [Search Console](https://search.google.com/search-console/). Choose HTML file verification, download the verification file and commit it unchanged at the repository root. After Pages serves it, select **Verify** and submit `sitemap.xml` in the Sitemaps tool. Keep the verification file deployed. In **URL Inspection**, enter the canonical homepage URL and use **Request indexing** if the URL is eligible. Repeat for important pages such as the archive, tour and visitor lab. Search Console ownership, indexing and search placement are separate checks. [Google’s ownership verification instructions](https://support.google.com/webmasters/answer/9008080?hl=en)

Analytics are disabled. The [Cloudflare Web Analytics documentation](https://developers.cloudflare.com/web-analytics/about/) describes a free privacy-oriented browser beacon that could be evaluated with the owner’s approval. It requires an account and a third-party request. Search Console can provide search appearance metrics after ownership verification without a site analytics beacon. No account or tracking was added.

## Reading references

- The article-led structure takes inspiration from the [Pacific Northwest Tree Octopus website](https://zapatopi.net/treeoctopus/).
- The cloaking article draws its established science context from [NASA Science on wave behaviour](https://science.nasa.gov/ems/03_behaviors/).
- The lab’s conventional propulsion comparison points to [NASA Glenn’s rocket thrust explanation](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/rocket-thrust-equation/).
