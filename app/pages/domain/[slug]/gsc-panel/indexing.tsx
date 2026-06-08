import React, { useMemo } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscTable, { GscColumn } from '../../../../components/gsc/GscTable';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscIndexing } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const cols: GscColumn[] = [
   {
      key: 'key',
      label: 'Page',
      render: (r) => (
         <a href={r.key} target='_blank' rel='noreferrer' className='text-indigo-600 hover:underline truncate block max-w-xl'>
            {r.key}
         </a>
      ),
   },
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: (r) => `${r.ctr}%` },
   { key: 'position', label: 'Position', numeric: true },
];

const DomainGscIndexingPage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const { data, isLoading } = useFetchGscIndexing(activeDomain?.domain);

   const renderBody = () => {
      if (isLoading || !data) { return <GscSection><GscSkeleton lines={10} /></GscSection>; }
      if (isGscError(data)) {
         return <GscErrorState title='Failed to load indexing data' message={data.error?.message} code={data.error?.code} />;
      }
      return (
         <GscSection title='Indexed Pages'>
            <GscTable rows={data.pages} columns={cols} pageSize={50} />
         </GscSection>
      );
   };

   return (
      <DomainGscLayout title='GSC Indexing'>
         <GscPageHeading
            title='Indexing'
            subtitle={data && !isGscError(data) ? `${data.total} indexed pages with traffic (last 30 days)` : 'Last 30 days'}
         />
         {renderBody()}
      </DomainGscLayout>
   );
};

export default DomainGscIndexingPage;
