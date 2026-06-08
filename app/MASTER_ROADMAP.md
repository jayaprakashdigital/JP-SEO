# Master Roadmap For Claude Code

## Mission

Transform SerpBear into a Rank Tracking + Google Search Console + SEO Intelligence platform while preserving existing functionality and avoiding placeholder implementation.

## Operating Rules

Claude Code must:

1. Read `SERPBEAR_MASTER_ARCHITECT_PROMPT.md`.
2. Read this `MASTER_ROADMAP.md`.
3. Read the phase document for the active phase.
4. Use graphify before broad file inspection.
5. Audit current implementation before planning.
6. Create a focused implementation plan before editing.
7. Implement only the active phase scope.
8. Run verification commands.
9. Run `graphify update .` after code changes.
10. Report files changed, verification results, and remaining risks.

Claude Code must not:

- remove working features without approval
- add placeholder/fake UI
- add hardcoded secrets or data
- mark incomplete work complete
- skip tests without documenting why

## Repository Baseline

SerpBear currently has:

- Next.js pages router
- Sequelize + SQLite
- `Domain` and `Keyword` models only
- existing rank tracking keyword workflow
- legacy Search Console cache workflow
- new partial GSC panel workflow
- Google Ads keyword ideas workflow
- partial dashboard
- limited test suite

Critical existing issues to address early:

- GSC default-property fallback for unknown domains.
- Hardcoded GSC OAuth/default values.
- Domain GSC nav links to missing pages.
- `GscLineChart` prop mismatch.
- `gsc_property` not persisted.
- Migration errors swallowed.
- Missing dependency install in current workspace.

## Recommended Implementation Order

### 1. Phase 1: GSC UI Rebuild

Business impact: Very High  
Complexity: High  
Risk: High

Reason:

GSC is the second major product pillar and current implementation contains safety/data-contract issues. This phase must be completed first because later health scoring, actions, and recommendations depend on reliable GSC data.

Read:

- `PHASE_1_GSC_UI_REBUILD.md`
- `CLAUDE_CODE_GSC_REVIEW.md`

Primary outcomes:

- safe GSC site resolution
- no hardcoded secrets
- complete visible GSC routes
- GSC-like performance workflow
- structured errors
- comparison-period support

### 2. Phase 2: Rank Tracking Rebuild

Business impact: Very High  
Complexity: High  
Risk: Medium-High

Reason:

Rank Tracking is the primary product. Existing keyword tracking is real and should be upgraded, not replaced.

Read:

- `PHASE_2_RANK_TRACKING_REBUILD.md`

Primary outcomes:

- rank overview
- winners/losers
- keyword groups
- competitors
- SERP features
- preserved existing keyword workflow

### 3. Phase 5: Site Audit

Business impact: Very High  
Complexity: Very High  
Risk: High

Reason:

Site Audit provides the technical/content data needed for real SEO Intelligence. It should come before full health scoring and action automation.

Read:

- `PHASE_5_SITE_AUDIT.md`

Primary outcomes:

- bounded crawler
- persisted audit runs/pages/issues
- deterministic checks
- issue feed for Health Score and Action Center

### 4. Phase 3: SEO Health Score

Business impact: High  
Complexity: Medium  
Risk: Medium

Reason:

The Health Score should be based on real GSC, rank, and audit data. Implement after those foundations exist.

Read:

- `PHASE_3_SEO_HEALTH_SCORE.md`

Primary outcomes:

- weighted scoring engine
- score snapshots
- dashboard health score
- category breakdown

### 5. Phase 4: Action Center

Business impact: High  
Complexity: Medium-High  
Risk: Medium

Reason:

Action Center turns signals into workflow. It should consume rank, GSC, audit, and health-score outputs.

Read:

- `PHASE_4_ACTION_CENTER.md`

Primary outcomes:

- persisted actions
- deterministic rules
- deduping
- status workflow
- dashboard/action center integration

### 6. Phase 6: AI Recommendations

Business impact: Medium-High  
Complexity: Medium-High  
Risk: High

Reason:

AI should be layered on top of reliable source data and should never generate unsupported recommendations.

Read:

- `PHASE_6_AI_RECOMMENDATIONS.md`

Primary outcomes:

- provider configuration
- evidence-backed recommendations
- schema validation
- accept/dismiss workflow
- Action Center conversion

## Ranking Matrix

| Phase | Business Impact | Complexity | Risk | Recommended Order |
| --- | --- | --- | --- | --- |
| Phase 1 GSC UI Rebuild | Very High | High | High | 1 |
| Phase 2 Rank Tracking Rebuild | Very High | High | Medium-High | 2 |
| Phase 5 Site Audit | Very High | Very High | High | 3 |
| Phase 3 SEO Health Score | High | Medium | Medium | 4 |
| Phase 4 Action Center | High | Medium-High | Medium | 5 |
| Phase 6 AI Recommendations | Medium-High | Medium-High | High | 6 |

## Phase Gate Checklist

No phase may be approved unless:

- Existing code was inspected.
- Graphify was used.
- Impacted files were identified.
- Database changes have migrations.
- API contracts are documented.
- UI has loading, error, and empty states.
- Tests were added or updated.
- `npm run lint` passes.
- `npx tsc --noEmit` passes.
- `npm run build` passes.
- `npm run test:ci` passes or failures are documented as pre-existing.
- `graphify update .` was run after code changes.

## Release Strategy

Use feature branches per phase.

Recommended branch names:

- `phase-1-gsc-ui-rebuild`
- `phase-2-rank-tracking-rebuild`
- `phase-5-site-audit`
- `phase-3-seo-health-score`
- `phase-4-action-center`
- `phase-6-ai-recommendations`

Each phase should be mergeable independently.

## Backward Compatibility Requirements

- Keep existing rank tracking keyword route working until replacement is proven.
- Keep legacy Search Console enrichment working until consolidated replacement is proven.
- Do not drop existing columns.
- Add nullable columns first, then enforce constraints later if needed.
- Hide incomplete navigation rather than linking to unfinished pages.

## First Claude Code Assignment

Start with Phase 1.

Prompt:

```bash
claude -p "Read SERPBEAR_MASTER_ARCHITECT_PROMPT.md, MASTER_ROADMAP.md, PHASE_1_GSC_UI_REBUILD.md, and CLAUDE_CODE_GSC_REVIEW.md. Use graphify before broad source inspection. Create a focused implementation plan for Phase 1 only, then implement it. Do not touch Phase 2-6 work. Preserve existing rank tracking and legacy Search Console enrichment. Run lint, typecheck, build, tests, and graphify update. Report files changed, verification results, and remaining risks."
```

## Architect Review Process

After Claude completes a phase:

1. Inspect `git diff`.
2. Run graphify query for changed modules.
3. Run verification commands independently.
4. Review UI manually.
5. Check no placeholders/hardcoded data were introduced.
6. Confirm acceptance criteria from the phase document.
7. Approve or reject.

## Production Approval Rule

No code reaches production until the Architect Review Process passes and all phase acceptance criteria are met.
