# Phase 4: Action Center

## Objective

Create a centralized SEO task system that turns rank, GSC, audit, and health-score signals into prioritized actions.

## Current State

- No action/task model exists.
- Existing UI displays data but does not create a workflow for fixing issues.
- GSC, rank, and future audit modules can generate actionable signals.

## Desired State

- SEO Intelligence includes Action Center.
- Actions have:
  - priority: Critical, High, Medium, Low
  - status: Open, In Progress, Done, Ignored
  - source: GSC, Rank Tracking, Site Audit, Health Score, AI
  - affected URL/keyword/domain
  - impact estimate
  - created/updated timestamps
- Actions are deduplicated and updated when source data changes.

## Existing Components Reusable

- `components/gsc/GscTable.tsx`
- `components/gsc/GscSection.tsx`
- `components/common/SelectField.tsx`
- `components/common/Modal.tsx`
- `components/common/SidePanel.tsx`
- `components/common/Sidebar.tsx`
- `utils/insight.ts`
- `utils/domains.ts`

## Files To Modify

- `components/common/Sidebar.tsx`
- `pages/index.tsx`
- `types.d.ts`
- `database/database.ts`

## Files To Create

- `database/models/actionItem.ts`
- `database/migrations/*-create-action-items.js`
- `utils/seo/actionRules.ts`
- `utils/seo/actionDedup.ts`
- `pages/api/seo/actions.ts`
- `services/actionCenter.ts`
- `components/seo/ActionCenterTable.tsx`
- `components/seo/ActionFilters.tsx`
- `components/seo/ActionDetailPanel.tsx`
- `pages/domain/[slug]/seo/actions.tsx`

## Database Changes

Add `action_item` table:

- `ID`
- `domain`
- `source`
- `source_key`
- `title`
- `description`
- `priority`
- `status`
- `entity_type`
- `entity_value`
- `impact`
- `recommendation`
- `first_seen`
- `last_seen`
- `resolved_at`
- `metadata_json`

Unique index:

- `domain + source + source_key`

## API Changes

- `GET /api/seo/actions?domain=...`
- `POST /api/seo/actions/generate?domain=...`
- `PUT /api/seo/actions?id=...`
- `DELETE` should not hard-delete by default; prefer ignore/archive status.

## Frontend Changes

- Add Action Center page.
- Add dashboard summary:
  - Critical actions
  - Quick wins
  - Recently resolved
- Add filters by priority, source, status, entity type.
- Add detail panel explaining problem, source data, recommendation, and expected impact.

## Backend Changes

- Implement deterministic action-generation rules:
  - 404 pages from audit/indexing
  - low CTR pages from GSC
  - high impressions/low position opportunities
  - keyword ranking drops
  - missing title/meta/canonical/schema from audit
  - Core Web Vitals poor metrics
- Deduplicate actions across repeated runs.
- Mark actions stale/resolved when source issue disappears.

## Risks

- Too many actions can overwhelm users.
- Bad deduping can create duplicate tasks.
- Premature AI-generated actions can reduce trust.

## Dependencies

- Phase 1 GSC data.
- Phase 2 rank metrics.
- Phase 3 health score categories.
- Phase 5 audit issues for technical/content actions.

## Acceptance Criteria

- Actions are persisted and deduplicated.
- No fake tasks are generated.
- Users can update status.
- Actions link back to source reports where possible.
- Dashboard and Action Center counts match.
- Tests cover generation and deduping rules.

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run test:ci
graphify update .
```

Manual verification:

- Generate actions for a domain with known issues.
- Re-run generation and confirm no duplicates.
- Mark action done/ignored and confirm status persists.
- Confirm source links open the relevant report.

## Rollback Plan

- Hide Action Center nav and dashboard cards.
- Keep `action_item` table unused.
- Revert API/service/component changes from phase branch.
