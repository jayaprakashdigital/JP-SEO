import React, { ReactNode, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { CSSTransition } from 'react-transition-group';
import Sidebar from '../common/Sidebar';
import TopBar from '../common/TopBar';
import Footer from '../common/Footer';
import AddDomain from '../domains/AddDomain';
import Settings from '../settings/Settings';
import { useFetchDomains } from '../../services/domains';
import { useFetchSettings } from '../../services/settings';

type GscPageLayoutProps = {
   children: ReactNode,
   title: string,
};

const GscPageLayout = ({ children, title }: GscPageLayoutProps) => {
   const router = useRouter();
   const [showAddDomain, setShowAddDomain] = useState(false);
   const [showSettings, setShowSettings] = useState(false);
   const { data: appSettings } = useFetchSettings();
   const { data: domainsData } = useFetchDomains(router);
   const theDomains: DomainType[] = (domainsData && domainsData.domains) || [];

   return (
      <div className="sb-layout">
         <Head>
            <title>{`${title} - JP-SEO`}</title>
         </Head>
         <Sidebar
            domains={theDomains}
            showAddModal={() => setShowAddDomain(true)}
            showSettings={() => setShowSettings(true)}
         />
         <div className="sb-main">
            <TopBar domains={theDomains} showSettings={() => setShowSettings(true)} showAddModal={() => setShowAddDomain(true)} />
            <div className="p-6 max-w-7xl w-full mx-auto">
               {children}
            </div>
            <Footer currentVersion={appSettings?.settings?.version ? appSettings.settings.version : ''} />
         </div>

         <CSSTransition in={showAddDomain} timeout={300} classNames="modal_anim" unmountOnExit mountOnEnter>
            <AddDomain closeModal={() => setShowAddDomain(false)} domains={theDomains} />
         </CSSTransition>
         <CSSTransition in={showSettings} timeout={300} classNames="settings_anim" unmountOnExit mountOnEnter>
            <Settings closeSettings={() => setShowSettings(false)} />
         </CSSTransition>
      </div>
   );
};

export default GscPageLayout;
