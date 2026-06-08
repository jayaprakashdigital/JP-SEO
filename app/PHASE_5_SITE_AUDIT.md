# Phase 5: Site Audit

## Objective

Build a real site audit engine that crawls domain pages and detects technical/content SEO issues used by SEO Health Score and Action Center.

## Current State

- No crawler/audit model exists.
- `cheerio` and `axios` already exist in dependencies and are used by SERP scraping.
- GSC pages can provide top URLs to seed audits.
- Sitemap API exists only through GSC sitemap listing, not crawler ingestion.

## Desired State

- Site Audit can crawl a domain from sitemap, GSC pages, or manual seed URLs.
- Audit checks:
  - titles
  - meta descriptions
  - headings
  - images
  - internal links
  - broken links
  - canonicals
  - robots
  - sitemap
  - structured data
- Audit results persist by run and URL.
- Issues feed Health Score and Action Center.

## Existing Components Reusable

- `axios`
- `cheerio`
- `components/gsc/GscTable.tsx`
- `components/gsc/GscSection.tsx`
- `components/common/SidePanel.tsx`
- `utils/gscPanel.ts`
- `utils/searchConsole.ts`

## Files To Modify

- `database/database.ts`
- `components/common/Sidebar.tsx`
- `pages/index.tsx`
- `types.d.ts`
- `package.json` only if a robots/sitemap parser dependency is approved

## Files To Create

- `database/models/auditRun.ts`
- `database/models/auditPage.ts`
- `database/models/auditIssue.ts`
- `database/migrations/*-create-site-audit-tables.js`
- `utils/audit/crawler.ts`
- `utils/audit/checks.ts`
- `utils/audit/robots.ts`
- `utils/audit/sitemap.ts`
- `utils/audit/urlQueue.ts`
- `utils/audit/issueFactory.ts`
- `pages/api/audit/runs.ts`
- `pages/api/audit/run.ts`
- `pages/api/audit/issues.ts`
- `services/siteAudit.ts`
- `components/audit/AuditOverview.tsx`
- `components/audit/AuditIssuesTable.tsx`
- `components/audit/AuditRunStatus.tsx`
- `components/audit/AuditPageDetail.tsx`
- `pages/domain/[slug]/seo/site-audit.tsx`

## Database Changes

Add `audit_run` table:

- `ID`
- `domain`
- `status`
- `started_at`
- `finished_at`
- `pages_found`
- `pages_crawled`
- `error`
- `settings_json`

Add `audit_page` table:

- `ID`
- `runID`
- `domain`
- `url`
- `status_code`
- `title`
- `meta_description`
- `canonical`
- `robots_indexable`
- `h1_count`
- `word_count`
- `load_time_ms`
- `raw_summary_json`

Add `audit_issue` table:

- `ID`
- `runID`
- `pageID`
- `domain`
- `type`
- `severity`
- `title`
- `description`
- `recommendation`
- `entity`
- `metadata_json`

## API Changes

- `GET /api/audit/runs?domain=...`
- `POST /api/audit/run?domain=...`
- `GET /api/audit/run?id=...`
- `GET /api/audit/issues?domain=...&runID=...`
- Optional: `POST /api/audit/cancel?id=...`

## Frontend Changes

- Add Site Audit page under SEO Intelligence.
- Show latest audit status and issue breakdown.
- Add issue table with filters by severity/type/status.
- Add page detail drawer.
- Add run audit button with clear crawl limits.

## Backend Changes

- Implement bounded crawler:
  - max pages per run
  - same-domain URL restriction
  - robots respect where practical
  - timeout and retry limits
  - canonical normalization
- Implement checks as deterministic functions.
- Store issue records and page summaries.
- Generate Action Center items from audit issues after run completion.

## Risks

- Crawling can be slow and resource-intensive on VPS.
- Infinite URL spaces can overload the app without strict limits.
- Robots/sitemap parsing has edge cases.
- Background execution in Next API routes can be fragile for long jobs.

## Dependencies

- Phase 1 for GSC page seed URLs.
- Phase 4 if audit issues should immediately create actions.
- Possible new dependency for sitemap/robots parsing, subject to approval.

## Acceptance Criteria

- Audit runs are persisted.
- Crawler has hard limits and same-domain enforcement.
- Issues are real findings from fetched HTML, not placeholders.
- Audit can be rerun.
- Latest audit feeds Health Score and Action Center.
- Tests cover checks and URL queue behavior.

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run test:ci
graphify update .
```

Manual verification:

- Run audit for a small domain.
- Confirm crawl stops at configured limit.
- Confirm issue counts match issue table.
- Confirm broken links/title/meta/canonical findings are real.
- Confirm no off-domain crawling.

## Rollback Plan

- Hide Site Audit nav and run controls.
- Stop audit job generation.
- Keep audit tables unused.
- Revert audit API/service/UI changes from phase branch.
