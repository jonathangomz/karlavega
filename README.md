# Karla Vega — Artist Portfolio

Bilingual (English / Spanish) portfolio site for visual artist **Karla Vega**, built with [Astro](https://astro.build) and deployed at [karlavega.com](https://karlavega.com).

## Running it

Requires **Node.js `>=22.23.4`** (CI runs Node 24) and **[pnpm](https://pnpm.io/)**:

```bash
pnpm install  # install dependencies from pnpm-lock.yaml
pnpm dev      # http://localhost:4321
pnpm build    # static site into dist/
pnpm preview  # preview the production build locally
```

## Structure

```
public/
  CNAME                 custom domain for GitHub Pages (karlavega.com)
  logo.png              header + footer mark
  favicon-32x32.png     32×32 browser tab icon
  apple-touch-icon.png  180×180 iOS / macOS touch icon
  karla-vega.jpg        default OpenGraph / social preview fallback image
src/
  assets/
    karla-vega.jpg      About page portrait (optimized via astro:assets)
    works/              source artwork images (optimized via astro:assets)
  components/           Header, Footer, LanguageSwitcher, WorkCard, WorkGrid, Pagination
  layouts/              BaseLayout.astro — html shell, SEO/OpenGraph/hreflang tags, header + footer
  pages/
    [...lang]/          one file serves both languages (see below)
      index.astro            /                           featured latest work, statement + 3 recent works
      works/[...page].astro  /works, /works/2 …          all works, 9 per page
      works/[slug].astro     /works/nacimiento-submarino single work, prev/next pager + zoom lightbox
      about.astro            /about
      cv.astro               /cv
      contact.astro          /contact
  styles/               global.css — design tokens, reset, shared helpers
                        (per-component styling lives in each .astro file)
  content/
    works/              one markdown file per artwork (`_example.md` is a template)
    cv/                 one markdown file per CV entry (`_example.md` is a template)
  i18n/ui.ts            every piece of translatable interface text, EN and ES
  data/site.ts          name, logo mark, email, social links, nav, works-per-page
  lib/works.ts          sorting, translation fallback + image helpers
  content.config.ts     frontmatter schemas and CV category order
```

## Languages

The site is English by default and Spanish under `/es/`:

| English | Spanish |
| --- | --- |
| `/` | `/es` |
| `/works`, `/works/2` | `/es/works`, `/es/works/2` |
| `/works/nacimiento-submarino` | `/es/works/nacimiento-submarino` |
| `/about`, `/cv`, `/contact` | `/es/about`, `/es/cv`, `/es/contact` |

The `EN / ES` toggle sits at the right of the header (alongside a compact dropdown menu on mobile viewports) and links directly to the current page in the other language.

Every route lives once, in `src/pages/[...lang]/`, and is built twice — the `[...lang]` parameter is `undefined` for English (no prefix) and `'es'` for Spanish. Interface text comes from `src/i18n/ui.ts`; add a key to both `en` and `es` and read it with `t('my.key')`.

## Adding a work

Copy `src/content/works/_example.md` to a new file in the same folder. The filename becomes the URL (`long-grass.md` → `/works/long-grass`). Files whose name starts with `_` are ignored, so the template never appears on the site.

```markdown
---
title: "Long Grass"
medium: "Oil on canvas"
year: 2025
size: "160 x 130 cm"
summary: "Optional. Shown as the last row of the info table."
date: 2025-10-17                           # sort key — newest first everywhere
image: ../../assets/works/long-grass.jpg   # optional, see below
# draft: true                              # hide without deleting
es:                                        # optional Spanish overrides
  title: "Hierba alta"
  medium: "Óleo sobre lienzo"
  summary: "..."
---
```

Write the entry in English; add an `es:` block (`title`, `medium`, `size`, `summary`) to translate it. Any field left out of `es:` falls back to the English one, so a work with no `es:` block still shows up on the Spanish site.

Works are ordered by `date`, newest first. The newest work is featured at the top of the home page above the artist statement (`home.statement` in `src/i18n/ui.ts`), and the next three appear in the recent works grid below it. Individual work pages include previous/next navigation and a click-to-zoom full-screen lightbox. The works index paginates at 9 per page — change `WORKS_PER_PAGE` in `src/data/site.ts`.

## Images

Put artwork files in `src/assets/works/` and reference them with a relative path so Astro generates responsive optimized variants automatically:

```yaml
image: ../../assets/works/long-grass.jpg
```

If `image` is omitted, the work falls back to a `https://placehold.co` placeholder sized from `imageWidth` / `imageHeight` (defaults: `1200` × `1500`) and labelled with the work's localized title via `workImage()` in [src/lib/works.ts](src/lib/works.ts).

The About page portrait lives at `src/assets/karla-vega.jpg` and is imported directly in `src/pages/[...lang]/about.astro` for responsive `<Image />` optimization. A copy at `public/karla-vega.jpg` is used by `src/layouts/BaseLayout.astro` as the default OpenGraph / Twitter preview image on pages that do not specify their own image.

## Adding a CV entry

One markdown file per timeline entry in `src/content/cv/` — copy `_example.md` there. If no published entries exist, the CV page shows `cv.empty` from `src/i18n/ui.ts`.

```markdown
---
title: "Exhibition or role title"
year: "2025"                  # free text, so "2024–2025" works too
venue: "Gallery or institution"
location: "City, Country"
category: "solo"              # experience | solo | group | recognition | residencies | education
date: 2025-09-01              # sort key within the category (newest first)
# description: "Optional line under the venue."
# draft: true                 # hide without deleting
es:                           # optional Spanish overrides (same fallback rule as works)
  title: "..."
  venue: "..."
  location: "Ciudad, País"
  description: "..."
---
```

Write generic roles, degrees, locations, and descriptions in English at the top level with Spanish overrides under `es:`, while keeping exhibition titles and proper venue/institution names in their original language.

Categories are validated by the schema and rendered in the explicit order defined by `CV_CATEGORY_ORDER` in `src/content.config.ts`:

1. `experience` (`cv.experience`)
2. `solo` (`cv.solo`)
3. `group` (`cv.group`)
4. `recognition` (`cv.recognition`)
5. `residencies` (`cv.residencies`)
6. `education` (`cv.education`)

Categories with no published (`draft: false`) entries are omitted automatically.

## Logo & favicons

The mark in `public/logo.png` appears beside the artist name in the header and beside the copyright line in the footer. Both read `mark`, `markWidth`, and `markHeight` from `src/data/site.ts` — set `mark: ''` to display the name on its own.

Browser tab and touch icons live in `public/favicon-32x32.png` (`32×32`) and `public/apple-touch-icon.png` (`180×180`), linked in `src/layouts/BaseLayout.astro`.

## Deployment

Pushes to `main` automatically build and deploy `dist/` to **GitHub Pages** via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) using Node.js 24 and `pnpm` 12 (`pnpm install --frozen-lockfile && pnpm run build`).

The custom domain `https://karlavega.com` is configured in both `astro.config.mjs` (`site`) and `public/CNAME`.
