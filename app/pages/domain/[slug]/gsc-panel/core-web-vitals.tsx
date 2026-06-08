import React, { useMemo } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscTable, { GscColumn } from '../../../../components/gsc/GscTable';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscCoreWebVitals } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const statusColor = (status: string): string => {
   if (status === 'good') { return 'text-green-700 bg-green-50 border-green-200'; }
   if (status === 'needs-improvement') { return 'text-amber-700 bg-amber-50 border-amber-200'; }
   if (status === 'poor') { return 'text-red-700 bg-red-50 border-red-200'; }
   return 'text-slate-500 bg-slate-50 border-slate-200';
};

const MetricGrid = ({ metrics, keys }: { metrics: Record<string, any>, keys: string[] }) => (
   <div className='grid grid-cols-2 lg:grid-cols-5 gap-3'>
      {keys.map((k) => {
         const m = metrics[k];
         if (!m) { return null; }
         return (
            <div key={k} className={`border rounded-lg p-3 ${statusColor(m.status)}`}>
               <div className='text-xs font-semibold uppercase tracking-wider'>{m.label}</div>
               <div className='mt-1 text-lg font-bold'>{m.p75_display}</div>
               <div className='mt-1 text-[11px] opacity-80'>{m.good}% good</div>
            </div>
         );
      })}
   </div>
);

const deviceCols: GscColumn[] = [
   { key: 'label', label: 'Device' },
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: (r) => `${r.ctr}%` },
   { key: 'position', label: 'Position', numeric: true },
];

const psiCols: GscColumn[] = [
   { key: 'url', label: 'Page', render: (r) => <span className='truncate block max-w-md'>{r.url}</span> },
   {
      key: 'psiUrl',
      label: 'PageSpeed',
      align: 'right',
      render: (r) => (
         <a href={r.psiUrl} target='_blank' rel='noreferrer' className='text-indigo-600 hover:underline'>Run test ↗</a>
      ),
   },
];

const DomainGscCoreWebVitalsPage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const { data, isLoading } = useFetchGscCoreWebVitals(activeDomain?.domain);

   const renderBody = () => {
      if (isLoading || !data) { return <GscSection><GscSkeleton lines={6} /></GscSection>; }
      if (isGscError(data)) {
         return <GscErrorState title='Failed to load Core Web Vitals' message={data.error?.message} code={data.error?.code} />;
      }
      return (
         <div className='space-y-5'>
            {!data.hasCruxKey && (
               <GscSection title='Enable Core Web Vitals (CrUX)'>
                  <p className='text-sm text-slate-600'>
                     Set a <code className='bg-slate-100 px-1 rounded'>CRUX_API_KEY</code> env var on the container to show real-user CWV data.
                  </p>
               </GscSection>
            )}
            {data.hasCruxKey && !data.hasData && (
               <GscSection title='No CrUX Data'>
                  <p className='text-sm text-slate-600'>No real-user data available for this origin yet. Use PageSpeed Insights links below.</p>
               </GscSection>
            )}
            {data.hasData && (
               <>
                  <GscSection title='Mobile (Phone)'>
                     <MetricGrid metrics={data.mobile} keys={data.cwvKeys} />
                  </GscSection>
                  <GscSection title='Desktop'>
                     <MetricGrid metrics={data.desktop} keys={data.cwvKeys} />
                  </GscSection>
               </>
            )}
            <GscSection title='Traffic by Device'>
               <GscTable rows={data.devices} columns={deviceCols} pageSize={10} />
            </GscSection>
            <GscSection title='Test Top Pages (PageSpeed Insights)'>
               <GscTable rows={data.psiLinks} columns={psiCols} pageSize={10} emptyText='No pages available.' />
            </GscSection>
         </div>
      );
   };

   return (
      <DomainGscLayout title='Core Web Vitals'>
         <GscPageHeading title='Core Web Vitals' subtitle={data && !isGscError(data) ? data.siteUrl || '' : ''} />
         {renderBody()}
      </DomainGscLayout>
   );
};

export default DomainGscCoreWebVitalsPage;
