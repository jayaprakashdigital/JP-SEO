# SerpBear Work Log
**Always read this file before starting any SerpBear-related work.**
Last updated: 2026-06-06

---

## System Architecture

| Component | Location | Port |
|-----------|----------|------|
| SerpBear app | Docker: `serpbear-e7gi-serpbear-1` | `32792` (host) → `3000` (container) |
| SerpBear data volume | `/var/lib/docker/volumes/serpbear-e7gi_serpbear_data/_data/` | — |
| Settings file (inside container) | `/app/data/settings.json` | — |
| GSC cache files | `/app/data/SC_{domain}.json` | — |
| GSC panel (custom dashboard) | `/root/gsc-panel/` | not deployed as container yet |
| SC cache refresh cron | runs daily at 03:00 | `/root/refresh_sc_cache.sh` |

SerpBear data on host: `/var/lib/docker/volumes/serpbear-e7gi_serpbear_data/_data/`

---

## GCP / Service Account Setup

| Account | Email | Purpose |
|---------|-------|---------|
| Primary SA (SerpBear internal) | `serpbear1@seo-agent-498417.iam.gserviceaccount.com` | Encrypted inside SerpBear settings |
| Fresh SA (scripts/GSC panel) | `serpbear-bot@serpbear-fresh-data.iam.gserviceaccount.com` | Used by `/root/serpbear-gsc-key.json` |
| OAuth user token | `/root/webmasters_token.json` | Used by GSC panel & populate scripts (jayaprakashdig@gmail.com) |

**GCP Projects:**
- `seo-agent-498417` — original project (serpbear1 SA lives here)
- `serpbear-fresh-data` — newer project (serpbear-bot SA lives here, used by gsc-panel)

**GSC Property:**
- Domain property: `sc-domain:drshivdiggikar.com`
- URL-prefix property: `https://drshivdiggikar.com/`  
- Owner: `jayaprakashdig@gmail.com` (OAuth user)
- Both service accounts added as `siteOwner`

---

## Domains in SerpBear

| Domain | GSC Cache File |
|--------|---------------|
| drshivdiggikar.com | `SC_drshivdiggikar.com.json` ✅ has data |
| saishubtours.in | `SC_saishubtours.in.json` |

---

## SerpBear Settings — Key Fields

Settings are in `/app/data/settings.json` inside container. Fields of note:
- `search_console: true`
- `search_console_integrated: true`
- `search_console_client_email` — Cryptr-encrypted service account email
- `search_console_private_key` — Cryptr-encrypted private key
- `scraper_type: "serper"` (was using Serper API)
- `keywordsColumns: ["History", "Volume", "Search Console", "Best"]`

**Cryptr secret** (for encrypting/decrypting SA keys into settings):
```
dbuB1wwB106vSiRhVPDVI5kKW3Lz2q3tgScZSy3SWvcFOyTHGftsHpVvSGUhi0rT
```

---

## Scripts in /root

| Script | Purpose |
|--------|---------|
| `serpbear-gsc-key.json` | Service account key for `serpbear-bot@serpbear-fresh-data` |
| `update_serpbear_gsc.js` | Encrypts SA key into SerpBear settings.json (run inside container) |
| `populate_sc_cache.py` | Queries GSC via OAuth token, writes `SC_domain.json` cache directly |
| `check_gsc_data.py` | Verifies SA has GSC access & returns data rows |
| `check_gsc_match.py` | Compares different GSC query params to match UI numbers |
| `refresh_sc_cache.sh` | Wrapper that runs `populate_sc_cache.py` (called by cron at 3am) |
| `gsc_full_flow.py` | One-shot OAuth flow — adds SA email as GSC siteOwner via user token |
| `gsc_full_flow2.py` | Same, updated to use `serpbear1@seo-agent-498417.iam.gserviceaccount.com` |
| `gsc_authorize.py` | OAuth PKCE authorize helper |
| `webmasters_token.json` | Stored OAuth token for jayaprakashdig@gmail.com |

---

## GSC Panel (Custom Dashboard)

Located at `/root/gsc-panel/`. A FastAPI app for a full GSC analytics dashboard.

**Key files:**
- `app.py` — FastAPI routes (overview, pages, keywords, CrUX, etc.)
- `auth.py` — OAuth credential management (uses `webmasters_token.json`)
- `templates/` — HTML templates
- `static/` — CSS/JS

**Auth approach:** Uses user OAuth refresh token (not SA) via `webmasters_token.json`.  
Site: `https://drshivdiggikar.com/`  
Project: `serpbear-fresh-data`

**Status:** Built, not running as persistent container yet. Run with:
```bash
cd /root/gsc-panel && uvicorn app:main --host 0.0.0.0 --port 8200
```

---

## Cron Jobs

```
0 3 * * *   /root/refresh_sc_cache.sh    # Daily SC cache refresh at 3am
```

---

## Work Done (Completed)

- [x] SerpBear container deployed and running (`serpbear-e7gi-serpbear-1`)
- [x] GSC integration enabled in SerpBear settings (`search_console_integrated: true`)
- [x] Service account `serpbear1@seo-agent-498417` created and encrypted into SerpBear settings
- [x] Service account `serpbear-bot@serpbear-fresh-data` created, key saved to `/root/serpbear-gsc-key.json`
- [x] Both SAs added as `siteOwner` on `sc-domain:drshivdiggikar.com` and `https://drshivdiggikar.com/`
- [x] OAuth user token obtained and saved to `/root/webmasters_token.json` (jayaprakashdig@gmail.com)
- [x] `populate_sc_cache.py` written — queries GSC via OAuth, writes SC cache files directly
- [x] Daily cron (`0 3 * * *`) set for `refresh_sc_cache.sh`
- [x] GSC cache data confirmed working: `SC_drshivdiggikar.com.json` has real data (keywords, clicks, impressions)
- [x] Custom GSC panel (`/root/gsc-panel/`) built with FastAPI — overview, pages, keywords, CrUX tabs
- [x] `check_gsc_data.py` and `check_gsc_match.py` written to debug SA vs OAuth data discrepancy
- [x] Confirmed: SA returns 0 rows because `sc-domain:` property data is only accessible via OAuth user token (not SA). `populate_sc_cache.py` solves this by using OAuth.
- [x] DrShiv SEO audit docs created at `/root/drshivdiggikar-seo/` (full site audit, 90-day plan, agent setup, operating procedures)
- [x] `saishubtours.in` added as second domain in SerpBear
- [x] Per-domain GSC architecture built (2026-06-06): `utils/gscPanel.ts` refactored with `siteUrl` param on all helpers; `utils/gscProperty.ts` resolver; all 9 API routes accept `?domain=`; React Query hooks keyed by domain; `DomainGscLayout` + `DomainGscSubNav` components; 9 per-domain pages at `/domain/[slug]/gsc/*`; "Search Console" tab added to DomainHeader; image rebuilt and deployed
- [x] **URL restructure (2026-06-07)**: Moved menu pages to `/domain/[slug]/[menu]` pattern:
  - `pages/domain/[slug]/insight.tsx` — was `/domain/insight/[slug]`
  - `pages/domain/[slug]/console.tsx` — was `/domain/console/[slug]`
  - `pages/domain/[slug]/ideas.tsx` — was `/domain/ideas/[slug]`
  - Updated `Sidebar.tsx`, `DomainHeader.tsx`, `TopBar.tsx` href/match patterns
  - Old dirs `pages/domain/insight/`, `console/`, `ideas/` deleted
  - **Build note**: must delete `.next/` from source before `docker build --no-cache` or old routes persist

- [x] **Domain Selector feature (2026-06-07)**: Replaced project selector with domain selector on app load:
  - `context/ProjectContext.tsx` → repurposed as `DomainContext`; `selectedDomain` (slug) in `localStorage` key `serpbear_domain`
  - `components/common/DomainSelector.tsx` — new full-screen overlay showing actual domains with favicons; no project grouping
  - `pages/_app.tsx` — `InnerApp` wrapper shows `DomainSelector` when no domain selected (except login page); syncs domain from URL slug
  - `components/common/Sidebar.tsx` — removed project display, "Switch Project" → "Switch Domain" button
  - `pages/domains/index.tsx` + `pages/domain/[slug]/index.tsx` — removed all project filtering
  - Port after rebuild: `32801`

- [x] **Project Selector feature (2026-06-06)**: Multi-project support added to SerpBear:
  - DB migration `1749250000000-add-domain-project-field.js` — adds `project` column to domain table
  - Seeded: `drshivdiggikar.com` → "DrShiv Digital", `saishubtours.in` → "SaiShub Tours"
  - `context/ProjectContext.tsx` — React context stores selected project in `localStorage` key `serpbear_project`
  - `components/common/ProjectSelector.tsx` — full-screen overlay to pick or create a project
  - `pages/_app.tsx` — shows ProjectSelector overlay on all non-login pages when no project selected
  - `pages/domains/index.tsx` — filters domain list to selected project; "Switch" link in header
  - `components/common/Sidebar.tsx` — shows project name under logo; "Switch Project" footer button
  - `components/domains/AddDomain.tsx` — auto-assigns new domains to the selected project
  - API `/api/domains` — `?project=` filter param; `project` field in POST/PUT body
  - Port after rebuild: `32794`

- [x] **Phase 1 GSC UI Rebuild completed (2026-06-06)** on branch `phase-1-gsc-ui-rebuild`:
  - P0 Security: OAuth secrets moved to env vars; `resolveSiteUrl` returns null for unknown domain; all 9 API routes return 404 for unknown domain; migration error handling fixed
  - P1 Utilities: `utils/gsc/errors.ts`, `utils/gsc/queryParams.ts` (comparison periods, filters), `utils/gsc/siteResolver.ts`
  - P2 Components: `GscErrorState`, `GscEmptyState`, `GscPropertyHeader`, `GscMetricToggleBar` created; `GscLineChart` upgraded with comparison dashed lines and active metric filtering; `GscMetricCards` upgraded with toggled state and metric colors
  - P3 Performance API+UI: `/api/gsc/performance.ts` rebuilt with `parsePerformanceParams`, `buildDimFilters`, parallel dim fetches, dates tab, comparison support; `useFetchGscPerformance` hook accepts full `PerformanceFilters` object; domain and global Performance pages rebuilt with GSC parity: 6 tabs (Queries/Pages/Countries/Devices/Search Appearance/Dates), filter chips, comparison toggle, metric toggles, error/empty states
  - P4 Error states: `GscErrorState` added to all 9 domain GSC pages + global GSC pages
  - P5 Config: `.env.example` updated with all GSC env vars; `gsc_property` persisted through `pages/api/domains.ts` PUT; `DomainSettings` type updated
  - Verification: lint ✅, typecheck ✅ (no new errors), build ✅, tests at baseline (15 fail / 24 pass — same as main)

---

## Known Issues / Gotchas

1. **SA returns 0 rows for sc-domain:** Service accounts cannot access `sc-domain:` properties directly even as siteOwner. Must use OAuth user token. `populate_sc_cache.py` handles this.
2. **SerpBear API requires auth:** `/api/domains` and most endpoints return `{"error":"Not authorized"}` without a session cookie. Use direct file access for scripting.
3. **Cryptr encryption:** SerpBear encrypts SA credentials using `cryptr` with the secret above. To update SA keys, run `update_serpbear_gsc.js` inside the container.
4. **sqlite3 not in container:** `sqlite3` CLI not available in the SerpBear container. Access DB via Node.js or direct file copy.
5. **Port changes on restart:** Container port `32792` may change. Check with `docker port serpbear-e7gi-serpbear-1 3000`.

---

## Upcoming Tasks

- [ ] Add `saishubtours.in` OAuth GSC data to `populate_sc_cache.py` (currently only drshiv is refreshed)
- [ ] Set up SerpBear keyword scraping to actually run (Serper API key is placeholder `SERPER_API_KEY_HERE`)
- [ ] Connect Paperclip SEO agents to pull SerpBear ranking data
- [ ] Set up automated alerts when keyword positions drop significantly
- [ ] Add `sc-domain:saishubtours.in` to GSC access for service accounts

---

## Quick Reference Commands

```bash
# Check SerpBear container status
docker ps --filter name=serpbear

# View SerpBear settings
docker exec serpbear-e7gi-serpbear-1 cat /app/data/settings.json | python3 -m json.tool

# View GSC cache for drshiv
docker exec serpbear-e7gi-serpbear-1 cat /app/data/SC_drshivdiggikar.com.json | python3 -m json.tool | head -40

# Manually run SC cache refresh
/root/refresh_sc_cache.sh

# Test GSC access via SA
/root/.venv_gsc/bin/python /root/check_gsc_data.py

# Update SerpBear SA keys (run inside container)
docker cp /root/serpbear-gsc-key.json serpbear-e7gi-serpbear-1:/tmp/gsc-key.json
docker exec serpbear-e7gi-serpbear-1 node /tmp/update_serpbear_gsc.js

# Start GSC panel manually
cd /root/gsc-panel && uvicorn app:main --host 0.0.0.0 --port 8200
```
