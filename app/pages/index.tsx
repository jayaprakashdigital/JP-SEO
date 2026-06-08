/* eslint-disable @next/next/no-img-element */
import React, { useMemo, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { CSSTransition } from 'react-transition-group';
import { Toaster } from 'react-hot-toast';
import Sidebar from '../components/common/Sidebar';
import TopBar from '../components/common/TopBar';
import AddDomain from '../components/domains/AddDomain';
import Footer from '../components/common/Footer';
import Icon from '../components/common/Icon';
import { useFetchDomains } from '../services/domains';
import { useFetchSettings } from '../services/settings';

const gscQuickLinks: { label: string; href: string; icon: string; desc: string }[] = [
   { label: 'Overview', href: '/gsc/', icon: 'google', desc: 'Traffic summary' },
   { label: 'Performance', href: '/gsc/performance', icon: 'search', desc: 'Queries & pages' },
   { label: 'Indexing', href: '/gsc/indexing', icon: 'tracking', desc: 'Index coverage' },
   { label: 'Core Web Vitals', href: '/gsc/core-web-vitals', icon: 'idea', desc: 'Page experience' },
   { label: 'URL Inspection', href: '/gsc/url-inspection', icon: 'research', desc: 'Inspect URLs' },
   { label: 'Sitemaps', href: '/gsc/sitemaps', icon: 'domains', desc: 'Sitemap status' },
];

const Home: NextPage = () => {
   const router = useRouter();
   const [showAddDomain, setShowAddDomain] = useState(false);
   const { data: domainsData, isLoading } = useFetchDomains(router, true);
   const { data: appSettingsData } = useFetchSettings();
   const appSettings: SettingsType = appSettingsData?.settings || {};
   const theDomains: DomainType[] = (domainsData && domainsData.domains) || [];

   const { totalKeywords, totalDomains, scIntegratedCount } = useMemo(() => {
      let kw = 0;
      let scCount = 0;
      const domains: DomainType[] = domainsData?.domains || [];
      domains.forEach((d: DomainType) => {
         kw += d?.keywordCount || 0;
         const sc = d?.search_console ? JSON.parse(d.search_console) : {};
         if (sc?.client_email && sc?.private_key) { scCount += 1; }
      });
      return { totalKeywords: kw, totalDomains: domains.length, scIntegratedCount: scCount };
   }, [domainsData]);

   const favSrc = (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;

   return (
      <div className="sb-layout">
         <Head>
            <title>JP-SEO - Dashboard</title>
         </Head>
         <Sidebar domains={theDomains} showAddModal={() => setShowAddDomain(true)} />
         <main role='main' className="sb-main">
            <TopBar domains={theDomains} showSettings={() => {}} showAddModal={() => setShowAddDomain(true)} />
             <div className="p-6 w-full">

               {/* Header */}
               <div className='mb-6 flex items-center justify-between'>
                  <div>
                     <h1 className='text-xl font-semibold text-slate-900'>Dashboard</h1>
                     <p className='text-sm text-slate-500 mt-1'>Overview of your SEO tracking</p>
                  </div>
                  <button
                     className='inline-flex items-center text-white font-semibold text-sm bg-indigo-500 hover:bg-indigo-600 rounded-md px-3 py-2'
                     onClick={() => setShowAddDomain(true)}
                  >
                     <span className='leading-none mr-1 text-lg'>+</span>
                     <i className='not-italic'>Add Domain</i>
                  </button>
               </div>

               {/* Stats row */}
               <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8'>
                  <div className='bg-white rounded-lg border border-slate-200 p-4 border-t-4 border-t-indigo-500'>
                     <div className='text-2xl font-bold text-indigo-600'>{isLoading ? '—' : totalDomains}</div>
                     <div className='text-xs text-slate-500 mt-1'>Domains</div>
                  </div>
                  <div className='bg-white rounded-lg border border-slate-200 p-4 border-t-4 border-t-purple-500'>
                     <div className='text-2xl font-bold text-purple-600'>{isLoading ? '—' : totalKeywords}</div>
                     <div className='text-xs text-slate-500 mt-1'>Keywords</div>
                  </div>
                  <div className='bg-white rounded-lg border border-slate-200 p-4 border-t-4 border-t-teal-500'>
                     <div className='text-2xl font-bold text-teal-600'>{isLoading ? '—' : scIntegratedCount}</div>
                     <div className='text-xs text-slate-500 mt-1'>SC Integrated</div>
                  </div>
                  <div className='bg-white rounded-lg border border-slate-200 p-4 border-t-4 border-t-amber-500'>
                     <div className='text-2xl font-bold text-amber-600'>9</div>
                     <div className='text-xs text-slate-500 mt-1'>GSC Panel Pages</div>
                  </div>
               </div>

               <div className='grid lg:grid-cols-2 gap-6'>
                  {/* Domains list */}
                  <div className='bg-white rounded-lg border border-slate-200 overflow-hidden'>
                     <div className='flex items-center justify-between px-4 py-3 border-b border-slate-100'>
                        <h2 className='font-semibold text-slate-800 text-sm'>Domains</h2>
                        <Link href='/domains' passHref={true}>
                           <a className='text-xs text-indigo-600 hover:text-indigo-800'>View all</a>
                        </Link>
                     </div>
                     {isLoading && (
                        <div className='p-8 text-center text-slate-400 text-sm'><Icon type='loading' size={20} /></div>
                     )}
                     {!isLoading && theDomains.length === 0 && (
                        <div className='p-8 text-center text-slate-400 text-sm'>
                           No domains yet.{' '}
                           <button className='text-indigo-600 hover:underline' onClick={() => setShowAddDomain(true)}>Add one</button>
                        </div>
                     )}
                     {theDomains.slice(0, 6).map((d) => (
                          <Link key={d.domain} href={`/domain/${d.slug}/rankings/keyword`} passHref={true}>
                           <a className='flex items-center gap-3 px-4 py-3 border-b border-slate-50
                              hover:bg-slate-50 transition-colors last:border-0'>
                              <img className='w-5 h-5' src={favSrc(d.domain)} alt={d.domain} />
                              <span className='flex-1 text-sm text-slate-800 truncate'>{d.domain}</span>
                              <span className='text-xs text-slate-400'>{d.keywordCount || 0} kw</span>
                              <Icon type='caret-right' size={14} color='#94a3b8' />
                           </a>
                        </Link>
                     ))}
                     {theDomains.length > 6 && (
                        <Link href='/domains' passHref={true}>
                           <a className='block px-4 py-2 text-xs text-center text-slate-400 hover:text-indigo-600 border-t border-slate-100'>
                              +{theDomains.length - 6} more domains
                           </a>
                        </Link>
                     )}
                  </div>

                  {/* GSC Panel quick links */}
                  <div className='bg-white rounded-lg border border-slate-200 overflow-hidden'>
                     <div className='flex items-center justify-between px-4 py-3 border-b border-slate-100'>
                        <h2 className='font-semibold text-slate-800 text-sm'>Search Console Panel</h2>
                        <Link href='/gsc/' passHref={true}>
                           <a className='text-xs text-indigo-600 hover:text-indigo-800'>Open GSC</a>
                        </Link>
                     </div>
                     <div className='grid grid-cols-2 gap-0'>
                        {gscQuickLinks.map((link, i) => (
                           <Link key={link.href} href={link.href} passHref={true}>
                              <a
                                 className={`flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors ${
                                    i < gscQuickLinks.length - 2 ? 'border-b border-slate-100' : ''
                                 } ${i % 2 === 0 ? 'border-r border-slate-100' : ''}`}
                              >
                                 <span className='w-8 h-8 rounded-md bg-indigo-50 inline-flex items-center justify-center shrink-0'>
                                    <Icon type={link.icon} size={15} color='#6366f1' />
                                 </span>
                                 <div>
                                    <div className='text-sm font-medium text-slate-800'>{link.label}</div>
                                    <div className='text-xs text-slate-400 mt-0.5'>{link.desc}</div>
                                 </div>
                              </a>
                           </Link>
                        ))}
                     </div>
                  </div>
               </div>

            </div>
            <Footer currentVersion={appSettings?.version ? appSettings.version : ''} />
         </main>

         <CSSTransition in={showAddDomain} timeout={300} classNames="modal_anim" unmountOnExit mountOnEnter>
            <AddDomain closeModal={() => setShowAddDomain(false)} domains={domainsData?.domains || []} />
         </CSSTransition>
         <Toaster position='bottom-center' containerClassName="react_toaster" />
      </div>
   );
};

export default Home;
