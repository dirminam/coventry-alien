# coventry-alien

**The Coventry College Alien Mystery** is an independent educational fiction archive about an imagined visit by three extraterrestrial researchers on Wednesday, 2 December 2026. It uses AI-edited photographs based on supplied photographs of Coventry College. Coventry College has no affiliation with the project. The events and visitors are fictional.

[GitHub Pages address](https://dirminam.github.io/coventry-alien/)

## Preview locally

Run `node scripts/serve.mjs` from the repository root with Node.js 20 or newer. Open `http://127.0.0.1:8026/coventry-alien/`. The preview serves the same repository subpath as GitHub Pages. The published site uses HTML, CSS and JavaScript with no server runtime, build step, paid service or key.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html`, `pages/` | Committed static home page and 17 case sections |
| `content/articles.txt` | Article copy with titles and section headings |
| `content/phases.tsv` | Chronological phases and fictional accounts |
| `content/photos.tsv` | Photograph assignments, captions, alt text and fictional reports |
| `assets/images/`, `assets/images/full/` | Reviewed WebP previews and full-resolution derivatives |
| `assets/css/`, `assets/js/`, `assets/icons/` | Styles, interactions, generated search index and logo |
| `scripts/` | Local preview, site generation and offline photograph preparation |
| `404.html`, `sitemap.xml`, `robots.txt` | GitHub Pages fallback and search discovery files |

## Edit the investigation

Update `content/articles.txt` using `# Article title` and `## Section heading`, with a paragraph on each line. The generator treats article body lines as trusted markup to support citations and quotations, so only add content you have reviewed. Edit phase summaries in `content/phases.tsv`. Page settings, curated photographs, FAQs and related links are in `scripts/build.mjs`. The source tables use pipes as delimiters. Avoid pipes within field text.

Run `node scripts/build.mjs` after editing. It regenerates the HTML, 404, search index, sitemap and robots file. Review and commit the source and generated files together. Keep article titles in sync with references in the generator and phase table.

## Maintain the photograph archive

Keep the private originals outside the repository. Review identifiable people, vehicle registrations, readable private material, embedded metadata and provenance. Each published photograph receives a phase, location, category, alt text, caption and fictional report.

The offline helper uses Pillow and the source checksums and privacy masks in `scripts/prepare_photos.py`. Run `python scripts/prepare_photos.py "<path to the Desktop alien folder>"` for this source set. It finds each input by SHA-256 and exports a preview and a full-resolution WebP from reviewed pixels. Check both derivatives whenever the source or masks change.

For a new photograph, append its SHA-256 to the helper’s source list, add any relevant masks and insert a row in `content/photos.tsv` in phase order. Archive IDs are based on row order. Check curated photo selections and deep links after inserting a row. Replace in place when an existing record should keep its identifier.

To add a confirmed before-and-after pair, place its reviewed before-edit WebP in `assets/images/comparisons/`. Append its filename stem and alt text as two additional fields on its photograph row. The archive will render both reviewed versions together. The initial source set has no confirmed original pairs.

## Publish and verify

Publish the root of `main` under GitHub repository **Settings → Pages → Deploy from a branch**. The committed `.nojekyll` enables direct static publishing. After pushing, check the live home page, archive, high-resolution assets and a missing URL. The project mount is `/coventry-alien/`, also used by the custom 404 at arbitrary URL depths.

The optional QA command is `node scripts/check-browser.mjs`. Install Playwright separately for QA or set `C26_PLAYWRIGHT` to an existing Playwright installation. Set `C26_BROWSER` to a compatible Chromium or Edge executable when using a system browser. Pass the public base URL with a trailing slash to run the same checks remotely. Screenshots are written to the ignored `qa-output/` directory.

## Reading references

- The article-led structure takes inspiration from the [Pacific Northwest Tree Octopus website](https://zapatopi.net/treeoctopus/).
- The cloaking article draws its established science context from [NASA Science on wave behaviour](https://science.nasa.gov/ems/03_behaviors/).
