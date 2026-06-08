# Phase 3: SEO Health Score

## Objective

Create a weighted SEO Health Score engine that summarizes technical, content, performance, indexing, and authority health into an overall 0-100 score per domain.

## Current State

- No health score model exists.
- Dashboard has basic domain/keyword/GSC cards only.
- GSC and rank data can provide partial inputs.
- Site Audit data does not exist yet and should be added in Phase 5 before final scoring is complete.
- Existing `utils/domains.ts` computes simple domain stats.

## Desired State

- Each domain has a current SEO Health Score from 0-100.
- Score categories:
  - Technical SEO
  - Content SEO
  - Performance SEO
  - Indexing SEO
  - Authority
- Score explains contributing issues and improvements.
- Dashboard uses score as the top executive signal.
- Score snapshots are persisted to show trend over time.

## Existing Components Reusable

- `pages/index.tsx`
- `components/common/Chart.tsx`
- `components/common/ChartSlim.tsx`
- `components/gsc/GscMetricCards.tsx`
- `components/gsc/GscSection.tsx`
- `utils/domains.ts`
- `utils/insight.ts`
- `utils/gscPanel.ts`
- `utils/searchConsole.ts`

## Files To Modify

- `pages/index.tsx`
- `components/common/Sidebar.tsx`
- `types.d.ts`
- `database/database.ts`

## Files To Create

- `database/models/seoHealthScore.ts`
- `database/migrations/*-create-seo-health-score.js`
- `utils/seo/healthScore.ts`
- `utils/seo/scoreWeights.ts`
- `pages/api/seo/health-score.ts`
- `services/seoHealth.ts`
- `components/seo/HealthScoreCard.tsx`
- `components/seo/HealthScoreBreakdown.tsx`
- `components/seo/HealthScoreTrend.tsx`
- `pages/domain/[slug]/seo/health-score.tsx`

## Database Changes

Add `seo_health_score` table:

- `ID`
- `domain`
- `score`
- `technical_score`
- `content_score`
- `performance_score`
- `indexing_score`
- `authority_score`
- `inputs_json`
- `generated_at`

The `inputs_json` field should include source counts and issue IDs, not arbitrary UI state.

## API Changes

- `GET /api/seo/health-score?domain=...`
  - returns latest score and trend
- `POST /api/seo/health-score?domain=...`
  - recalculates score from current data
- Later internal use:
  - called after site audit or GSC refresh

## Frontend Changes

- Add health score to dashboard.
- Add domain-level health score page.
- Show category breakdown and trend.
- Show top drivers but link to Action Center for task workflow.

## Backend Changes

- Implement deterministic scoring engine.
- Avoid AI-generated scoring in this phase.
- Score from available source data:
  - rank distribution
  - GSC performance/indexing signals
  - Core Web Vitals
  - site audit issue counts after Phase 5
  - backlink/authority placeholder must be excluded or shown as unavailable, not faked

## Risks

- Score can become misleading if based on incomplete data.
- Authority score cannot be reliable without backlink provider data.
- If Phase 5 is not complete, Technical and Content scores must be clearly partial.

## Dependencies

- Phase 1 GSC stability.
- Phase 2 rank metrics.
- Phase 5 site audit for full technical/content scoring.

## Acceptance Criteria

- Score is deterministic and documented.
- No placeholder category scores.
- Missing data lowers confidence or marks category unavailable.
- Score snapshots persist.
- Dashboard displays latest score and trend.
- Unit tests cover scoring weights and edge cases.

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run test:ci
graphify update .
```

Manual verification:

- Domain with no data shows clear unavailable/low-confidence state.
- Domain with issues shows lower score.
- Recalculation creates a new snapshot.
- Dashboard reflects latest score.

## Rollback Plan

- Hide health score widgets and route.
- Leave score table unused.
- Revert API/service/component changes from phase branch.
