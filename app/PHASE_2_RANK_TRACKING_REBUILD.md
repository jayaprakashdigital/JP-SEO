# Phase 2: Rank Tracking Rebuild

## Objective

Upgrade rank tracking into the primary product workflow with overview metrics, advanced keyword management, winners/losers, keyword groups, competitor tracking, and SERP feature visibility.

## Current State

- Keywords are stored in `database/models/keyword.ts`.
- Domain keyword page exists at `pages/domain/[slug]/index.tsx`.
- `KeywordsTable` supports keyword list, device tabs, countries, tags, search, sorting, column visibility, bulk refresh/delete/tag, and virtualized rendering.
- Keyword history is stored as JSON in `keyword.history`.
- SERP results are stored as JSON in `keyword.lastResult`.
- Tags are JSON strings on each keyword.
- No normalized keyword groups.
- No competitor model.
- No SERP feature model.
- No rank overview page with visibility score/top 3/top 10/top 100.

## Desired State

- Rank Tracking navigation includes:
  - Overview
  - Keywords
  - Winners & Losers
  - Keyword Groups
  - Competitors
  - SERP Features
- Rank overview surfaces:
  - Visibility Score
  - Top 3 Keywords
  - Top 10 Keywords
  - Top 100 Keywords
  - Average Position
  - SERP Features
- Keywords page remains fast and supports existing workflows.
- Keyword groups and competitors are first-class persistent entities.
- Ranking history supports reliable trend calculations.

## Existing Components Reusable

- `components/keywords/KeywordsTable.tsx`
- `components/keywords/Keyword.tsx`
- `components/keywords/KeywordFilter.tsx`
- `components/keywords/KeywordDetails.tsx`
- `components/keywords/KeywordPosition.tsx`
- `components/keywords/KeywordTagManager.tsx`
- `components/keywords/AddKeywords.tsx`
- `utils/client/sortFilter.ts`
- `utils/client/generateChartData.ts`
- `utils/refresh.ts`
- `utils/scraper.ts`
- `pages/api/keywords.ts`
- `pages/api/refresh.ts`
- `services/keywords.tsx`

## Files To Modify

- `components/common/Sidebar.tsx`
- `components/domains/DomainHeader.tsx`
- `pages/domain/[slug]/index.tsx`
- `pages/api/keywords.ts`
- `pages/api/refresh.ts`
- `services/keywords.tsx`
- `utils/refresh.ts`
- `utils/scraper.ts`
- `utils/client/sortFilter.ts`
- `database/models/keyword.ts`
- `types.d.ts`

## Files To Create

- `pages/domain/[slug]/rank/overview.tsx`
- `pages/domain/[slug]/rank/winners-losers.tsx`
- `pages/domain/[slug]/rank/groups.tsx`
- `pages/domain/[slug]/rank/competitors.tsx`
- `pages/domain/[slug]/rank/serp-features.tsx`
- `components/rank/RankLayout.tsx`
- `components/rank/RankSubNav.tsx`
- `components/rank/RankMetricCards.tsx`
- `components/rank/VisibilityChart.tsx`
- `components/rank/WinnersLosersTable.tsx`
- `components/rank/KeywordGroupsTable.tsx`
- `components/rank/CompetitorsTable.tsx`
- `components/rank/SerpFeaturesTable.tsx`
- `services/rank.ts`
- `pages/api/rank/overview.ts`
- `pages/api/rank/winners-losers.ts`
- `pages/api/rank/groups.ts`
- `pages/api/rank/competitors.ts`
- `pages/api/rank/serp-features.ts`
- `database/models/keywordGroup.ts`
- `database/models/competitor.ts`
- `database/models/serpFeature.ts`
- `database/migrations/*-create-rank-tracking-tables.js`
- `utils/rank/metrics.ts`
- `utils/rank/history.ts`
- `utils/rank/serpFeatures.ts`

## Database Changes

Add tables:

- `keyword_group`
  - `ID`
  - `domain`
  - `name`
  - `color`
  - `createdAt`
  - `updatedAt`
- `keyword_group_keyword`
  - `ID`
  - `keywordID`
  - `groupID`
- `competitor`
  - `ID`
  - `domain`
  - `competitor_domain`
  - `label`
  - `createdAt`
  - `updatedAt`
- `serp_feature`
  - `ID`
  - `keywordID`
  - `date`
  - `feature`
  - `owned`
  - `raw`

Optional later migration:

- Normalize keyword history into `keyword_rank_history` for better queries.

## API Changes

- Add rank overview endpoint calculating visibility and distribution.
- Add winners/losers endpoint based on previous vs current position.
- Add groups CRUD endpoints.
- Add competitors CRUD endpoints.
- Add SERP features endpoint.
- Preserve existing `/api/keywords` and `/api/refresh` contracts.

## Frontend Changes

- Add Rank Tracking subnav.
- Keep existing keyword page as the Keywords tab.
- Add overview cards and trend charts.
- Add winners/losers table with position delta.
- Add groups management UI.
- Add competitors table and competitor domain management UI.
- Add SERP feature report.

## Backend Changes

- Extract rank metrics into `utils/rank/metrics.ts`.
- Extract history comparison into `utils/rank/history.ts`.
- Extend scraping pipeline to detect supported SERP features if scraper result contains enough data.
- Ensure refresh workflow updates new tables without blocking existing keyword updates.

## Risks

- Existing `history` JSON limits efficient aggregate queries.
- SERP feature detection depends heavily on scraper data quality.
- Competitor tracking can become expensive if implemented as full SERP ownership analysis too early.
- Tests for existing keyword UI may need updates due to layout changes.

## Dependencies

- Phase 1 should be complete enough that navigation and layout patterns are stable.
- Existing scraper settings must remain backward compatible.
- Database migration strategy must be reliable.

## Acceptance Criteria

- Existing keyword add/refresh/delete/tag flows still work.
- Rank overview shows real computed metrics, not placeholders.
- Winners/losers uses real position history.
- Keyword groups are persisted and reusable.
- Competitors are persisted and visible.
- SERP feature page does not fake unavailable feature data.
- Tests cover metrics utilities and main rank pages.

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run test:ci
graphify update .
```

Manual verification:

- Add keywords.
- Refresh one keyword.
- Refresh all keywords for a domain.
- Filter by device, country, tag, and group.
- Create/edit/delete group.
- Add/edit/delete competitor.
- Verify overview counts change after position changes.

## Rollback Plan

- Keep original `/domain/[slug]` keyword route active.
- If rank subpages fail, hide new subnav items and retain existing keyword table.
- New tables can remain unused if rollback is needed.
- Revert Phase 2 UI/API/service changes from the phase branch.
