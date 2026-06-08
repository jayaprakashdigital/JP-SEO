import React, { useMemo, useState, useCallback } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscMetricCards from '../../../../components/gsc/GscMetricCards';
import GscLineChart from '../../../../components/gsc/GscLineChart';
import GscTable, { GscColumn } from '../../../../components/gsc/GscTable';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import GscEmptyState from '../../../../components/gsc/GscEmptyState';
import GscPropertyHeader from '../../../../components/gsc/GscPropertyHeader';
import type { GscMetric } from '../../../../components/gsc/GscMetricToggleBar';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscPerformance, PerformanceFilters } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const PERIODS = [
   { days: 7, label: '7 days' },
   { days: 28, label: '28 days' },
   { days: 90, label: '3 months' },
   { days: 180, label: '6 months' },
   { days: 365, label: '12 months' },
   { days: 480, label: '16 months' },
];

const TYPES = [
   { key: 'web', label: 'Web' },
   { key: 'image', label: 'Image' },
   { key: 'video', label: 'Video' },
   { key: 'news', label: 'News' },
   { key: 'googleNews', label: 'Google News' },
   { key: 'discover', label: 'Discover' },
];

const TABS = [
   { key: 'queries', label: 'Queries' },
   { key: 'pages', label: 'Pages' },
   { key: 'countries', label: 'Countries' },
   { key: 'devices', label: 'Devices' },
   { key: 'appearance', label: 'Search Appearance' },
   { key: 'dates', label: 'Dates' },
];

const ctrRender = (r: any) => `${r.ctr}%`;

const metricCols: GscColumn[] = [
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: ctrRender },
   { key: 'position', label: 'Position', numeric: true },
];

const colsFor = (tab: string): GscColumn[] => {
   if (tab === 'queries') { return [{ key: 'key', label: 'Query' }, ...metricCols]; }
   if (tab === 'pages') {
      return [
         {
            key: 'key',
            label: 'Page',
            render: (r) => (
               <a
                  href={r.key}
                  target='_blank'
                  rel='noreferrer'
                  className='text-blue-600 hover:underline truncate block max-w-md'
               >
                  {r.key}
               </a>
            ),
         },
         ...metricCols,
      ];
   }
   if (tab === 'countries') {
      return [
         { key: 'name', label: 'Country', render: (r) => <span>{r.flag} {r.name || r.key}</span> },
         ...metricCols,
      ];
   }
   if (tab === 'devices') { return [{ key: 'label', label: 'Device', render: (r) => r.label || r.key }, ...metricCols]; }
   if (tab === 'appearance') { return [{ key: 'label', label: 'Search Appearance', render: (r) => r.label || r.key }, ...metricCols]; }
   return [{ key: 'key', label: 'Date' }, ...metricCols];
};

type FilterChipProps = {
   label: string,
   value: string,
   onRemove: () => void,
};

const FilterChip = ({ label, value, onRemove }: FilterChipProps) => (
   <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-blue-50 text-blue-700 border border-blue-200'>
      <span className='font-medium'>{label}:</span>
      <span>{value}</span>
      <button type='button' onClick={onRemove} className='ml-0.5 text-blue-400 hover:text-blue-700'>✕</button>
   </span>
);

const btnClass = (active: boolean) => `px-3 py-1.5 rounded-md text-sm border transition-colors ${
   active
      ? 'bg-indigo-600 text-white border-indigo-600'
      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
}`;

const DomainGscPerformancePage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const [period, setPeriod] = useState(28);
   const [type, setType] = useState('web');
   const [tab, setTab] = useState('queries');
   const [compare, setCompare] = useState(false);
   const [activeMetrics, setActiveMetrics] = useState<GscMetric[]>(['clicks', 'impressions']);
   const [filterCountry, setFilterCountry] = useState('');
   const [filterDevice, setFilterDevice] = useState('');
   const [filterQuery, setFilterQuery] = useState('');
   const [filterPage, setFilterPage] = useState('');
   const [filterInput, setFilterInput] = useState('');
   const [filterType, setFilterType] = useState<'query' | 'page'>('query');

   const filters: PerformanceFilters = {
      period,
      type,
      ...(compare ? { compare: 'previous' } : {}),
      ...(filterCountry ? { country: filterCountry } : {}),
      ...(filterDevice ? { device: filterDevice } : {}),
      ...(filterQuery ? { query: filterQuery } : {}),
      ...(filterPage ? { page: filterPage } : {}),
   };

   const { data, isLoading, error } = useFetchGscPerformance(filters, activeDomain?.domain);

   const handleToggleMetric = useCallback((m: GscMetric) => {
      setActiveMetrics((prev) => {
         if (prev.includes(m)) {
            return prev.length > 1 ? prev.filter((x) => x !== m) : prev;
         }
         return [...prev, m];
      });
   }, []);

   const applyFilter = () => {
      if (!filterInput.trim()) { return; }
      if (filterType === 'query') {
         setFilterQuery(filterInput.trim());
      } else {
         setFilterPage(filterInput.trim());
      }
      setFilterInput('');
   };

   const hasError = data && isGscError(data);
   const isEmpty = !isLoading && !hasError && data && (data.series?.dates?.length === 0);
   const rows: any[] = data && !hasError ? (data[tab] || []) : [];

   const totals = data && !hasError ? data.totals : null;
   const series = data && !hasError ? data.series : null;
   const prevSeries = data && !hasError && compare ? data.prevSeries : null;

   const activeChips: { label: string, value: string, clear: () => void }[] = [
      ...(filterCountry ? [{ label: 'Country', value: filterCountry, clear: () => setFilterCountry('') }] : []),
      ...(filterDevice ? [{ label: 'Device', value: filterDevice, clear: () => setFilterDevice('') }] : []),
      ...(filterQuery ? [{ label: 'Query contains', value: filterQuery, clear: () => setFilterQuery('') }] : []),
      ...(filterPage ? [{ label: 'Page contains', value: filterPage, clear: () => setFilterPage('') }] : []),
   ];

   return (
      <DomainGscLayout title='GSC Performance'>
         <GscPropertyHeader siteUrl={data?.siteUrl} loading={isLoading} />
         <div className='p-4 space-y-4'>
            <GscPageHeading title='Performance' subtitle='' />

            {/* Controls row */}
            <div className='flex flex-wrap items-center gap-2'>
               {PERIODS.map((p) => (
                  <button key={p.days} className={btnClass(period === p.days)} onClick={() => setPeriod(p.days)}>
                     {p.label}
                  </button>
               ))}
               <span className='w-px h-5 bg-slate-200 mx-1' />
               <button
                  className={btnClass(compare)}
                  onClick={() => setCompare((v) => !v)}
               >
                  Compare
               </button>
            </div>

            <div className='flex flex-wrap gap-2'>
               {TYPES.map((t) => (
                  <button key={t.key} className={btnClass(type === t.key)} onClick={() => setType(t.key)}>
                     {t.label}
                  </button>
               ))}
            </div>

            {/* Filter bar */}
            <div className='flex flex-wrap items-center gap-2'>
               <select
                  className='border border-slate-200 rounded-md px-2 py-1.5 text-sm text-slate-600'
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as 'query' | 'page')}
               >
                  <option value='query'>Query</option>
                  <option value='page'>Page</option>
               </select>
               <input
                  type='text'
                  className='border border-slate-200 rounded-md px-2 py-1.5 text-sm flex-1 min-w-40'
                  placeholder={`Filter by ${filterType}…`}
                  value={filterInput}
                  onChange={(e) => setFilterInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { applyFilter(); } }}
               />
               <button
                  onClick={applyFilter}
                  className='px-3 py-1.5 text-sm bg-slate-800 text-white rounded-md hover:bg-slate-700'
               >
                  Filter
               </button>
               {activeChips.length > 0 && (
                  <button
                     onClick={() => { setFilterCountry(''); setFilterDevice(''); setFilterQuery(''); setFilterPage(''); }}
                     className='text-xs text-slate-400 hover:text-slate-600'
                  >
                     Clear all
                  </button>
               )}
            </div>

            {activeChips.length > 0 && (
               <div className='flex flex-wrap gap-2'>
                  {activeChips.map((c) => (
                     <FilterChip key={c.label} label={c.label} value={c.value} onRemove={c.clear} />
                  ))}
               </div>
            )}

            {/* Main content */}
            {(isLoading || !data) && <GscSection><GscSkeleton lines={8} /></GscSection>}
            {hasError && (
               <GscErrorState
                  title='Failed to load performance data'
                  message={(data as any).error?.message}
                  code={(data as any).error?.code}
               />
            )}
            {error && !hasError && <GscErrorState title='Failed to load performance data' />}
            {isEmpty && <GscEmptyState title='No data for selected period' message='Try a different date range or search type.' />}
            {!isLoading && !hasError && !isEmpty && totals && series && (
               <div className='space-y-5'>
                  <GscMetricCards
                     clicks={totals.clicks}
                     impressions={totals.impressions}
                     ctr={totals.ctr}
                     position={totals.position}
                     activeMetrics={activeMetrics}
                     onToggleMetric={handleToggleMetric}
                  />
                  <GscSection title='Clicks & Impressions over time'>
                     <GscLineChart
                        dates={series.dates}
                        clicks={series.clicks}
                        impressions={series.impressions}
                        activeMetrics={activeMetrics}
                        prevDates={prevSeries?.dates}
                        prevClicks={prevSeries?.clicks}
                        prevImpressions={prevSeries?.impressions}
                        height={240}
                     />
                  </GscSection>
                  <GscSection>
                     <div className='flex flex-wrap gap-2 mb-4'>
                        {TABS.map((t) => (
                           <button key={t.key} className={btnClass(tab === t.key)} onClick={() => setTab(t.key)}>
                              {t.label}
                           </button>
                        ))}
                     </div>
                     {rows.length === 0
                        ? <GscEmptyState message='No data for this tab.' />
                        : <GscTable rows={rows} columns={colsFor(tab)} pageSize={25} />
                     }
                  </GscSection>
               </div>
            )}
         </div>
      </DomainGscLayout>
   );
};

export default DomainGscPerformancePage;
