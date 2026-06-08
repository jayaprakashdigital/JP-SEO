# Claude Code Task: Review And Fix SerpBear GSC Integration

## Role

Act as a senior full-stack engineer and security-minded reviewer. This repo already has user changes in progress. Do not revert unrelated work. Keep changes focused on the Google Search Console (GSC) integration, domain-scoped GSC pages, and related API/data-model contracts.

Also read `SERPBEAR_MASTER_ARCHITECT_PROMPT.md` before planning. That file defines the product direction, non-negotiable review rules, navigation model, and GSC parity expectations.

## First Step: Use Graphify

Before opening broad source files, run:

```bash
graphify query "SerpBear GSC integration domain-scoped Search Console pages API routing security regressions"
```

Use targeted follow-up queries if needed:

```bash
graphify query "GSC API resolveSiteUrl scQuery domain property fallback"
graphify query "domain GSC pages navigation components services"
graphify path "DomainGscSubNav.tsx" "pages/api/gsc/performance.ts"
```

If graphify output is insufficient, inspect only the relevant files listed below.

## Relevant Files

- `utils/gscPanel.ts`
- `utils/gscProperty.ts`
- `services/gscPanel.ts`
- `pages/api/gsc/*.ts`
- `components/gsc/*.tsx`
- `pages/gsc/*.tsx`
- `pages/domain/[slug]/gsc/*.tsx`
- `pages/api/domains.ts`
- `database/models/domain.ts`
- `database/migrations/1749168000000-add-domain-gsc-property-field.js`
- `types.d.ts`

## Current Known Problems

1. `utils/gscProperty.ts` silently falls back to `DEFAULT_SITE_URL` when a domain-scoped request has a missing, unknown, or DB-error domain.
2. `utils/gscPanel.ts` contains hardcoded Google OAuth client data, default GSC site URL, and GCP project values.
3. `components/gsc/DomainGscSubNav.tsx` links to domain-scoped GSC routes that do not exist.
4. `pages/domain/[slug]/gsc/performance.tsx` passes `prevClicks` and `prevImpressions` to `GscLineChart`, but `GscLineChartProps` does not define or render those props.
5. `database/migrations/1749168000000-add-domain-gsc-property-field.js` catches migration errors and does not rethrow them.
6. `gsc_property` exists in the model/type/migration but is not persisted in `pages/api/domains.ts`.
7. GSC API endpoints accept arbitrary `period` values and convert Google API failures into empty data, which hides config/auth/quota/property errors.

## Required Fix Order

### 1. Make Domain Resolution Safe

Update the domain resolution flow so global GSC pages can use a configured default property, but domain-scoped API requests cannot fall back silently.

Expected behavior:

- `/api/gsc/*` with no `domain` may use the configured default site for global `/gsc/*` pages.
- `/api/gsc/*?domain=known-domain.com` must resolve that domain's GSC property.
- `/api/gsc/*?domain=unknown-domain.com` must return `404` or a structured error, not default property data.
- Database lookup failures should return a clear server error, not default property data.

Implementation guidance:

- Prefer adding a helper like `resolveSiteUrl(domainParam?: string, options?: { requireDomain?: boolean })`.
- For domain-scoped calls, pass `requireDomain: true` from API handlers or introduce a wrapper that validates and responds consistently.
- Keep API responses predictable, for example `{ error: "Domain not found" }`.

### 2. Remove Hardcoded Secrets And Defaults

In `utils/gscPanel.ts`, move these values to environment variables:

- Google OAuth client ID
- Google OAuth client secret
- token file path
- default GSC site URL
- GCP project
- CrUX API key

Required behavior:

- Do not keep real client secret values in source.
- If required OAuth config is missing when a GSC API call is made, return a clear error.
- Do not send `Authorization: Bearer ` with an empty token.

Suggested env names:

```text
GSC_OAUTH_CLIENT_ID
GSC_OAUTH_CLIENT_SECRET
GSC_TOKEN_FILE
GSC_SITE_URL
GSC_GCP_PROJECT
CRUX_API_KEY
```

Update `.env.example` if appropriate.

### 3. Fix Missing Domain-Scoped GSC Routes

`DomainGscSubNav` currently advertises these domain-scoped pages:

- Overview
- Performance
- Discover
- Indexing
- Sitemaps
- Links
- Search Appearance
- URL Inspection
- Core Web Vitals

But `pages/domain/[slug]/gsc/` currently only has:

- `index.tsx`
- `performance.tsx`

Pick one consistent solution:

- Preferred: add domain-scoped page wrappers for every tab, reusing the global GSC page components/patterns while resolving the active domain from `slug`.
- Acceptable short-term: remove or disable tabs without pages so users do not hit 404s.

Do not leave broken navigation.

### 4. Fix Chart Prop Contract

`pages/domain/[slug]/gsc/performance.tsx` passes:

```tsx
prevClicks={data.prevSeries?.clicks}
prevImpressions={data.prevSeries?.impressions}
```

Update `components/gsc/GscLineChart.tsx` to support optional previous-period series, or remove the props.

Preferred implementation:

- Add optional props to `GscLineChartProps`.
- Render previous-period clicks and impressions as dashed, muted lines.
- Keep current chart behavior unchanged when previous series are omitted.

### 5. Make Migration Failures Visible

Update `database/migrations/1749168000000-add-domain-gsc-property-field.js`.

Required behavior:

- If `describeTable`, `addColumn`, or `removeColumn` fails, rethrow the error after logging or remove the catch block.
- The migration runner must not mark a failed migration as successful.

### 6. Decide And Implement `gsc_property`

`gsc_property` is present in:

- `database/models/domain.ts`
- `database/migrations/1749168000000-add-domain-gsc-property-field.js`
- `types.d.ts`

But it is not persisted by `pages/api/domains.ts`.

Preferred implementation:

- Add `gsc_property?: string` to `DomainSettings`.
- Read it from `req.body` in `updateDomain`.
- Save a trimmed value or empty string.
- If adding UI, expose it in domain settings as "GSC Property Override" with examples:
  - `sc-domain:example.com`
  - `https://www.example.com/`

If UI is out of scope, at least make the API persist it safely.

### 7. Validate Query Inputs

Clamp or validate GSC query params.

Required:

- `period` should be one of known supported values or clamped to a safe range.
- `type` should remain restricted to valid Search Console types.
- `url-inspection` should reject invalid or unrelated URLs when a domain property is selected, if practical.

Suggested supported periods:

```text
7, 28, 30, 90, 180, 365, 480
```

### 8. Improve GSC Error Handling

`scQuery` currently returns `[]` on any non-OK Google response. That hides auth, quota, permission, and property errors.

Improve this so API responses can distinguish:

- no data
- missing config
- invalid/expired token
- no permission to GSC property
- Google API quota/rate errors

Do not leak tokens or secrets in responses.

## Tests And Verification

Install dependencies if missing:

```bash
npm install
```

Run:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

If existing tests are available and not too slow:

```bash
npm run test:ci
```

Manually verify these flows:

1. Global GSC overview page loads using configured `GSC_SITE_URL`.
2. Domain GSC overview loads data for the selected domain.
3. Unknown domain param does not fall back to default GSC property.
4. Every visible `DomainGscSubNav` tab either loads a page or is not visible.
5. Performance chart renders with current series and optional previous-period dashed lines.
6. Updating domain settings does not drop existing fields and can persist `gsc_property`.
7. A migration failure exits non-zero.

After code changes, update graphify:

```bash
graphify update .
```

## Acceptance Criteria

- No hardcoded Google OAuth client secret remains in source.
- Unknown domain-scoped GSC API calls cannot show another property's data.
- Domain GSC navigation has no broken visible links.
- TypeScript prop contracts are valid.
- Migration errors are not swallowed.
- `gsc_property` is either fully supported or intentionally removed.
- Lint, typecheck, and build pass, or any remaining failures are documented with exact causes.

## Final Response Required From Claude

When done, summarize:

- Files changed.
- Security issues fixed.
- Behavior changes.
- Verification commands run and results.
- Any remaining risks or follow-up tasks.
