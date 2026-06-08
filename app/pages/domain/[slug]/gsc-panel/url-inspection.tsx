import React, { useMemo, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import DomainGscLayout from '../../../../components/gsc/DomainGscLayout';
import GscSection, { GscSkeleton, GscPageHeading } from '../../../../components/gsc/GscSection';
import GscErrorState from '../../../../components/gsc/GscErrorState';
import { useFetchDomains } from '../../../../services/domains';
import { useFetchGscUrlInspection } from '../../../../services/gscPanel';
import { isGscError } from '../../../../utils/gsc/errors';

const StatusRow = ({ label, value }: { label: string, value?: string }) => (
   <div className='flex items-center justify-between py-2 border-b border-slate-100 text-sm'>
      <span className='text-slate-500'>{label}</span>
      <span className='font-medium text-slate-800 text-right'>{value || '—'}</span>
   </div>
);

const verdictColor = (verdict?: string): string => {
   if (verdict === 'PASS') { return 'text-green-600 bg-green-50'; }
   if (verdict === 'FAIL') { return 'text-red-600 bg-red-50'; }
   if (verdict === 'NEUTRAL' || verdict === 'PARTIAL') { return 'text-amber-600 bg-amber-50'; }
   return 'text-slate-600 bg-slate-50';
};

const DomainGscUrlInspectionPage: NextPage = () => {
   const router = useRouter();
   const { data: domainsData } = useFetchDomains(router);
   const activeDomain = useMemo(() => {
      const domains: DomainType[] = (domainsData && domainsData.domains) || [];
      return domains.find((d) => d.slug === router.query.slug) || null;
   }, [domainsData, router.query.slug]);

   const [inputUrl, setInputUrl] = useState('');
   const [queryUrl, setQueryUrl] = useState('');
   const { data, isLoading, isFetching } = useFetchGscUrlInspection(queryUrl, activeDomain?.domain);

   const submit = (e: React.FormEvent) => {
      e.preventDefault();
      if (inputUrl.trim()) { setQueryUrl(inputUrl.trim()); }
   };

   const result = data?.result;
   const index = result?.indexStatusResult;
   const mobile = result?.mobileUsabilityResult;
   const rich = result?.richResultsResult;

   return (
      <DomainGscLayout title='URL Inspection'>
         <GscPageHeading title='URL Inspection' subtitle='Inspect how Google sees a specific URL on your property.' />
         <GscSection className='mb-5'>
            <form onSubmit={submit} className='flex flex-col sm:flex-row gap-3'>
               <input
                  type='url'
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder='https://example.com/page'
                  className='flex-1 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200'
               />
               <button type='submit' className='px-4 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700'>
                  Inspect URL
               </button>
            </form>
         </GscSection>

         {queryUrl && (isLoading || isFetching) && <GscSection><GscSkeleton lines={6} /></GscSection>}
         {queryUrl && !isLoading && !isFetching && data && isGscError(data) && (
            <GscErrorState title='URL inspection failed' message={data.error?.message} code={data.error?.code} />
         )}
         {queryUrl && !isLoading && !isFetching && data && !isGscError(data) && data?.error && (
            <GscSection><p className='text-sm text-red-600'>{data.error}</p></GscSection>
         )}
         {queryUrl && !isFetching && result && (
            <div className='space-y-5'>
               <GscSection title='Index Status'>
                  <div className='mb-3'>
                     <span className={`inline-block text-sm font-medium px-2 py-1 rounded ${verdictColor(index?.verdict)}`}>
                        {index?.verdict || 'UNKNOWN'}
                     </span>
                  </div>
                  <StatusRow label='Coverage' value={index?.coverageState} />
                  <StatusRow label='Crawled As' value={index?.crawledAs} />
                  <StatusRow label='Robots.txt' value={index?.robotsTxtState} />
                  <StatusRow label='Indexing State' value={index?.indexingState} />
                  <StatusRow label='Last Crawl' value={index?.lastCrawlTime ? String(index.lastCrawlTime).slice(0, 10) : '—'} />
                  <StatusRow label='Google Canonical' value={index?.googleCanonical} />
                  <StatusRow label='User Canonical' value={index?.userCanonical} />
                  <StatusRow label='Page Fetch' value={index?.pageFetchState} />
               </GscSection>
               {mobile && (
                  <GscSection title='Mobile Usability'>
                     <span className={`inline-block text-sm font-medium px-2 py-1 rounded ${verdictColor(mobile.verdict)}`}>
                        {mobile.verdict || 'UNKNOWN'}
                     </span>
                  </GscSection>
               )}
               {rich && (
                  <GscSection title='Rich Results'>
                     <span className={`inline-block text-sm font-medium px-2 py-1 rounded ${verdictColor(rich.verdict)}`}>
                        {rich.verdict || 'UNKNOWN'}
                     </span>
                  </GscSection>
               )}
            </div>
         )}
      </DomainGscLayout>
   );
};

export default DomainGscUrlInspectionPage;
