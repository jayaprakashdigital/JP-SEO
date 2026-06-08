# Phase 1: GSC UI Rebuild

## Objective

Stabilize and rebuild the Google Search Console module so it becomes a safe, near 1:1 daily-use GSC experience while preserving existing rank tracking and legacy Search Console enrichment.

## Current State

- Global GSC pages exist under `pages/gsc/*.tsx`.
- Domain-scoped GSC pages exist only for overview and performance under `pages/domain/[slug]/gsc/`.
- API routes exist under `pages/api/gsc/*.ts`.
- `utils/gscPanel.ts` performs direct OAuth-token based GSC calls.
- `utils/searchConsole.ts` performs legacy service-account based fetches and writes local `data/SC_*.json`.
- `utils/gscProperty.ts` can silently fall back to a default property for unknown domains.
- GSC UI is styled as SerpBear cards, not close enough to original GSC filter/table workflow.
- Current indexing page is performance-page-derived, not true indexing coverage.

## Desired State

- GSC pages follow Google Search Console interaction patterns:
  - property context
  - date selector
  - compare periods
  - search type selector
  - filter chips
  - metric toggles
  - tabs
  - sortable/exportable tables
- Global GSC pages and domain-scoped GSC pages use the same core components.
- Unknown domain-scoped requests never fall back to another property.
- GSC API errors are visible and actionable.
- Hardcoded OAuth secrets/default domains are removed.
- Existing legacy keyword Search Console enrichment continues to work.

## Existing Components Reusable

- `components/gsc/GscPageLayout.tsx`
- `components/gsc/DomainGscLayout.tsx`
- `components/gsc/DomainGscSubNav.tsx`
- `components/gsc/GscMetricCards.tsx`
- `components/gsc/GscLineChart.tsx`
- `components/gsc/GscSection.tsx`
- `components/gsc/GscTable.tsx`
- `components/common/SelectField.tsx`
- `components/common/InputField.tsx`
- `components/common/ToggleField.tsx`
- `services/gscPanel.ts`
- `utils/gscPanel.ts`
- `utils/gscProperty.ts`
- `utils/searchConsole.ts`

## Files To Modify

- `utils/gscPanel.ts`
- `utils/gscProperty.ts`
- `services/gscPanel.ts`
- `pages/api/gsc/overview.ts`
- `pages/api/gsc/performance.ts`
- `pages/api/gsc/indexing.ts`
- `pages/api/gsc/sitemaps.ts`
- `pages/api/gsc/url-inspection.ts`
- `pages/api/gsc/core-web-vitals.ts`
- `pages/api/gsc/discover.ts`
- `pages/api/gsc/search-appearance.ts`
- `pages/api/gsc/links.ts`
- `pages/gsc/index.tsx`
- `pages/gsc/performance.tsx`
- `pages/gsc/indexing.tsx`
- `pages/gsc/sitemaps.tsx`
- `pages/gsc/url-inspection.tsx`
- `pages/gsc/core-web-vitals.tsx`
- `pages/gsc/discover.tsx`
- `pages/gsc/search-appearance.tsx`
- `components/gsc/*.tsx`
- `components/common/Sidebar.tsx`
- `components/common/TopBar.tsx`
- `database/models/domain.ts`
- `database/migrations/1749168000000-add-domain-gsc-property-field.js`
- `types.d.ts`
- `.env.example`

## Files To Create

- `components/gsc/GscDateSelector.tsx`
- `components/gsc/GscFilterBar.tsx`
- `components/gsc/GscMetricToggleBar.tsx`
- `components/gsc/GscTabs.tsx`
- `components/gsc/GscPropertyHeader.tsx`
- `components/gsc/GscErrorState.tsx`
- `components/gsc/GscEmptyState.tsx`
- `utils/gsc/errors.ts`
- `utils/gsc/queryParams.ts`
- `utils/gsc/siteResolver.ts`
- `pages/domain/[slug]/gsc/discover.tsx`
- `pages/domain/[slug]/gsc/indexing.tsx`
- `pages/domain/[slug]/gsc/sitemaps.tsx`
- `pages/domain/[slug]/gsc/url-inspection.tsx`
- `pages/domain/[slug]/gsc/core-web-vitals.tsx`
- `pages/domain/[slug]/gsc/search-appearance.tsx`
- optional: `pages/domain/[slug]/gsc/pages.tsx`
- optional: `pages/domain/[slug]/gsc/breadcrumbs.tsx`

## Database Changes

- Complete `gsc_property` support:
  - add to `DomainSettings`
  - persist in `pages/api/domains.ts`
  - expose safely in domain settings if UI scope permits
- Do not add new GSC tables in this phase unless caching becomes necessary.
- Fix migration error handling so failures rethrow.

## API Changes

- Add safe GSC site resolution:
  - global routes may use configured `GSC_SITE_URL`
  - domain-scoped routes require known domain
  - unknown domains return `404`
- Move OAuth/client/project config to env vars:
  - `GSC_OAUTH_CLIENT_ID`
  - `GSC_OAUTH_CLIENT_SECRET`
  - `GSC_TOKEN_FILE`
  - `GSC_SITE_URL`
  - `GSC_GCP_PROJECT`
  - `CRUX_API_KEY`
- Validate `period`, `type`, `query`, `page`, `country`, `device`, and URL inspection inputs.
- Return structured GSC errors instead of empty arrays for auth/quota/property failures.
- Add reusable performance endpoint support for filters:
  - date range
  - comparison range
  - country
  - device
  - search type
  - query
  - page
  - tab dimension

## Frontend Changes

- Rebuild performance page around GSC parity:
  - metric toggles
  - filter chips
  - date selector
  - comparison mode
  - tabs: Queries, Pages, Countries, Devices, Search Appearance, Dates
- Add domain-scoped page wrappers for every visible nav item or remove nav items until implemented.
- Add consistent loading, empty, and error states.
- Make `GscLineChart` support previous-period series.
- Make `GscTable` support GSC-like sorting, pagination, and active metric columns.

## Backend Changes

- Create a single GSC access layer wrapping direct API calls.
- Keep legacy `/api/searchconsole` working but avoid duplicating new logic there.
- Add safe URL inspection validation.
- Ensure no secrets are logged or returned.

## Risks

- Google Search Console APIs do not expose every GSC UI report equally.
- Indexing coverage and removals/manual actions/security issues may require partial parity or clear unavailable states.
- OAuth token file deployment assumptions may differ from current VPS/container setup.
- Changing GSC error behavior may reveal previously hidden configuration problems.

## Dependencies

- Valid Google OAuth refresh token or service-account strategy decision.
- Confirmed Search Console property access.
- `GSC_SITE_URL` and related env vars configured in deployment.
- Dependencies installed locally for build/test verification.

## Acceptance Criteria

- No hardcoded OAuth client secret remains in source.
- Unknown domain-scoped GSC API calls cannot show default property data.
- Every visible domain GSC nav link resolves to a working page.
- Performance page supports required filters and tabs.
- Comparison-period chart works.
- GSC API failures show useful non-secret errors.
- Existing rank keyword Search Console columns still work.
- Lint, typecheck, build, and relevant tests pass.

## Verification Commands

```bash
npm install
npm run lint
npx tsc --noEmit
npm run build
npm run test:ci
graphify update .
```

Manual verification:

- Visit `/gsc/`
- Visit `/gsc/performance`
- Visit `/domain/:slug/gsc`
- Visit every domain GSC subnav tab.
- Call `/api/gsc/overview?domain=unknown.invalid` and confirm no fallback.
- Confirm URL inspection rejects invalid/unrelated URLs.

## Rollback Plan

- Keep legacy `/domain/insight/[slug]` and `/domain/console/[slug]` routes during rebuild.
- If new GSC routes fail, hide new GSC panel nav and route users back to legacy pages.
- Revert only Phase 1 files and migrations from the phase branch.
- Do not drop `gsc_property`; leave it nullable if already migrated.
