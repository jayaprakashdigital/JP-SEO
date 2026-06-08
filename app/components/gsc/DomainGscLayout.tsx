import React, { ReactNode, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { CSSTransition } from 'react-transition-group';
import Sidebar from '../common/Sidebar';
import TopBar from '../common/TopBar';
import Footer from '../common/Footer';
import AddDomain from '../domains/AddDomain';
import Settings from '../settings/Settings';
import DomainGscSubNav from './DomainGscSubNav';
import { useFetchDomains } from '../../services/domains';
import { useFetchSettings } from '../../services/settings';

type Props = {
   children: ReactNode,
   title: string,
};

const DomainGscLayout = ({ children, title }: Props) => {
   const router = useRouter();
   const slug = (router.query.slug as string) || '';
   const [showAddDomain, setShowAddDomain] = useState(false);
   const [showSettings, setShowSettings] = useState(false);
   const { data: appSettings } = useFetchSettings();
   const { data: domainsData } = useFetchDomains(router);
   const theDomains: DomainType[] = (domainsData && domainsData.domains) || [];
   const activeDomain = theDomains.find((d) => d.slug === slug);
   const domainName = activeDomain ? activeDomain.domain : slug.replace(/-/g, '.');

   return (
      <div className="sb-layout">
         <Head>
            <title>{`${title} — ${domainName} - JP-SEO`}</title>
         </Head>
         <Sidebar
            domains={theDomains}
            showAddModal={() => setShowAddDomain(true)}
            showSettings={() => setShowSettings(true)}
         />
         <div className="sb-main">
            <TopBar domains={theDomains} showSettings={() => setShowSettings(true)} showAddModal={() => setShowAddDomain(true)} />
            <div className="p-6 max-w-7xl w-full mx-auto">
               {slug && (
                  <DomainGscSubNav slug={slug} domain={domainName} />
               )}
               {children}
            </div>
            <Footer currentVersion={appSettings?.settings?.version ? appSettings.settings.version : ''} />
         </div>

         <CSSTransition in={showAddDomain} timeout={300} classNames="modal_anim" unmountOnEnter mountOnEnter>
            <AddDomain closeModal={() => setShowAddDomain(false)} domains={theDomains} />
         </CSSTransition>
         <CSSTransition in={showSettings} timeout={300} classNames="settings_anim" unmountOnEnter mountOnEnter>
            <Settings closeSettings={() => setShowSettings(false)} />
         </CSSTransition>
      </div>
   );
};

export default DomainGscLayout;
