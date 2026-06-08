# Phase 1 Fixes

Phase 1 is rejected. Do not start Phase 2 until these fixes are complete and verified.

## Blockers

1. Fix CI regression in `components/common/Sidebar.tsx`.
   - `router.asPath.startsWith(...)` crashes when tests or mocks do not provide `asPath`.
   - Normalize the active path before use, for example by falling back to `router.pathname` or an empty string.
   - Add/update tests so the sidebar renders with minimal router mocks.

2. Replace silent GSC API failures with structured errors.
   - `utils/gscPanel.ts` still returns empty arrays/null values from `scQuery`, `wmGet`, and `cruxRequest` when auth, quota, property, or API errors occur.
   - Every `/api/gsc/*` route must distinguish no data from failed data.
   - Return non-secret structured errors with stable codes such as `AUTH_FAILED`, `QUOTA_EXCEEDED`, `PROPERTY_NOT_FOUND`, `INVALID_PARAM`, and `API_ERROR`.

3. Add real URL inspection validation.
   - `/api/gsc/url-inspection.ts` accepts any URL and passes it to Google.
   - Reject invalid URLs with `400`.
   - Reject URLs outside the resolved URL-prefix or domain property.
   - Return structured errors instead of `200` with an embedded error string for validation failures.

4. Fix parameter validation.
   - `utils/gsc/queryParams.ts` slices date strings and silently coerces invalid values.
   - Validate date format, date ordering, maximum range, comparison range, period bounds, search type, country, and device.
   - Invalid inputs should return `400 INVALID_PARAM`, not silently fall back to web/default values.

5. Complete Performance parity.
   - Global Performance UI exposes only query/page filters; country and device filters exist only as unused state in the domain page.
   - CTR and position metric toggles do not render chart series.
   - Comparison mode has no explicit previous/custom range controls.
   - Add country/device filters, complete metric chart support, and align comparison controls with the API contract.

6. Replace fake/derived reports with clear partial states.
   - Indexing is traffic-derived pages, not Search Console indexing coverage.
   - Links is derived from search performance queries/pages, not the Search Console Links report.
   - Search Appearance has a simple aggregate table only, with no enhancement detail pages.
   - These pages must either implement the real report data where available or clearly label limitations and avoid implying full GSC parity.

7. Add missing UI error handling on global pages.
   - Several global `/gsc/*` pages show loading or tables but do not render `GscErrorState`.
   - Apply consistent loading, empty, and structured error states across global and domain-scoped pages.

8. Clean up domain GSC duplicated page logic.
   - Domain pages repeat large chunks of global page code and domain resolution logic.
   - Extract shared report components so global/domain shells differ only by layout and domain parameter.

9. Fix verification gate.
   - `npm run lint` must pass.
   - `npx tsc --noEmit` must pass or known pre-existing failures must be fixed/documented in the phase report.
   - `npm run build` must pass.
   - `npm run test:ci` must pass.

## Required UI Fixes By Page

| Page | Required fixes |
| --- | --- |
| Overview | Add property selector context, visible API error state, date control, and clearer coverage of Experience/Indexing/Sitemaps summaries. |
| Performance | Add country/device filters, full metric chart toggles, explicit comparison date ranges, export affordance, and stronger GSC-like table controls. |
| Pages/Indexing | Stop presenting traffic pages as indexed pages; add real indexing coverage or label as traffic-derived partial data. |
| URL Inspection | Validate URL/property membership, expose structured validation/API errors, and add GSC-like live/indexed status framing. |
| Sitemaps | Add submit sitemap workflow or clearly mark read-only status; add structured errors and richer status rendering. |
| Core Web Vitals | Better match GSC mobile/desktop URL-group UX; separate CrUX absence from API failure. |
| Discover | Add GSC-style filters/tabs and structured errors; keep unavailable/no-data states clear. |
| Search Appearance | Add filters/detail drilldowns or mark as aggregate only; add structured errors. |
| Breadcrumbs | Add route/page or remove from expected parity scope; no dedicated breadcrumbs page exists. |
| Navigation | Fix sidebar crash; decide whether Links belongs in Phase 1 nav since it was not requested in the review list and is not true GSC Links parity. |

## Verification To Run After Fixes

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run test:ci
graphify update .
```
