import React, { useMemo } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscMetricCards from '../../../../components/gsc/GscMetricCards';
import GscLineChart from '../../../../components/gsc/GscLineChart';
import GscTable, { GscColumn } from '../../../../components/gsc/GscTable';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscOverview } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const queryCols: GscColumn[] = [
   { key: 'key', label: 'Query' },
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: (r) => `${r.ctr}%` },
   { key: 'position', label: 'Position', numeric: true },
];

const pageCols: GscColumn[] = [
   { key: 'key', label: 'Page', render: (r) => <span className='truncate block max-w-md'>{r.key}</span> },
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: (r) => `${r.ctr}%` },
];

const deviceCols: GscColumn[] = [
   { key: 'label', label: 'Device' },
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: (r) => `${r.ctr}%` },
];

const countryCols: GscColumn[] = [
   { key: 'name', label: 'Country', render: (r) => <span>{r.flag} {r.name}</span> },
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: (r) => `${r.ctr}%` },
];

const DomainGscOverviewPage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const { data, isLoading } = useFetchGscOverview(activeDomain?.domain);

   const renderBody = () => {
      if (isLoading || !data) { return <GscSection><GscSkeleton lines={8} /></GscSection>; }
      if (isGscError(data)) {
         return <GscErrorState title='Failed to load overview' message={data.error?.message} code={data.error?.code} />;
      }
      return (
         <div className='space-y-5'>
            <GscMetricCards
               clicks={data.totals.clicks}
               impressions={data.totals.impressions}
               ctr={data.totals.ctr}
               position={data.totals.position}
               changes={data.changes}
            />
            <GscSection title='Clicks & Impressions'>
               <GscLineChart dates={data.series.dates} clicks={data.series.clicks} impressions={data.series.impressions} />
            </GscSection>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
               <GscSection title='Top Queries'>
                  <GscTable rows={data.queries} columns={queryCols} pageSize={10} />
               </GscSection>
               <GscSection title='Top Pages'>
                  <GscTable rows={data.pages} columns={pageCols} pageSize={10} />
               </GscSection>
               <GscSection title='Devices'>
                  <GscTable rows={data.devices} columns={deviceCols} pageSize={10} />
               </GscSection>
               <GscSection title='Countries'>
                  <GscTable rows={data.countries} columns={countryCols} pageSize={10} />
               </GscSection>
            </div>
         </div>
      );
   };

   return (
      <DomainGscLayout title='GSC Overview'>
         <GscPageHeading title='Search Console Overview' subtitle={data?.siteUrl ? `${data.siteUrl} · Last 30 days` : 'Last 30 days'} />
         {renderBody()}
      </DomainGscLayout>
   );
};

export default DomainGscOverviewPage;
