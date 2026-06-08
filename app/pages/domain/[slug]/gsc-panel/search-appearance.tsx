import React, { useMemo } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscTable, { GscColumn } from '../../../../components/gsc/GscTable';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscSearchAppearance } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const cols: GscColumn[] = [
   { key: 'label', label: 'Search Appearance' },
   { key: 'clicks', label: 'Clicks', numeric: true },
   { key: 'impressions', label: 'Impressions', numeric: true },
   { key: 'ctr', label: 'CTR', numeric: true, render: (r) => `${r.ctr}%` },
   { key: 'position', label: 'Position', numeric: true },
];

const DomainGscSearchAppearancePage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const { data, isLoading } = useFetchGscSearchAppearance(30, activeDomain?.domain);

   const renderBody = () => {
      if (isLoading || !data) { return <GscSection><GscSkeleton lines={6} /></GscSection>; }
      if (isGscError(data)) {
         return <GscErrorState title='Failed to load search appearance data' message={data.error?.message} code={data.error?.code} />;
      }
      return (
         <GscSection title='Search Appearance Types'>
            <GscTable rows={data.rows} columns={cols} pageSize={25} emptyText='No search appearance data for this property.' />
         </GscSection>
      );
   };

   return (
      <DomainGscLayout title='Search Appearance'>
         <GscPageHeading title='Search Appearance' subtitle='How your results appear in Search (last 30 days).' />
         {renderBody()}
      </DomainGscLayout>
   );
};

export default DomainGscSearchAppearancePage;
