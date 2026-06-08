import React, { useMemo } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscTable, { GscColumn } from '../../../../components/gsc/GscTable';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscSitemaps } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const submittedCount = (row: any): number => {
   if (!row.contents || row.contents.length === 0) { return 0; }
   return row.contents.reduce((s: number, c: any) => s + (parseInt(c.submitted, 10) || 0), 0);
};

const indexedCount = (row: any): number => {
   if (!row.contents || row.contents.length === 0) { return 0; }
   return row.contents.reduce((s: number, c: any) => s + (parseInt(c.indexed, 10) || 0), 0);
};

const cols: GscColumn[] = [
   {
      key: 'path',
      label: 'Sitemap',
      render: (r) => (
         <a href={r.path} target='_blank' rel='noreferrer' className='text-indigo-600 hover:underline truncate block max-w-md'>
            {r.path}
         </a>
      ),
   },
   { key: 'lastSubmitted', label: 'Submitted' },
   { key: 'lastDownloaded', label: 'Last Read' },
   {
      key: 'submitted',
      label: 'Discovered URLs',
      numeric: true,
      render: (r) => submittedCount(r),
   },
   {
      key: 'indexed',
      label: 'Indexed URLs',
      numeric: true,
      render: (r) => indexedCount(r),
   },
   {
      key: 'errors',
      label: 'Errors',
      numeric: true,
      render: (r) => <span className={r.errors > 0 ? 'text-red-600 font-medium' : ''}>{r.errors}</span>,
   },
   {
      key: 'warnings',
      label: 'Warnings',
      numeric: true,
      render: (r) => <span className={r.warnings > 0 ? 'text-amber-600 font-medium' : ''}>{r.warnings}</span>,
   },
];

const DomainGscSitemapsPage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const { data, isLoading } = useFetchGscSitemaps(activeDomain?.domain);

   const renderBody = () => {
      if (isLoading || !data) { return <GscSection><GscSkeleton lines={6} /></GscSection>; }
      if (isGscError(data)) {
         return <GscErrorState title='Failed to load sitemaps' message={data.error?.message} code={data.error?.code} />;
      }
      return (
         <GscSection title='Submitted Sitemaps'>
            <GscTable rows={data.sitemaps} columns={cols} pageSize={25} emptyText='No sitemaps submitted.' />
         </GscSection>
      );
   };

   return (
      <DomainGscLayout title='GSC Sitemaps'>
         <GscPageHeading title='Sitemaps' subtitle={data && !isGscError(data) ? data.siteUrl || '' : ''} />
         {renderBody()}
      </DomainGscLayout>
   );
};

export default DomainGscSitemapsPage;
