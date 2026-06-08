import React, { useMemo, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import TimeAgo from 'react-timeago';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { CSSTransition } from 'react-transition-group';
import { useFetchChangelog } from '../services/misc';
import { useFetchDomains } from '../services/domains';
import { useFetchSettings } from '../services/settings';
import Sidebar from '../components/common/Sidebar';
import TopBar from '../components/common/TopBar';
import AddDomain from '../components/domains/AddDomain';
import Footer from '../components/common/Footer';

const Markdown = React.lazy(() => import('react-markdown'));

const ChangelogPage: NextPage = () => {
   const router = useRouter();
   const [showAddDomain, setShowAddDomain] = useState(false);
   const { data: domainsData } = useFetchDomains(router);
   const { data: appSettings } = useFetchSettings();
   const theDomains: DomainType[] = (domainsData && domainsData.domains) || [];
   const { data: changeLogData, isLoading } = useFetchChangelog();

   const changeLogs = useMemo(() => {
      if (changeLogData && Array.isArray(changeLogData)) {
         return changeLogData.map(({ name = '', body, published_at }:{name: string, body: string, published_at: string}) => ({
            version: name,
            major: !!(name.match(/v\d+\.0+\.0/)),
            date: published_at,
            content: body.replaceAll(/^(##|###) \[([^\]]+)\]\(([^)]+)\) \(([^)]+)\)/g, '')
            .replaceAll(/\(\[(.*?)\]\((https:\/\/github\.com\/towfiqi\/serpbear\/commit\/([a-f0-9]{40}))\)\)/g, ''),
         }));
      }
      return [];
   }, [changeLogData]);

   return (
      <div className="sb-layout">
         <Head>
            <title>Changelog - JP-SEO</title>
         </Head>
         <Sidebar
            domains={theDomains}
            showAddModal={() => setShowAddDomain(true)}
         />
         <div className="sb-main">
            <TopBar domains={theDomains} showSettings={() => {}} showAddModal={() => setShowAddDomain(true)} />
            <div className="p-6 w-full overflow-y-auto">
               <div className='mb-6'>
                  <h1 className='text-xl font-semibold text-slate-900'>JP-SEO Changelog</h1>
                  <p className='text-sm text-slate-500 mt-1'>Release history and version updates</p>
               </div>
               <React.Suspense fallback={<div className='text-center py-10 text-slate-400'>Loading...</div>}>
                  {!isLoading && changeLogs.length > 0 && (
                     <div className='max-w-3xl'>
                        {changeLogs.map(({ version, content, date, major }) => (
                           <div key={version}
                              className={`bg-white rounded-lg mb-4 border ${major ? ' border-indigo-400' : 'border-slate-200'}`}>
                              <h4 className='px-5 py-3 border-b border-b-gray-100 flex justify-between text-indigo-700 font-semibold'>
                                 <a href={`https://github.com/towfiqi/serpbear/releases/tag/${version}`}>
                                    {version} {major && <span className='text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded ml-2'>Major</span>}
                                 </a>
                                 <span className='text-sm text-gray-500'>
                                    <TimeAgo title={dayjs(date).format('DD-MMM-YYYY, hh:mm:ss A')} date={date} />
                                 </span>
                              </h4>
                              <div className='px-5 py-3 text-sm text-left prose prose-sm max-w-none'><Markdown>{content}</Markdown></div>
                           </div>
                        ))}
                     </div>
                  )}
                  {isLoading && <div className='text-center py-10 text-slate-400'>Loading changelog...</div>}
               </React.Suspense>
            </div>
            <Footer currentVersion={appSettings?.settings?.version ? appSettings.settings.version : ''} />
         </div>

         <CSSTransition in={showAddDomain} timeout={300} classNames="modal_anim" unmountOnExit mountOnEnter>
            <AddDomain closeModal={() => setShowAddDomain(false)} domains={domainsData?.domains || []} />
         </CSSTransition>
      </div>
   );
};

export default ChangelogPage;
