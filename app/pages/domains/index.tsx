import React, { useEffect, useMemo, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { CSSTransition } from 'react-transition-group';
import toast, { Toaster } from 'react-hot-toast';
import TopBar from '../../components/common/TopBar';
import Sidebar from '../../components/common/Sidebar';
import AddDomain from '../../components/domains/AddDomain';
import Settings from '../../components/settings/Settings';
import { useCheckMigrationStatus, useFetchSettings } from '../../services/settings';
import { fetchDomainScreenshot, useFetchDomains } from '../../services/domains';
import DomainItem from '../../components/domains/DomainItem';
import Icon from '../../components/common/Icon';
import Footer from '../../components/common/Footer';
import { useDomain } from '../../context/ProjectContext';

type thumbImages = { [domain:string] : string }

const Domains: NextPage = () => {
   const router = useRouter();
   const { selectedDomain } = useDomain();
   const [showSettings, setShowSettings] = useState(false);
   const [showAddDomain, setShowAddDomain] = useState(false);
   const [domainThumbs, setDomainThumbs] = useState<thumbImages>({});
   const { data: appSettingsData, isLoading: isAppSettingsLoading } = useFetchSettings();
   const { data: domainsData, isLoading } = useFetchDomains(router, true);
   const { data: migrationStatus } = useCheckMigrationStatus();

   const appSettings:SettingsType = appSettingsData?.settings || {};
   const { scraper_type = '' } = appSettings;

   const theDomains: DomainType[] = useMemo(() => {
      return (domainsData && domainsData.domains) || [];
   }, [domainsData]);

   const allDomains: DomainType[] = (domainsData && domainsData.domains) || [];

   const totalKeywords = useMemo(() => {
      let keywords = 0;
      theDomains.forEach((domain:DomainType) => {
         keywords += domain?.keywordCount || 0;
      });
      return keywords;
   }, [theDomains]);

   const domainSCAPiObj = useMemo(() => {
      const domainsSCAPI:{ [ID:string] : boolean } = {};
      theDomains.forEach((domain:DomainType) => {
         const domainSc = domain?.search_console ? JSON.parse(domain.search_console) : {};
         domainsSCAPI[domain.ID] = domainSc.client_email && domainSc.private_key;
      });
      return domainsSCAPI;
   }, [theDomains]);

   useEffect(() => {
      if (theDomains.length > 0 && appSettings.screenshot_key) {
         theDomains.forEach(async (domain:DomainType) => {
            if (domain.domain) {
               const domainThumb = await fetchDomainScreenshot(domain.domain, appSettings.screenshot_key || '');
               if (domainThumb) {
                  setDomainThumbs((currentThumbs) => ({ ...currentThumbs, [domain.domain]: domainThumb }));
               }
            }
         });
      }
   }, [theDomains, appSettings.screenshot_key]);

   const manuallyUpdateThumb = async (domain: string) => {
      if (domain && appSettings.screenshot_key) {
         const domainThumb = await fetchDomainScreenshot(domain, appSettings.screenshot_key, true);
         if (domainThumb) {
            toast(`${domain} Screenshot Updated Successfully!`, { icon: '✔️' });
            setDomainThumbs((currentThumbs) => ({ ...currentThumbs, [domain]: domainThumb }));
         } else {
            toast(`Failed to Fetch ${domain} Screenshot!`, { icon: '⚠️' });
         }
      }
   };

   return (
      <div data-testid="domains" className="sb-layout">
         <Head>
            <title>Domains - JP-SEO</title>
         </Head>
         <Sidebar
            domains={theDomains}
            showAddModal={() => setShowAddDomain(true)}
            showSettings={() => setShowSettings(true)}
         />
         <div className="sb-main">
            <TopBar domains={theDomains} showSettings={() => setShowSettings(true)} showAddModal={() => setShowAddDomain(true)} />
            {((!scraper_type || (scraper_type === 'none')) && !isAppSettingsLoading) && (
                  <div className=' p-3 bg-red-600 text-white text-sm text-center'>
                     A Scrapper/Proxy has not been set up Yet. Open Settings to set it up and start using the app.
                  </div>
            )}
            {migrationStatus?.hasMigrations && (
                  <div className=' p-3 bg-black text-white text-sm text-center'>
                     You need to Update your database. Stop Serpbear and run this command to update your database:
                     <code className=' bg-gray-700 px-2 py-0 ml-1'>npm run db:migrate</code>
                  </div>
            )}

             <div className="p-6 w-full">
               <div className='flex justify-between mb-4 items-center'>
                  <div>
                     <div className='flex items-center gap-3'>
                        <h1 className='text-xl font-semibold text-slate-900'>Domains</h1>
                     </div>
                     <div className=' text-sm text-slate-500 mt-1'>
                        {theDomains.length} Domains <span className=' text-slate-300 ml-1 mr-1'>|</span> {totalKeywords} keywords
                     </div>
                  </div>
                  <div>
                     <button
                     data-testid="addDomainButton"
                     className={'inline-flex items-center text-white font-semibold text-sm bg-indigo-500 hover:bg-indigo-600 rounded-md px-3 py-2'}
                     onClick={() => setShowAddDomain(true)}>
                        <span className='leading-none mr-1 text-lg'>+</span>
                        <i className=' not-italic'>Add Domain</i>
                     </button>
                  </div>
               </div>
               <div className='flex w-full flex-col mb-8'>
                  {theDomains.map((domain:DomainType) => {
                     return <DomainItem
                              key={domain.ID}
                              domain={domain}
                              selected={false}
                              isConsoleIntegrated={!!(appSettings && appSettings.search_console_integrated) || !!domainSCAPiObj[domain.ID] }
                              thumb={domainThumbs[domain.domain]}
                              updateThumb={manuallyUpdateThumb}
                              />;
                  })}
                  {isLoading && (
                     <div className='mt-4 p-5 py-12 rounded-lg border border-slate-200 text-center bg-white text-sm text-slate-500'>
                        <Icon type="loading" /> Loading Domains...
                     </div>
                  )}
                  {!isLoading && theDomains.length === 0 && (
                     <div className='mt-4 p-5 py-12 rounded-lg border border-slate-200 text-center bg-white text-sm text-slate-500'>
                        No Domains Found. Add a Domain to get started!
                     </div>
                  )}
               </div>
            </div>

            <Footer currentVersion={appSettings?.version ? appSettings.version : ''} />
         </div>

         <CSSTransition in={showAddDomain} timeout={300} classNames="modal_anim" unmountOnExit mountOnEnter>
            <AddDomain
               closeModal={() => setShowAddDomain(false)}
               domains={allDomains}
            />
         </CSSTransition>
         <CSSTransition in={showSettings} timeout={300} classNames="settings_anim" unmountOnExit mountOnEnter>
             <Settings closeSettings={() => setShowSettings(false)} />
         </CSSTransition>
         <Toaster position='bottom-center' containerClassName="react_toaster" />
      </div>
   );
};

export default Domains;
