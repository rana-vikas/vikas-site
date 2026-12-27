# Phase 6 — Deploy the static site (plan)

Status: **not started** (written 2026-11-07). Phases 0–5 are done on the
`simplify/static-site` branch; `main` and the server are still the old Docker
stack. This file is the hand-off for whoever (you or Claude) picks Phase 6 up.

## Where things stand

| | State |
|---|---|
| Branch `simplify/static-site` | Static Next.js export. `npm run build` → `out/` (~2.8 MB). Commits `36c6a23` … `0d0d6f8`. |
| `main` | Old stack, last commit `d082ca1`. Untouched. |
| Server `vrana@192.168.1.29` (`~/projects/vikas-site`, on `main`) | Old Docker stack still running: `vikas-site-web-1`, `-db-1`, `-minio-1`. Nightly cron `15 2 * * * … make backup-all`. Backup taken 2026-11-07: `backups/db-20261107-132932.sql.gz` + `backups/minio-mirror/`. DB held no real data beyond what's now in `content/` (photos/trips were seed placeholders). |
| Domain | None yet. Use the free `*.pages.dev` address; add a domain later. |
| Contact form | Web3Forms, key **not set** (`config/site.ts` → `contactFormAccessKey`). Until set, `/contact` shows an email link. |

Decision: **Cloudflare Pages** (free, unlimited bandwidth, builds on push).
Fallback if that's ever unwanted: homelab nginx — see the last section.

## Before you start (≈15 min)

1. **Web3Forms key** — get one at https://web3forms.com for the inbox that
   should receive messages, paste into `config/site.ts`
   (`contactFormAccessKey: "…"`), commit. The key is public by design.
   Also check the free plan's monthly limit at https://web3forms.com/pricing
   (not confirmed during Phase 4).
2. **Local sanity check** on the branch:
   ```bash
   npm ci && npm test && npm run lint && npm run build
   npx serve@14.2.4 out        # click through http://localhost:3000
   ```
3. **Optional but nice:** add at least one real trip in `content/travel/`.
   While there are none, the build emits a hidden placeholder page
   `/travel/__no-trips` (renders the 404) because a static export can't have
   a dynamic route with zero pages — see `app/(public)/travel/[slug]/page.tsx`.

## Step 1 — Security & cache headers (code change, do first)

Caddy used to add `X-Content-Type-Options: nosniff` and
`Referrer-Policy: strict-origin-when-cross-origin`. Cloudflare Pages reads a
`_headers` file from the output folder; files in `public/` are copied into
`out/`, so add **`public/_headers`**:

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
```

Skip a Content-Security-Policy for now — it would have to allow the
OpenStreetMap iframe (travel itinerary) and `api.web3forms.com`; easy to get
wrong for little gain on a static site. Commit.

## Step 2 — Merge to `main`

Cloudflare will deploy `main` as production.

```bash
git checkout main
git merge --no-ff simplify/static-site
git push origin main
```

(Or open a PR from the branch and merge it on GitHub.) `d082ca1` is the
last old-stack commit if anything ever needs to be recovered.

## Step 3 — Create the Cloudflare Pages project (dashboard, you)

1. Sign up / log in at https://dash.cloudflare.com → **Workers & Pages** →
   **Create** → **Pages** → **Connect to Git** → authorize GitHub → pick
   `rana-vikas/vikas-site`.
2. Build settings:

   | Setting | Value |
   |---|---|
   | Production branch | `main` |
   | Framework preset | Next.js (Static HTML Export) — or "None" |
   | Build command | `npm run build` |
   | Build output directory | `out` |
   | Root directory | *(empty)* |

3. Environment variables (Production **and** Preview):

   | Name | Value |
   |---|---|
   | `NODE_VERSION` | `22` |
   | `NEXT_PUBLIC_SITE_URL` | `https://<project-name>.pages.dev` (the address Cloudflare shows; set it, then **retry** the first deployment so URLs bake in correctly) |

4. Save and deploy. Every later `git push` to `main` redeploys; pushes to
   other branches get their own preview URLs.

The project name decides the address (`vikas-site` → `vikas-site.pages.dev`
if free) — pick it deliberately.

## Step 4 — Verify the live site

- [ ] All pages load: `/`, `/career`, `/fitness`, `/fitness/challenges`,
      `/fitness/challenges/100-day`, `/fitness/challenges/365-day`,
      `/cricket`, `/photography`, `/travel`, `/contact`.
- [ ] Clean URLs work (`/career`, not `/career.html`), and a bogus URL shows
      the site's 404 page.
- [ ] Homepage images load as `.webp` from `/images/homepage/`.
- [ ] `/robots.txt` and `/sitemap.xml` list the `pages.dev` address (not
      `localhost`) — if not, `NEXT_PUBLIC_SITE_URL` wasn't set at build time.
- [ ] Social preview: paste the URL into https://www.opengraph.xyz — should
      show `opengraph-image.png`.
- [ ] Headers: `curl -I https://<project>.pages.dev/` shows `nosniff` etc.
- [ ] Contact form: send yourself a real message; reply to it and confirm the
      reply goes to the sender's address.
- [ ] Optional: `PLAYWRIGHT_BASE_URL=https://<project>.pages.dev npm run test:e2e`
      (contact tests fake Web3Forms, so no real mail is sent).

## Step 5 — Retire the old stack on 192.168.1.29

Only after Step 4 passes. The server checkout is on `main` at `d082ca1`, so
its `docker/` folder and `Makefile` still exist there.

```bash
ssh vrana@192.168.1.29
cd ~/projects/vikas-site

# 1. one last backup (keeps the old data recoverable)
make backup-all

# 2. stop the nightly backup — remove the "make backup-all" line
crontab -e

# 3. stop and remove the containers (volumes kept for now)
docker compose -f docker/docker-compose.yml --env-file .env.local down

# 4. copy the backups somewhere off this disk, e.g.
#    scp -r vrana@192.168.1.29:~/projects/vikas-site/backups ./vikas-site-old-backups
```

A few weeks later, once nothing's missed: delete the volumes
(`docker volume rm vikas-site_pgdata vikas-site_miniodata`), remove
`.env.local` (holds old DB/MinIO/auth secrets), and either delete
`~/projects/vikas-site` or `git pull` it to the new `main` for reference.
ufw only has 80/443 open (no 3000/9000/9001 rules to remove); leave 80/443 if
other homelab services use them.

## Later — custom domain

1. Buy a domain (any registrar; Cloudflare Registrar sells at cost).
2. Pages project → **Custom domains** → add it (Cloudflare creates DNS + TLS).
3. Change `NEXT_PUBLIC_SITE_URL` to `https://<domain>` in Pages env vars and
   redeploy. No code changes. Optionally redirect `pages.dev` → domain.

## Rollback

- Bad deploy: Pages project → **Deployments** → pick the previous one →
  **Rollback**. Instant.
- Abandon the static site entirely (before Step 5): the old stack is still
  running on the server; nothing to do. After Step 5: restore from
  `backups/` with `d082ca1`'s `docker/` + `make up` + `pg_restore`.

## Alternative — host on the homelab instead

If Cloudflare Pages isn't wanted: build locally or in CI, copy `out/` to the
server, serve with nginx.

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  location / { try_files $uri $uri.html $uri/ =404; }
  error_page 404 /404.html;
  location /_next/static/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
  add_header X-Content-Type-Options nosniff always;
  add_header Referrer-Policy strict-origin-when-cross-origin always;
}
```

`docker run -d --name vikas-site -p 8080:80 -v ~/vikas-site-out:/usr/share/nginx/html:ro -v ~/vikas-site-nginx.conf:/etc/nginx/conf.d/default.conf:ro nginx:alpine`,
then expose it with a Cloudflare Tunnel (no router port-forwarding, free
HTTPS) — which still needs a domain on Cloudflare. Deploys become
"`npm run build` + `rsync out/`", so Cloudflare Pages remains the simpler option.

## Known loose ends (not blockers)

- `app/opengraph-image.png` has the headline text baked in; regenerate if the
  tagline changes.
- E2E contact-form tests skip until the Web3Forms key is set.
- `framer-motion` and the motion effects stay — a presentation choice, not
  infrastructure.
