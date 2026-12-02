# coventry-alien

**The Coventry College Alien Mystery** is an independent educational fiction archive by Nima about an imagined visit by three extraterrestrial researchers on Wednesday, 2 December 2026. It uses AI-edited photographs based on supplied photographs of Coventry College. Coventry College has no affiliation with the project. The events and visitors are fictional.

[English](https://dirminam.github.io/coventry-alien/) · [فارسی](https://dirminam.github.io/coventry-alien/fa/) · [العربية](https://dirminam.github.io/coventry-alien/ar/) · [Русский](https://dirminam.github.io/coventry-alien/ru/) · [Română](https://dirminam.github.io/coventry-alien/ro/)

## Preview locally

Run `node scripts/serve.mjs` from the repository root with Node.js 20 or newer. Open `http://127.0.0.1:8026/coventry-alien/`. The preview serves the same repository subpath as GitHub Pages. The published site uses HTML, CSS and JavaScript with no server runtime, build step, paid service or key.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html`, `pages/` | Static English home page and 18 case sections |
| `fa/`, `ar/`, `ru/`, `ro/` | Generated translations, localized 404 pages and search indexes |
| `content/articles.txt` | Article copy with titles and section headings |
| `content/phases.tsv`, `content/photos.tsv` | Shared record IDs, chronological phases, English copy and asset assignments |
| `content/interface.psv`, `page-text.psv`, `faq.psv` | Localized interface, page names and descriptions, and questions and answers |
| `content/locales/<code>/` | Localized articles, phase text and photograph descriptions |
| `assets/images/`, `assets/images/thumbs/`, `assets/images/full/` | Shared WebP previews, responsive thumbnails and full-resolution derivatives |
| `assets/css/`, `assets/js/`, `assets/icons/` | Styles, interactions, generated search index and logo |
| `scripts/` | Local preview, site generation and offline photograph preparation |
| `404.html`, `sitemap.xml`, `robots.txt` | GitHub Pages fallback and search discovery files |

## Edit articles and translations

Update `content/articles.txt` using `# Article title` and `## Section heading`, with a paragraph on each line. Each localized article file uses the stable English route slug after the first `#`, followed by translated paragraphs and section headings. Only add reviewed markup for links, quotations and lists. Page settings, curated photographs and cross-references are in `scripts/build.mjs`.

The shared pipe-delimited files carry content in the order English, Persian, Arabic, Russian and Romanian. Edit the existing localized cells for labels, metadata and FAQs. Match photograph and phase translations to the stable ID or phase number in each locale’s tables. Avoid pipes inside field text.

Case annotations in `content/field-notes.psv` use the stable route slug followed by one field note per language. They are included in each edition’s article search.

The creator introduction is the `## [about-the-creator]` section of the About article in all five article files. Keep the section ID to preserve footer deep links.

Run `node scripts/build.mjs` after editing. Review and commit the source and the regenerated pages, search indexes and sitemap. The build validates the localized records and refuses incomplete tables.

## Add a language

Add an entry to the `locales` configuration in `scripts/build.mjs` with a URL code, BCP 47 language tag, native name and direction. Append columns to `interface.psv`, `page-text.psv`, `faq.psv` and `field-notes.psv`. Add `articles.txt`, `photos.psv` and `phases.psv` under `content/locales/<code>/`. The builder emits its pages, alternate links, search index and sitemap entries. The shared stylesheet handles RTL with logical layout properties. Review the font stack and direction for any new script.

The English page addresses and record anchors are stable. A browser stores a preference when a visitor uses the selector. It applies on the bare project home address. Explicit language routes remain available. Search loads its current-language index when first used. Arabic and Persian letter forms, Arabic-script digits and common accents are normalised locally.

## Maintain the photograph archive

Keep the private originals outside the repository. Review identifiable people, vehicle registrations, readable private material, embedded metadata and provenance. Each published photograph receives a phase, location, category, alt text, caption and fictional report.

The offline helper uses Pillow and the source checksums and privacy masks in `scripts/prepare_photos.py`. Run `python scripts/prepare_photos.py "<path to the Desktop alien folder>"` to export the reviewed previews and full-resolution WebPs. Run `python scripts/prepare_artwork.py` afterward to refresh shared 360-pixel thumbnails. To regenerate the optional social card too, pass `--social-fonts C:/Windows/Fonts` or a folder with the Georgia and Arial fonts. Check all derivatives whenever the source or masks change.

For a new photograph, append its SHA-256 to the helper’s source list, add relevant masks and add its record to `content/photos.tsv` and each locale’s `photos.psv`. IDs currently follow the source table order. Append records to preserve existing deep links or explicitly recheck all IDs when changing the order. Update the width and height metadata in the generator when adding a photograph with different proportions. Regenerate the site after exporting derivatives.

To add a confirmed before-and-after pair, place its reviewed before-edit WebP in `assets/images/comparisons/`. Append its filename stem and alt text on the shared record, and add translations of the before-image alt text to each matching localised row. The archive will reveal both reviewed versions together. The supplied set has no confirmed original pairs.

## Publish and verify

Publish the root of `main` under GitHub repository **Settings → Pages → Deploy from a branch**. The committed `.nojekyll` enables direct static publishing. After pushing, check the live home page, archive, high-resolution assets and a missing URL. The project mount is `/coventry-alien/`, also used by the custom 404 at arbitrary URL depths.

The optional QA command is `node scripts/check-browser.mjs`. Install Playwright separately for QA or set `C26_PLAYWRIGHT` to an existing Playwright installation. Set `C26_BROWSER` to a compatible Chromium or Edge executable when using a system browser. Pass the public base URL with a trailing slash to run the same checks remotely. Screenshots are written to `qa-output/stage-2-local/` or `qa-output/stage-2-live/`.

## Reading references

- The article-led structure takes inspiration from the [Pacific Northwest Tree Octopus website](https://zapatopi.net/treeoctopus/).
- The cloaking article draws its established science context from [NASA Science on wave behaviour](https://science.nasa.gov/ems/03_behaviors/).
