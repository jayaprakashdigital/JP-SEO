import React, { useMemo, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscMetricCards from '../../../../components/gsc/GscMetricCards';
import GscLineChart from '../../../../components/gsc/GscLineChart';
import GscTable, { GscColumn } from '../../../../components/gsc/GscTable';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscDiscover } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const PERIODS = [
   { days: 7, label: '7 days' }, { days: 28, label: '28 days' }, { days: 30, label: '30 days' },
   { days: 90, label: '3 months' }, { days: 180, label: '6 months' },
];

const cols: GscColumn[] = [
   { key: 'key', label: 'Page', render: (r) => <span className='truncate block max-w-xl'>{r.key}</span> },
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: (r) => `${r.ctr}%` },
];

const DomainGscDiscoverPage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const [period, setPeriod] = useState(30);
   const { data, isLoading } = useFetchGscDiscover(period, activeDomain?.domain);

   const btn = (active: boolean) => `px-3 py-1.5 rounded-md text-sm border transition-colors ${
      active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
   }`;

   const renderBody = () => {
      if (isLoading || !data) { return <GscSection><GscSkeleton lines={8} /></GscSection>; }
      if (isGscError(data)) {
         return <GscErrorState title='Failed to load Discover data' message={data.error?.message} code={data.error?.code} />;
      }
      if (!data.hasData) {
         return (
            <GscSection title='No Discover Data'>
               <p className='text-sm text-slate-600'>
                  This property has no Google Discover impressions in the selected period.
               </p>
            </GscSection>
         );
      }
      return (
         <div className='space-y-5'>
            <GscMetricCards clicks={data.totals.clicks} impressions={data.totals.impressions} ctr={data.totals.ctr} position={data.totals.position} />
            <GscSection title='Clicks & Impressions'>
               <GscLineChart dates={data.series.dates} clicks={data.series.clicks} impressions={data.series.impressions} />
            </GscSection>
            <GscSection title='Top Pages in Discover'>
               <GscTable rows={data.pages} columns={cols} pageSize={25} />
            </GscSection>
         </div>
      );
   };

   return (
      <DomainGscLayout title='GSC Discover'>
         <GscPageHeading title='Discover' subtitle={data?.siteUrl || ''} />
         <div className='flex flex-wrap gap-2 mb-5'>
            {PERIODS.map((p) => (
               <button key={p.days} className={btn(period === p.days)} onClick={() => setPeriod(p.days)}>{p.label}</button>
            ))}
         </div>
         {renderBody()}
      </DomainGscLayout>
   );
};

export default DomainGscDiscoverPage;
