# Phase 6: AI Recommendations

## Objective

Generate trustworthy SEO recommendations using rank, GSC, audit, health score, and action data. Recommendations must include problem, recommendation, expected impact, and priority.

## Current State

- No AI recommendation model exists.
- `react-markdown` dependency exists for rendering markdown content.
- No OpenAI or other AI provider dependency/config is present.
- Keyword ideas exist through Google Ads but are not AI recommendations.

## Desired State

- AI Recommendations module generates contextual recommendations from real platform data.
- Every recommendation includes:
  - Problem
  - Recommendation
  - Expected Impact
  - Priority
  - Source evidence
- Recommendations can become Action Center items.
- Users can accept, dismiss, or regenerate recommendations.

## Existing Components Reusable

- `components/gsc/GscTable.tsx`
- `components/gsc/GscSection.tsx`
- `components/common/SidePanel.tsx`
- `components/common/Modal.tsx`
- `utils/insight.ts`
- `utils/adwords.ts`
- `utils/searchConsole.ts`
- `utils/gscPanel.ts`
- `react-markdown`

## Files To Modify

- `components/common/Sidebar.tsx`
- `pages/index.tsx`
- `types.d.ts`
- `database/database.ts`
- `pages/api/settings.ts`
- `components/settings/IntegrationSettings.tsx`

## Files To Create

- `database/models/aiRecommendation.ts`
- `database/migrations/*-create-ai-recommendations.js`
- `utils/ai/provider.ts`
- `utils/ai/prompts.ts`
- `utils/ai/recommendationContext.ts`
- `utils/ai/recommendationValidator.ts`
- `pages/api/ai/recommendations.ts`
- `pages/api/ai/recommendations/generate.ts`
- `services/aiRecommendations.ts`
- `components/seo/AIRecommendationsList.tsx`
- `components/seo/AIRecommendationDetail.tsx`
- `components/settings/AISettings.tsx`
- `pages/domain/[slug]/seo/ai-recommendations.tsx`

## Database Changes

Add `ai_recommendation` table:

- `ID`
- `domain`
- `title`
- `problem`
- `recommendation`
- `expected_impact`
- `priority`
- `status`
- `source_context_json`
- `model`
- `created_at`
- `updated_at`
- `accepted_at`
- `dismissed_at`

## API Changes

- `GET /api/ai/recommendations?domain=...`
- `POST /api/ai/recommendations/generate?domain=...`
- `PUT /api/ai/recommendations?id=...`
- Settings support for AI provider credentials and model choice.

## Frontend Changes

- Add AI Recommendations page.
- Add dashboard summary of top suggestions.
- Add detail view with evidence and action conversion.
- Add settings for AI provider configuration.

## Backend Changes

- Build recommendation context from:
  - GSC high-impression/low-CTR queries/pages
  - rank drops and opportunities
  - audit issues
  - health score category weaknesses
  - action center open items
- Validate AI output schema before saving.
- Reject output missing required fields.
- Do not generate recommendations without source evidence.
- Rate-limit or debounce generation.

## Risks

- AI can hallucinate if context is weak.
- Provider costs can grow without limits.
- Recommendations can duplicate Action Center tasks.
- Secrets must be encrypted and never exposed.

## Dependencies

- Phase 1 GSC.
- Phase 2 Rank Tracking.
- Phase 3 Health Score.
- Phase 4 Action Center.
- Phase 5 Site Audit.
- AI provider decision and credentials.

## Acceptance Criteria

- No recommendation is saved without source evidence.
- Output schema is validated.
- User can accept/dismiss recommendations.
- Accepted recommendations can create Action Center items.
- Provider errors are handled clearly.
- Tests cover prompt context builder and output validator.

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run test:ci
graphify update .
```

Manual verification:

- Generate recommendations for a domain with source data.
- Confirm each item includes problem, recommendation, expected impact, and priority.
- Confirm source evidence is shown.
- Confirm malformed AI output is rejected.
- Confirm dismissed recommendations stay dismissed.

## Rollback Plan

- Disable AI recommendations via settings.
- Hide AI Recommendations nav and dashboard summary.
- Keep saved recommendations read-only or unused.
- Revert AI API/service/UI changes from phase branch.
