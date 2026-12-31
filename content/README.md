# Site content

Everything the public site shows lives in this folder. Edit a file, run
`npm run dev` to preview, then commit and push. The schemas in
`lib/content/schema.ts` validate every file — a typo fails the build with the
file name and field, instead of breaking a page.

| File | What it holds |
|---|---|
| `profile.json` | Name, headline, tagline, summary (array = paragraphs), optional `resume` PDF path |
| `career.json` | `experience`, `skills`, `projects`, `achievements`, `certifications` |
| `fitness.json` | `journey` (start year, story) and `competitions` |
| `fitness-challenges/<slug>.json` | One challenge each, with its day-by-day `entries` |
| `cricket.json` | `team`, `players`, `tournaments`, `matches`, `memories` |
| `photography.json` | `equipment` and `albums` (each with `photos`) |
| `travel/<slug>.json` | One trip each — the file name is the URL slug |
| `journal/<slug>.md` | One article each, written in Markdown — the file name is the URL slug (`/journal/<slug>`) |
| `prompts.json` | The prompt library: a `prompts` array (optional file) |

## Conventions

- **Order:** array order is display order. (Experience, trips and matches are
  sorted by date, newest first; featured projects come first.)
- **Drafts:** add `"published": false` to hide anything. Omitted = published.
- **Dates:** `"2026-03"` or `"2026-03-14"`.
- **Long text:** a string, or an array of strings — paragraphs for summaries
  and stories, bullet points for experience descriptions.
- **Images:** `{ "src": "/images/travel/ladakh/cover.webp", "alt": "..." }`,
  pointing at a file under `public/images/...` — see [Adding images](#adding-images).
  The build fails if a referenced file doesn't exist.
- **Homepage:** shows the most recent published trip and the first 4 photos
  marked `"featured": true`.

## Adding images

1. Copy the originals (JPEG/PNG/WebP/TIFF, any size) into `images-src/`,
   mirroring where they should end up — e.g. `images-src/travel/ladakh-2026/`.
   This folder is gitignored; your photo library (Immich) stays the home of
   the originals.
2. Run `npm run images`. Each new or changed original is resized to at most
   2000px on its longest side, saved as WebP (quality 80) in
   `public/images/<same path>/<name>.webp`, and stripped of EXIF — including
   GPS location. File names are lowercased with spaces turned into hyphens.
3. Paste the printed `{ "src", "width", "height" }` snippets into the content
   file, add `alt` text, and commit the new files in `public/images/`.

HEIC photos from a phone aren't supported — export them as JPEG first.
Camera details (`camera`, `lens`, `iso`, …) for the photography lightbox are
typed into `photography.json` by hand, since the metadata is stripped.

## Journal articles

Each article is a Markdown file in `journal/`. It starts with a short header
between `---` lines, then the text:

```markdown
---
title: Writing prompts that behave
date: 2026-12-20
category: Tech
summary: One or two sentences shown on the list and in link previews.
tags: [ai, prompts]
published: true
---

Your article starts here.

## A heading

A paragraph with **bold**, *italic*, `code` and a [link](https://example.com).
```

- `category` must be `Tech`, `Fitness` or `Thoughts` (add more in `JOURNAL_CATEGORIES`
  in `lib/content/schema.ts`). `tags`, `cover.src`/`cover.alt` and `published`
  are optional; `published: false` hides a draft.
- Supported Markdown: `##`/`###`/`####` headings, paragraphs, `-` and `1.` lists,
  `>` quotes, fenced code blocks, `---` rules, and an image on its own line:
  `![alt text](/images/journal/photo.webp)` (add it with `npm run images`).
  Raw HTML is not supported, and links must be `https://`, `mailto:` or start with `/`.
- Articles are listed newest first; reading time is worked out from the word count.
- The three files shipped here are **samples** — replace or delete them.

## Prompts

`prompts.json` holds the library shown at `/prompts`. One entry:

```json
{
  "slug": "code-review-assistant",
  "title": "Code review assistant",
  "category": "Engineering",
  "summary": "Review a pull request for correctness first, then readability.",
  "prompt": ["You are a senior engineer reviewing a pull request.", "List correctness risks first."],
  "tags": ["review", "code"],
  "model": "Works with any chat model",
  "featured": true
}
```

`prompt` is an array of lines. `featured: true` shows that prompt on the homepage
(otherwise the first one). The category filter on the page is built from the
categories you use.

## Examples

A trip — `travel/ladakh-2026.json`:

```json
{
  "title": "Ladakh Road Trip",
  "location": "Ladakh, India",
  "startDate": "2026-06-02",
  "endDate": "2026-06-12",
  "summary": ["First paragraph.", "Second paragraph."],
  "cover": { "src": "/images/travel/ladakh-2026/cover.webp", "alt": "Pangong Lake at dawn" },
  "locations": [{ "name": "Leh" }, { "name": "Pangong Tso", "latitude": 33.75, "longitude": 78.66 }],
  "memories": [
    { "title": "Khardung La", "image": { "src": "/images/travel/ladakh-2026/khardung-la.webp" } }
  ]
}
```

A photo inside an album in `photography.json`:

```json
{
  "image": { "src": "/images/photography/street/old-delhi.webp", "alt": "Chandni Chowk at dusk" },
  "caption": "Old Delhi",
  "featured": true,
  "camera": "Sony A7 IV",
  "lens": "35mm f/1.4",
  "iso": 400
}
```

A match in `cricket.json` (`tournament` is the slug of an entry in `tournaments`):

```json
{ "opponent": "Gurgaon Strikers", "matchDate": "2026-04-19", "result": "Won by 20 runs", "tournament": "summer-cup-2026" }
```
