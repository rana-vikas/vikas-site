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

## Conventions

- **Order:** array order is display order. (Experience, trips and matches are
  sorted by date, newest first; featured projects come first.)
- **Drafts:** add `"published": false` to hide anything. Omitted = published.
- **Dates:** `"2026-03"` or `"2026-03-14"`.
- **Long text:** a string, or an array of strings — paragraphs for summaries
  and stories, bullet points for experience descriptions.
- **Images:** `{ "src": "/images/travel/ladakh/cover.webp", "alt": "..." }`,
  with the file placed under `public/images/...`.
- **Homepage:** shows the most recent published trip and the first 4 photos
  marked `"featured": true`.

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
