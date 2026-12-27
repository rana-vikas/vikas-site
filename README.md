# vikas-site

![Site](https://img.shields.io/badge/site-static-brightgreen)
![Visibility](https://img.shields.io/badge/repo-public-brightgreen)
![Stack](https://img.shields.io/badge/Next.js-16-black)
![License](https://img.shields.io/badge/license-private-lightgrey)

Personal site — career, fitness, cricket, photography and travel. A static
Next.js site: content lives in JSON files in this repo, `npm run build`
turns it into plain HTML/CSS/JS in `out/`, and any static host serves that.
No database, no server, no admin panel.

## How it works

```
content/*.json ──► lib/content (validate + sort) ──► app/ pages ──► next build ──► out/  ──► static host
images-src/   ──► npm run images (resize to WebP) ──► public/images/ ─────────────┘
contact form  ──► browser POSTs to Web3Forms ──► email to your inbox
```

| Path | What it is |
|---|---|
| `content/` | All site content. See [`content/README.md`](content/README.md) for the file formats. |
| `lib/content/` | Zod schemas + loaders. A bad file or a missing image fails the build with the file and field. |
| `app/(public)/` | The pages. Trip and challenge pages are generated per content file. |
| `components/` | UI components. |
| `config/site.ts` | Name, public email, Web3Forms access key. |
| `config/homepageImages.ts` | Homepage hero/section images. |
| `scripts/optimize-images.ts` | `npm run images` — resizes originals from `images-src/` into `public/images/`. |
| `app/opengraph-image.png` | Social-preview image used by every page. |

## Commands

```bash
npm install          # once
npm run dev          # local preview at http://localhost:3000 — content edits show on save
npm run images       # resize new originals in images-src/ into public/images/
npm test             # unit tests (content files, loaders, image script, contact form)
npm run lint
npm run build        # static site in out/
npm run test:e2e     # Playwright, against a running site (PLAYWRIGHT_BASE_URL, default :3000)
```

## Updating the site

1. Edit a file in `content/` (or add a trip in `content/travel/<slug>.json`).
2. For photos: put originals in `images-src/<section>/…`, run `npm run images`,
   paste the printed snippet into the content file.
3. `npm run dev` to check it, then commit and push — the host rebuilds and
   publishes.

## Configuration

- `NEXT_PUBLIC_SITE_URL` — the live address (e.g. `https://vikasrana.com`),
  set in the host's build settings. Used for canonical URLs, the sitemap and
  social previews. Defaults to `http://localhost:3000`.
- `config/site.ts` → `contactFormAccessKey` — the Web3Forms key
  ([web3forms.com](https://web3forms.com)). Public by design; until it's set,
  the contact page shows an email link instead of the form.

## Deploying

Not deployed yet — see [`docs/phase-6-deploy.md`](docs/phase-6-deploy.md)
for the step-by-step plan (Cloudflare Pages, then retiring the old stack).

## History

Until November 2026 this ran as a self-hosted Docker stack (Postgres, MinIO,
NextAuth admin panel, Caddy). That's all in git history before the
`simplify/static-site` branch if it's ever needed.
