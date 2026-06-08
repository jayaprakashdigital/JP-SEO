import React, { useMemo } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscTable, { GscColumn } from '../../../../components/gsc/GscTable';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscLinks } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const pageCols: GscColumn[] = [
   { key: 'key', label: 'Page', render: (r) => <span className='truncate block max-w-xl'>{r.key}</span> },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'clicks', label: 'Clicks', numeric: true },
];

const anchorCols: GscColumn[] = [
   { key: 'key', label: 'Query / Anchor' },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'clicks', label: 'Clicks', numeric: true },
];

const crossCols: GscColumn[] = [
   { key: 'page', label: 'Page', render: (r) => <span className='truncate block max-w-sm'>{r.page}</span> },
   { key: 'query', label: 'Query' },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'clicks', label: 'Clicks', numeric: true },
];

const DomainGscLinksPage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const { data, isLoading } = useFetchGscLinks(90, activeDomain?.domain);

   const renderBody = () => {
      if (isLoading || !data) { return <GscSection><GscSkeleton lines={10} /></GscSection>; }
      if (isGscError(data)) {
         return <GscErrorState title='Failed to load links data' message={data.error?.message} code={data.error?.code} />;
      }
      return (
         <div className='space-y-5'>
            <GscSection title='Top Linked Pages'>
               <GscTable rows={data.topPages} columns={pageCols} pageSize={25} />
            </GscSection>
            <GscSection title='Top Anchors (Queries)'>
               <GscTable rows={data.anchors} columns={anchorCols} pageSize={25} />
            </GscSection>
            <GscSection title='Page / Query Cross-links'>
               <GscTable rows={data.cross} columns={crossCols} pageSize={25} />
            </GscSection>
         </div>
      );
   };

   return (
      <DomainGscLayout title='GSC Links'>
         <GscPageHeading
            title='Links'
            subtitle='Top pages, anchors and page/query cross-links derived from Search performance (last 90 days).'
         />
         {renderBody()}
      </DomainGscLayout>
   );
};

export default DomainGscLinksPage;
