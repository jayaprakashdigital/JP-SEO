# Project Audit

## Scope

Architecture analysis only. No implementation code was written. This audit is based on:

- `SERPBEAR_MASTER_ARCHITECT_PROMPT.md`
- `CLAUDE_CODE_GSC_REVIEW.md`
- graphify queries over the existing knowledge graph
- direct inspection of current pages, APIs, components, models, services, utilities, migrations, and tests

## Product Target

SerpBear should become a platform with three pillars:

1. Rank Tracking as the primary workflow.
2. Google Search Console as a near 1:1 daily-use experience.
3. SEO Intelligence as the differentiator through health scoring, actions, audits, and recommendations.

## Current Architecture

The app is a Next.js pages-router application with:

- UI pages under `pages/`
- API routes under `pages/api/`
- Sequelize models under `database/models/`
- SQLite storage at `data/database.sqlite`
- React Query service hooks under `services/`
- shared business logic under `utils/`
- tests under `__tests__/`

Current persistent database models:

- `database/models/domain.ts`
- `database/models/keyword.ts`

Current major product modules:

- Dashboard: `pages/index.tsx`
- Domain list: `pages/domains/index.tsx`
- Rank keywords: `pages/domain/[slug]/index.tsx`
- Legacy Search Console dashboard: `pages/domain/insight/[slug]/index.tsx`
- Legacy Search Console performance: `pages/domain/console/[slug]/index.tsx`
- Keyword ideas/research: `pages/research/index.tsx`
- New GSC panel: `pages/gsc/*.tsx`, `pages/api/gsc/*.ts`
- Domain-scoped new GSC panel: `pages/domain/[slug]/gsc/index.tsx`, `pages/domain/[slug]/gsc/performance.tsx`

## Key Existing Strengths

- Rank tracking already has real keyword storage, refresh workflow, history, URL tracking, tags, filters, bulk actions, and virtualized table rendering.
- Scraper abstraction exists through `scrapers/index.ts`, `utils/scraper.ts`, and per-domain scraping overrides.
- Search Console data exists in two forms:
  - legacy service-account snapshot cache through `utils/searchConsole.ts`
  - newer OAuth/direct GSC panel through `utils/gscPanel.ts`
- Keyword ideas already integrate with Google Ads through `utils/adwords.ts`, `pages/api/ideas.ts`, and `pages/research/index.tsx`.
- Reusable UI primitives exist: sidebar, topbar, modal, side panel, select field, input field, chart, table, GSC section.
- Tests exist for core pages/components, although coverage is thin and some tests appear stale against current UI class names.

## Key Architecture Gaps

1. GSC data access is fragmented.
   - Legacy `/api/searchconsole` writes local JSON files.
   - New `/api/gsc/*` reads direct OAuth token file.
   - There is no single GSC data access contract.

2. GSC safety issues exist.
   - `utils/gscProperty.ts` can fall back to default property for unknown domains.
   - `utils/gscPanel.ts` includes hardcoded OAuth/client/default values.
   - Google API errors are often converted to empty data.

3. GSC UI is partial.
   - Global GSC pages exist for overview, performance, indexing, sitemaps, URL inspection, core web vitals, discover, links, and search appearance.
   - Domain-scoped GSC pages exist only for overview and performance.
   - Current indexing page is traffic-derived, not true indexing coverage.
   - Performance page lacks GSC-level filters for query/page/country/device/search type/date combinations.

4. Rank tracking is functional but not yet a platform-grade module.
   - No dedicated rank overview with visibility score, top 3/top 10/top 100 counts, winners/losers, competitor tracking, keyword groups, or SERP feature model.
   - Existing tags can be reused but are stored as JSON strings on keywords, not normalized groups.

5. SEO Intelligence has no persistent foundation.
   - No health score model.
   - No action/task model.
   - No crawl/audit model.
   - No recommendation model.

6. Dashboard has static/partial cards.
   - Current `pages/index.tsx` contains a hardcoded `9` for GSC panel pages and basic domain/keyword counts.
   - It does not yet act as an executive SEO command center.

7. Database migration quality is inconsistent.
   - Existing migrations often catch and log errors without rethrowing.
   - This can mark broken migrations as successful.

8. Verification is blocked in the current workspace without dependencies.
   - `node_modules` is absent.
   - `npm run lint` fails because `next` is missing.
   - `npx tsc --noEmit` fails because TypeScript is not installed locally.

## Reusable Components And Utilities

Reusable for Phase 1 GSC:

- `components/gsc/GscPageLayout.tsx`
- `components/gsc/DomainGscLayout.tsx`
- `components/gsc/DomainGscSubNav.tsx`
- `components/gsc/GscMetricCards.tsx`
- `components/gsc/GscLineChart.tsx`
- `components/gsc/GscSection.tsx`
- `components/gsc/GscTable.tsx`
- `services/gscPanel.ts`
- `utils/gscPanel.ts`
- `utils/gscProperty.ts`
- `utils/searchConsole.ts` only if consolidated behind a common service

Reusable for Phase 2 Rank Tracking:

- `database/models/keyword.ts`
- `components/keywords/KeywordsTable.tsx`
- `components/keywords/Keyword.tsx`
- `components/keywords/KeywordFilter.tsx`
- `components/keywords/KeywordDetails.tsx`
- `utils/scraper.ts`
- `utils/refresh.ts`
- `utils/client/sortFilter.ts`
- `services/keywords.tsx`
- `pages/api/keywords.ts`
- `pages/api/refresh.ts`

Reusable for Phase 3-6 Intelligence:

- `utils/domains.ts`
- `utils/insight.ts`
- `utils/searchConsole.ts`
- `utils/gscPanel.ts`
- `utils/scraper.ts`
- `utils/adwords.ts`
- `components/common/*`
- `components/gsc/GscTable.tsx`
- `components/gsc/GscSection.tsx`

## Phase Rankings

| Phase | Business Impact | Development Complexity | Risk Level | Notes |
| --- | --- | --- | --- | --- |
| Phase 1 GSC UI Rebuild | Very High | High | High | Fixes security/data-contract issues and establishes GSC parity foundation. |
| Phase 2 Rank Tracking Rebuild | Very High | High | Medium-High | Core product; builds differentiation on existing rank data. |
| Phase 3 SEO Health Score | High | Medium | Medium | Executive metric and foundation for dashboard/action center. |
| Phase 4 Action Center | High | Medium-High | Medium | Converts insights into workflow; depends on scoring/audit data. |
| Phase 5 Site Audit | Very High | Very High | High | Required for true SEO platform; crawl complexity and storage impact. |
| Phase 6 AI Recommendations | Medium-High | Medium-High | High | Strong differentiator but unsafe before reliable source data exists. |

## Recommended Implementation Order

1. Phase 1: GSC UI Rebuild and data-access stabilization.
2. Phase 2: Rank Tracking Rebuild.
3. Phase 5: Site Audit foundation.
4. Phase 3: SEO Health Score.
5. Phase 4: Action Center.
6. Phase 6: AI Recommendations.

Rationale:

- GSC and rank tracking are the two primary user-facing foundations.
- Site Audit must exist before health scoring can be more than a shallow metric.
- Action Center should consume real issues from rank, GSC, and audits.
- AI Recommendations should be last because recommendations must cite reliable platform data and must not be placeholder output.

## Cross-Cutting Technical Standards

- Preserve existing routes until replacement pages are verified.
- Add new tables through migrations, not JSON files, for platform features.
- Centralize GSC data access before adding more GSC pages.
- Add regression tests for every fixed bug.
- Avoid hardcoded secrets, domains, metrics, and fake counts.
- Prefer server-side normalization utilities over repeating transformation logic in pages.
- Keep old Search Console keyword enrichment working while new GSC panel evolves.
- Run `graphify update .` after implementation changes.

## Verification Baseline

Claude Code should run after dependencies are installed:

```bash
npm install
npm run lint
npx tsc --noEmit
npm run build
npm run test:ci
```

If a command fails, Claude must document the exact failure and whether it is pre-existing or introduced.
