import React, { useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Toaster } from 'react-hot-toast';
import { CSSTransition } from 'react-transition-group';
import Sidebar from '../../components/common/Sidebar';
import TopBar from '../../components/common/TopBar';
import Settings from '../../components/settings/Settings';
import AddDomain from '../../components/domains/AddDomain';
import Footer from '../../components/common/Footer';
import { useFetchDomains } from '../../services/domains';
import { useFetchSettings } from '../../services/settings';

const SettingsPage: NextPage = () => {
   const router = useRouter();
   const [showAddDomain, setShowAddDomain] = useState(false);
   const { data: domainsData } = useFetchDomains(router);
   const { data: appSettings } = useFetchSettings();
   const theDomains: DomainType[] = (domainsData && domainsData.domains) || [];

   return (
      <div className="sb-layout">
         <Head>
            <title>Settings - JP-SEO</title>
         </Head>
         <Sidebar
            domains={theDomains}
            showAddModal={() => setShowAddDomain(true)}
         />
         <div className="sb-main">
            <TopBar domains={theDomains} showSettings={() => {}} showAddModal={() => setShowAddDomain(true)} />
             <div className="p-6 w-full">
               <div className='mb-6'>
                  <h1 className='text-xl font-semibold text-slate-900'>Settings</h1>
                  <p className='text-sm text-slate-500 mt-1'>Configure scraper, notifications, and integrations</p>
               </div>
               <Settings closeSettings={() => router.push('/domains')} isPage={true} />
            </div>
            <Footer currentVersion={appSettings?.settings?.version ? appSettings.settings.version : ''} />
         </div>

         <CSSTransition in={showAddDomain} timeout={300} classNames="modal_anim" unmountOnExit mountOnEnter>
            <AddDomain closeModal={() => setShowAddDomain(false)} domains={domainsData?.domains || []} />
         </CSSTransition>
         <Toaster position='bottom-center' containerClassName="react_toaster" />
      </div>
   );
};

export default SettingsPage;
