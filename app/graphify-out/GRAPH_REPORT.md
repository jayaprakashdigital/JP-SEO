# Graph Report - jp-seo-src  (2026-06-07)

## Corpus Check
- 203 files · ~80,047 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1282 nodes · 2276 edges · 92 communities (88 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a1328fb4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 58|Community 58]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 61|Community 61]]
- [[_COMMUNITY_Community 62|Community 62]]
- [[_COMMUNITY_Community 63|Community 63]]
- [[_COMMUNITY_Community 64|Community 64]]
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 66|Community 66]]
- [[_COMMUNITY_Community 67|Community 67]]
- [[_COMMUNITY_Community 68|Community 68]]
- [[_COMMUNITY_Community 69|Community 69]]
- [[_COMMUNITY_Community 70|Community 70]]
- [[_COMMUNITY_Community 71|Community 71]]
- [[_COMMUNITY_Community 72|Community 72]]
- [[_COMMUNITY_Community 73|Community 73]]
- [[_COMMUNITY_Community 74|Community 74]]
- [[_COMMUNITY_Community 75|Community 75]]
- [[_COMMUNITY_Community 76|Community 76]]
- [[_COMMUNITY_Community 77|Community 77]]
- [[_COMMUNITY_Community 78|Community 78]]
- [[_COMMUNITY_Community 79|Community 79]]
- [[_COMMUNITY_Community 80|Community 80]]
- [[_COMMUNITY_Community 81|Community 81]]
- [[_COMMUNITY_Community 82|Community 82]]
- [[_COMMUNITY_Community 83|Community 83]]
- [[_COMMUNITY_Community 84|Community 84]]

## God Nodes (most connected - your core abstractions)
1. `useFetchDomains()` - 47 edges
2. `resolveSiteUrl()` - 30 edges
3. `useFetchSettings()` - 28 edges
4. `verifyUser()` - 25 edges
5. `today()` - 24 edges
6. `daysAgo()` - 24 edges
7. `scQuery()` - 24 edges
8. `dimRows()` - 20 edges
9. `isGscError()` - 18 edges
10. `[3.0.0](https://github.com/towfiqi/serpbear/compare/v2.0.7...v3.0.0) (2026-03-01)` - 18 edges

## Surprising Connections (you probably didn't know these)
- `DomainGscOverviewPage()` --calls--> `useFetchDomains()`  [INFERRED]
  pages/domain/[slug]/gsc/index.tsx → services/domains.tsx
- `GscOverviewPage()` --calls--> `useFetchGscOverview()`  [INFERRED]
  pages/gsc/index.tsx → services/gscPanel.ts
- `Footer()` --calls--> `useFetchChangelog()`  [EXTRACTED]
  components/common/Footer.tsx → services/misc.tsx
- `Modal()` --calls--> `useOnKey()`  [EXTRACTED]
  components/common/Modal.tsx → hooks/useOnKey.tsx
- `SidePanel()` --calls--> `useOnKey()`  [EXTRACTED]
  components/common/SidePanel.tsx → hooks/useOnKey.tsx

## Import Cycles
- None detected.

## Communities (92 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.12
Nodes (20): gscMenuItems, TopbarProps, DomainHeaderProps, DomainGscLayout(), Props, GscPageLayout(), GscPageLayoutProps, gscQuickLinks (+12 more)

### Community 1 - "Community 1"
Cohesion: 0.10
Nodes (53): clearFailedQueue(), handler(), SettingsGetResponse, handler(), logout(), logoutResponse, handler(), handler() (+45 more)

### Community 2 - "Community 2"
Cohesion: 0.15
Nodes (19): cronRefreshkeywords(), CRONRefreshRes, handler(), handler(), notify(), NotifyResponse, sendNotificationEmail(), getKeywordSearchResults() (+11 more)

### Community 3 - "Community 3"
Cohesion: 0.21
Nodes (13): getDomainSearchConsoleInsight(), handler(), SCInsightRes, SCInsight(), SCInsightProps, generateEmail(), generateGoogleConsoleStats(), SCStatsObject (+5 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (24): domainItemProps, updateThumbMock, keywordProps, addDomainMock, DomainItemProps, dummyDomain, dummyKeywords, dummySettings (+16 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (23): crazyserp, CrazySerpResult, googleDomains, hasdata, HasDataResult, proxy, scrapingAnt, scrapingRobot (+15 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (34): dependencies, axios, axios-retry, chart.js, cheerio, concurrently, cookies, croner (+26 more)

### Community 7 - "Community 7"
Cohesion: 0.16
Nodes (22): adwordsValidateResp, getAdwordsRefreshToken(), handler(), validateAdwordsIntegration(), favoriteKeywords(), getKeywordIdeas(), handler(), keywordsIdeasGetResp (+14 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (31): devDependencies, autoprefixer, eslint, eslint-config-airbnb-base, eslint-config-next, jest, jest-environment-jsdom, jest-fetch-mock (+23 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (27): AdwordsCredentials, countryCodeData, countryData, DomainIdeasSettings, DomainSearchConsole, DomainSettings, DomainType, IdeaKeyword (+19 more)

### Community 10 - "Community 10"
Cohesion: 0.10
Nodes (11): IconProps, SecretFieldProps, SelectFieldProps, SelectionOption, IdeasFilterProps, KeywordFilterProps, LoginError, useClearFailedQueue() (+3 more)

### Community 11 - "Community 11"
Cohesion: 0.13
Nodes (13): formattedNum(), ChartProps, KeywordIdea(), KeywordIdeaProps, InsightItem(), InsightItemProps, InsightStats(), InsightStatsProps (+5 more)

### Community 12 - "Community 12"
Cohesion: 0.17
Nodes (15): filterKeywords(), keywordsByDevice(), sortKeywords(), DomainHeader(), AddTags(), AddTagsProps, KeywordsTable(), KeywordsTableProps (+7 more)

### Community 13 - "Community 13"
Cohesion: 0.22
Nodes (3): InputFieldProps, IntegrationSettingsProps, SearchConsoleSettingsProps

### Community 14 - "Community 14"
Cohesion: 0.20
Nodes (7): ChartData, generateTheChartData(), ChartProps, KeywordDetails(), KeywordDetailsProps, ResultSegment, useFetchSingleKeyword()

### Community 15 - "Community 15"
Cohesion: 0.11
Nodes (18): extends, rules, arrow-body-style, camelcase, function-paren-newline, implicit-arrow-linebreak, import/extensions, import/no-extraneous-dependencies (+10 more)

### Community 16 - "Community 16"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx (+10 more)

### Community 17 - "Community 17"
Cohesion: 0.11
Nodes (18): 0.1.2 (2022-11-30), [0.1.3](https://github.com/towfiqi/serpbear/compare/v0.1.2...v0.1.3) (2022-12-01), [0.1.4](https://github.com/towfiqi/serpbear/compare/v0.1.3...v0.1.4) (2022-12-01), [0.1.5](https://github.com/towfiqi/serpbear/compare/v0.1.4...v0.1.5) (2022-12-03), [0.1.6](https://github.com/towfiqi/serpbear/compare/v0.1.5...v0.1.6) (2022-12-05), [0.1.7](https://github.com/towfiqi/serpbear/compare/v0.1.6...v0.1.7) (2022-12-08), [0.2.0](https://github.com/towfiqi/serpbear/compare/v0.1.7...v0.2.0) (2022-12-21), Bug Fixes (+10 more)

### Community 18 - "Community 18"
Cohesion: 0.11
Nodes (18): [0.2.1](https://github.com/towfiqi/serpbear/compare/v0.2.0...v0.2.1) (2022-12-24), [0.2.2](https://github.com/towfiqi/serpbear/compare/v0.2.1...v0.2.2) (2022-12-25), [0.2.3](https://github.com/towfiqi/serpbear/compare/v0.2.2...v0.2.3) (2023-01-12), [0.2.4](https://github.com/towfiqi/serpbear/compare/v0.2.3...v0.2.4) (2023-02-15), [0.2.5](https://github.com/towfiqi/serpbear/compare/v0.2.4...v0.2.5) (2023-03-07), [0.2.6](https://github.com/towfiqi/serpbear/compare/v0.2.5...v0.2.6) (2023-03-29), [0.3.0](https://github.com/towfiqi/serpbear/compare/v0.2.6...v0.3.0) (2023-11-03), Bug Fixes (+10 more)

### Community 19 - "Community 19"
Cohesion: 0.11
Nodes (18): [2.0.1](https://github.com/towfiqi/serpbear/compare/v2.0.0...v2.0.1) (2024-03-06), [2.0.2](https://github.com/towfiqi/serpbear/compare/v2.0.1...v2.0.2) (2024-03-13), [2.0.3](https://github.com/towfiqi/serpbear/compare/v2.0.2...v2.0.3) (2024-11-10), [2.0.4](https://github.com/towfiqi/serpbear/compare/v2.0.3...v2.0.4) (2024-11-10), [2.0.5](https://github.com/towfiqi/serpbear/compare/v2.0.4...v2.0.5) (2024-11-12), [2.0.6](https://github.com/towfiqi/serpbear/compare/v2.0.5...v2.0.6) (2024-11-15), [2.0.7](https://github.com/towfiqi/serpbear/compare/v2.0.6...v2.0.7) (2025-02-23), [3.0.0](https://github.com/towfiqi/serpbear/compare/v2.0.7...v3.0.0) (2026-03-01) (+10 more)

### Community 20 - "Community 20"
Cohesion: 0.19
Nodes (13): IdeasfilterKeywords(), IdeasSortKeywords(), useIsMobile(), useWindowResize(), IdeasKeywordsTable(), IdeasKeywordsTableProps, AddKeywords(), AddKeywordsProps (+5 more)

### Community 21 - "Community 21"
Cohesion: 0.13
Nodes (14): GscColumn, GscTableProps, DomainGscOverviewPage(), GscOverviewPage(), countryCols, deviceCols, DomainGscOverviewPage(), pageCols (+6 more)

### Community 22 - "Community 22"
Cohesion: 0.21
Nodes (9): gscError, GscErrorCode, isGscError(), cols, DomainGscSearchAppearancePage(), cols, DomainGscSitemapsPage(), useFetchGscSearchAppearance() (+1 more)

### Community 23 - "Community 23"
Cohesion: 0.15
Nodes (13): [0.3.1](https://github.com/towfiqi/serpbear/compare/v0.3.0...v0.3.1) (2023-11-04), [0.3.2](https://github.com/towfiqi/serpbear/compare/v0.3.1...v0.3.2) (2023-11-09), [0.3.3](https://github.com/towfiqi/serpbear/compare/v0.3.2...v0.3.3) (2023-11-12), [0.3.4](https://github.com/towfiqi/serpbear/compare/v0.3.3...v0.3.4) (2024-01-15), [1.0.0](https://github.com/towfiqi/serpbear/compare/v0.3.4...v1.0.0) (2024-02-09), Bug Fixes, Bug Fixes, Bug Fixes (+5 more)

### Community 24 - "Community 24"
Cohesion: 0.15
Nodes (13): scripts, build, cron, db:migrate, db:revert, dev, lint, release (+5 more)

### Community 25 - "Community 25"
Cohesion: 0.31
Nodes (4): DomainGscUrlInspectionPage(), verdictColor(), PerformanceFilters, useFetchGscUrlInspection()

### Community 26 - "Community 26"
Cohesion: 0.16
Nodes (10): Modal(), ModalProps, SidePanel(), SidePanelProps, closeModalMock, useOnKey(), dummySearchResults, IdeaDetails() (+2 more)

### Community 27 - "Community 27"
Cohesion: 0.24
Nodes (8): { Cron }, Cryptr, generateCronTime(), getAppSettings(), INTERNAL_BASE_URL, { promises }, { readFile }, runAppCronJobs()

### Community 28 - "Community 28"
Cohesion: 0.17
Nodes (10): GscPageHeading(), GscSectionProps, GscSkeleton(), cols, DomainGscIndexingPage(), countryCols, deviceCols, pageCols (+2 more)

### Community 29 - "Community 29"
Cohesion: 0.22
Nodes (9): [1.0.1](https://github.com/towfiqi/serpbear/compare/v1.0.0...v1.0.1) (2024-02-13), [1.0.2](https://github.com/towfiqi/serpbear/compare/v1.0.1...v1.0.2) (2024-02-15), [1.0.3](https://github.com/towfiqi/serpbear/compare/v1.0.2...v1.0.3) (2024-02-22), [2.0.0](https://github.com/towfiqi/serpbear/compare/v1.0.3...v2.0.0) (2024-03-05), Bug Fixes, Bug Fixes, Bug Fixes, Bug Fixes (+1 more)

### Community 30 - "Community 30"
Cohesion: 0.27
Nodes (6): Footer(), FooterProps, useFetchChangelog(), ChangeLog(), ChangeLogProps, Markdown

### Community 31 - "Community 31"
Cohesion: 0.13
Nodes (11): Props, Props, btnClass(), colsFor(), DomainGscPerformancePage(), FilterChipProps, metricCols, PERIODS (+3 more)

### Community 32 - "Community 32"
Cohesion: 0.43
Nodes (5): SCfilterKeywords(), SCkeywordsByDevice(), SCsortKeywords(), SCCountryDataType, SCKeywordsTableProps

### Community 33 - "Community 33"
Cohesion: 0.33
Nodes (4): deviceCols, DomainGscCoreWebVitalsPage(), psiCols, useFetchGscCoreWebVitals()

### Community 34 - "Community 34"
Cohesion: 0.12
Nodes (12): COLORS, GscLineChartProps, CardProps, Change, fmtNum(), GscMetricCards(), GscMetricCardsProps, METRIC_COLORS (+4 more)

### Community 35 - "Community 35"
Cohesion: 0.15
Nodes (19): getKeyword(), handler(), KeywordGetResponse, addKeywords(), deleteKeywords(), getKeywords(), handler(), KeywordsDeleteRes (+11 more)

### Community 36 - "Community 36"
Cohesion: 0.33
Nodes (5): nextConfig, { version }, name, private, version

### Community 37 - "Community 37"
Cohesion: 0.29
Nodes (6): [Documentation](https://docs.serpbear.com/) | [Changelog](https://github.com/towfiqi/serpbear/blob/main/CHANGELOG.md) | [Docker Image](https://hub.docker.com/r/towfiqi/serpbear), Features, Getting Started, How it Works, SerpBear, SerpBear Integrates with popular SERP scraping services

### Community 38 - "Community 38"
Cohesion: 0.29
Nodes (5): Props, cols, DomainGscDiscoverPage(), PERIODS, useFetchGscDiscover()

### Community 39 - "Community 39"
Cohesion: 0.40
Nodes (4): [3.1.0](https://github.com/towfiqi/serpbear/compare/v3.0.0...v3.1.0) (2026-03-27), Bug Fixes, Changelog, Features

### Community 40 - "Community 40"
Cohesion: 0.67
Nodes (3): handler(), loginResponse, loginUser()

### Community 42 - "Community 42"
Cohesion: 0.50
Nodes (3): createJestConfig, customJestConfig, nextJest

### Community 44 - "Community 44"
Cohesion: 0.12
Nodes (16): DomainSelectorProps, gscPages, gscPanelTabs, NavItem, Sidebar(), SidebarProps, DomainContext, DomainContextType (+8 more)

### Community 56 - "Community 56"
Cohesion: 0.17
Nodes (15): downloadCSV(), exportCSV(), exportKeywordIdeas(), KeywordIdeasUpdater(), KeywordIdeasUpdaterProps, IdeasPage(), Research(), KeywordExplorer() (+7 more)

### Community 57 - "Community 57"
Cohesion: 0.10
Nodes (20): Action Center, AI Recommendations, BUG FIXING RULES, CORE WEB VITALS REQUIREMENTS, DASHBOARD REQUIREMENTS, DEVELOPMENT PROCESS, GSC PERFORMANCE REQUIREMENTS, INDEXING REQUIREMENTS (+12 more)

### Community 58 - "Community 58"
Cohesion: 0.22
Nodes (18): refreshAndUpdateKeyword(), refreshAndUpdateKeywords(), refreshParallel(), updateKeywordPosition(), buildFullResults(), extractScrapedResult(), getScraperClient(), getSerp() (+10 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (18): 1. Phase 1: GSC UI Rebuild, 2. Phase 2: Rank Tracking Rebuild, 3. Phase 5: Site Audit, 4. Phase 3: SEO Health Score, 5. Phase 4: Action Center, 6. Phase 6: AI Recommendations, Architect Review Process, Backward Compatibility Requirements (+10 more)

### Community 60 - "Community 60"
Cohesion: 0.11
Nodes (18): extends, rules, arrow-body-style, camelcase, function-paren-newline, implicit-arrow-linebreak, import/extensions, import/no-extraneous-dependencies (+10 more)

### Community 61 - "Community 61"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx (+10 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (17): 1. Make Domain Resolution Safe, 2. Remove Hardcoded Secrets And Defaults, 3. Fix Missing Domain-Scoped GSC Routes, 4. Fix Chart Prop Contract, 5. Make Migration Failures Visible, 6. Decide And Implement `gsc_property`, 7. Validate Query Inputs, 8. Improve GSC Error Handling (+9 more)

### Community 63 - "Community 63"
Cohesion: 0.11
Nodes (18): 0.1.2 (2022-11-30), [0.1.3](https://github.com/towfiqi/serpbear/compare/v0.1.2...v0.1.3) (2022-12-01), [0.1.4](https://github.com/towfiqi/serpbear/compare/v0.1.3...v0.1.4) (2022-12-01), [0.1.5](https://github.com/towfiqi/serpbear/compare/v0.1.4...v0.1.5) (2022-12-03), [0.1.6](https://github.com/towfiqi/serpbear/compare/v0.1.5...v0.1.6) (2022-12-05), [0.1.7](https://github.com/towfiqi/serpbear/compare/v0.1.6...v0.1.7) (2022-12-08), [0.2.0](https://github.com/towfiqi/serpbear/compare/v0.1.7...v0.2.0) (2022-12-21), Bug Fixes (+10 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (18): [0.2.1](https://github.com/towfiqi/serpbear/compare/v0.2.0...v0.2.1) (2022-12-24), [0.2.2](https://github.com/towfiqi/serpbear/compare/v0.2.1...v0.2.2) (2022-12-25), [0.2.3](https://github.com/towfiqi/serpbear/compare/v0.2.2...v0.2.3) (2023-01-12), [0.2.4](https://github.com/towfiqi/serpbear/compare/v0.2.3...v0.2.4) (2023-02-15), [0.2.5](https://github.com/towfiqi/serpbear/compare/v0.2.4...v0.2.5) (2023-03-07), [0.2.6](https://github.com/towfiqi/serpbear/compare/v0.2.5...v0.2.6) (2023-03-29), [0.3.0](https://github.com/towfiqi/serpbear/compare/v0.2.6...v0.3.0) (2023-11-03), Bug Fixes (+10 more)

### Community 65 - "Community 65"
Cohesion: 0.11
Nodes (18): [2.0.1](https://github.com/towfiqi/serpbear/compare/v2.0.0...v2.0.1) (2024-03-06), [2.0.2](https://github.com/towfiqi/serpbear/compare/v2.0.1...v2.0.2) (2024-03-13), [2.0.3](https://github.com/towfiqi/serpbear/compare/v2.0.2...v2.0.3) (2024-11-10), [2.0.4](https://github.com/towfiqi/serpbear/compare/v2.0.3...v2.0.4) (2024-11-10), [2.0.5](https://github.com/towfiqi/serpbear/compare/v2.0.4...v2.0.5) (2024-11-12), [2.0.6](https://github.com/towfiqi/serpbear/compare/v2.0.5...v2.0.6) (2024-11-15), [2.0.7](https://github.com/towfiqi/serpbear/compare/v2.0.6...v2.0.7) (2025-02-23), [3.0.0](https://github.com/towfiqi/serpbear/compare/v2.0.7...v3.0.0) (2026-03-01) (+10 more)

### Community 66 - "Community 66"
Cohesion: 0.21
Nodes (15): cronRefreshSearchConsoleData(), getDomainSearchConsoleData(), handler(), searchConsoleCRONRes, searchConsoleRes, getCountryCodeFromAlphaThree(), checkSerchConsoleIntegration(), fetchConsoleDataResponse (+7 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (16): Acceptance Criteria, API Changes, Backend Changes, Current State, Database Changes, Dependencies, Desired State, Existing Components Reusable (+8 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (16): Acceptance Criteria, API Changes, Backend Changes, Current State, Database Changes, Dependencies, Desired State, Existing Components Reusable (+8 more)

### Community 69 - "Community 69"
Cohesion: 0.12
Nodes (16): Acceptance Criteria, API Changes, Backend Changes, Current State, Database Changes, Dependencies, Desired State, Existing Components Reusable (+8 more)

### Community 70 - "Community 70"
Cohesion: 0.12
Nodes (16): Acceptance Criteria, API Changes, Backend Changes, Current State, Database Changes, Dependencies, Desired State, Existing Components Reusable (+8 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (16): Acceptance Criteria, API Changes, Backend Changes, Current State, Database Changes, Dependencies, Desired State, Existing Components Reusable (+8 more)

### Community 72 - "Community 72"
Cohesion: 0.12
Nodes (16): Acceptance Criteria, API Changes, Backend Changes, Current State, Database Changes, Dependencies, Desired State, Existing Components Reusable (+8 more)

### Community 73 - "Community 73"
Cohesion: 0.19
Nodes (8): isValidUrl(), AddDomain(), AddDomainProps, ScDashboardPage(), ScPerformancePage(), useAddDomain(), useFetchSCInsight(), useFetchSCKeywords()

### Community 74 - "Community 74"
Cohesion: 0.21
Nodes (9): ToggleFieldProps, DomainSettings(), DomainSettingsError, DomainSettingsProps, AddDomainPayload, UpdatePayload, useDeleteDomain(), useFetchDomain() (+1 more)

### Community 75 - "Community 75"
Cohesion: 0.14
Nodes (13): [1.0.1](https://github.com/towfiqi/serpbear/compare/v1.0.0...v1.0.1) (2024-02-13), [1.0.2](https://github.com/towfiqi/serpbear/compare/v1.0.1...v1.0.2) (2024-02-15), [1.0.3](https://github.com/towfiqi/serpbear/compare/v1.0.2...v1.0.3) (2024-02-22), [2.0.0](https://github.com/towfiqi/serpbear/compare/v1.0.3...v2.0.0) (2024-03-05), [3.1.0](https://github.com/towfiqi/serpbear/compare/v3.0.0...v3.1.0) (2026-03-27), Bug Fixes, Bug Fixes, Bug Fixes (+5 more)

### Community 76 - "Community 76"
Cohesion: 0.15
Nodes (13): [0.3.1](https://github.com/towfiqi/serpbear/compare/v0.3.0...v0.3.1) (2023-11-04), [0.3.2](https://github.com/towfiqi/serpbear/compare/v0.3.1...v0.3.2) (2023-11-09), [0.3.3](https://github.com/towfiqi/serpbear/compare/v0.3.2...v0.3.3) (2023-11-12), [0.3.4](https://github.com/towfiqi/serpbear/compare/v0.3.3...v0.3.4) (2024-01-15), [1.0.0](https://github.com/towfiqi/serpbear/compare/v0.3.4...v1.0.0) (2024-02-09), Bug Fixes, Bug Fixes, Bug Fixes (+5 more)

### Community 77 - "Community 77"
Cohesion: 0.24
Nodes (11): addDomain(), deleteDomain(), DomainsAddResponse, DomainsDeleteRes, DomainsGetRes, DomainsUpdateRes, getDomains(), handler() (+3 more)

### Community 78 - "Community 78"
Cohesion: 0.17
Nodes (11): Cross-Cutting Technical Standards, Current Architecture, Key Architecture Gaps, Key Existing Strengths, Phase Rankings, Product Target, Project Audit, Recommended Implementation Order (+3 more)

### Community 79 - "Community 79"
Cohesion: 0.29
Nodes (6): [Documentation](https://docs.serpbear.com/) | [Changelog](https://github.com/towfiqi/serpbear/blob/main/CHANGELOG.md) | [Docker Image](https://hub.docker.com/r/towfiqi/serpbear), Features, Getting Started, How it Works, SerpBear, SerpBear Integrates with popular SERP scraping services

### Community 80 - "Community 80"
Cohesion: 0.47
Nodes (5): getMigrationStatus(), handler(), migrateDatabase(), MigrationGetResponse, MigrationPostResponse

### Community 81 - "Community 81"
Cohesion: 0.40
Nodes (5): anchorCols, crossCols, DomainGscLinksPage(), pageCols, useFetchGscLinks()

### Community 82 - "Community 82"
Cohesion: 0.40
Nodes (4): Blockers, Phase 1 Fixes, Required UI Fixes By Page, Verification To Run After Fixes

### Community 83 - "Community 83"
Cohesion: 0.67
Nodes (3): DomainGetResponse, getDomain(), handler()

## Knowledge Gaps
- **694 isolated node(s):** `extends`, `linebreak-style`, `indent`, `no-undef`, `no-console` (+689 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useFetchDomains()` connect `Community 0` to `Community 33`, `Community 4`, `Community 38`, `Community 73`, `Community 74`, `Community 44`, `Community 81`, `Community 21`, `Community 22`, `Community 56`, `Community 25`, `Community 28`, `Community 31`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Why does `verifyUser()` connect `Community 1` to `Community 2`, `Community 3`, `Community 35`, `Community 66`, `Community 7`, `Community 77`, `Community 80`, `Community 83`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Why does `useFetchSettings()` connect `Community 0` to `Community 56`, `Community 73`, `Community 44`, `Community 4`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `useFetchDomains()` (e.g. with `DomainGscOverviewPage()` and `SingleDomain()`) actually correct?**
  _`useFetchDomains()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 8 inferred relationships involving `resolveSiteUrl()` (e.g. with `handler()` and `handler()`) actually correct?**
  _`resolveSiteUrl()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **What connects `extends`, `linebreak-style`, `indent` to the rest of the system?**
  _694 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.12063492063492064 - nodes in this community are weakly interconnected._