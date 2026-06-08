/* eslint-disable @next/next/no-img-element */
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import Icon from './Icon';
import { useDomain } from '../../context/ProjectContext';

const gscPanelTabs = [
   { label: 'Overview', path: '/overview' },
   { label: 'Performance', path: '/performance' },
   { label: 'Indexing', path: '/indexing' },
   { label: 'Sitemaps', path: '/sitemaps' },
   { label: 'URL Inspection', path: '/url-inspection' },
   { label: 'Core Web Vitals', path: '/core-web-vitals' },
   { label: 'Discover', path: '/discover' },
   { label: 'Links', path: '/links' },
   { label: 'Search Appearance', path: '/search-appearance' },
];

type SidebarProps = {
   domains: DomainType[],
   showAddModal: Function,
   showSettings?: Function,
   showDomainSettings?: Function,
}

type NavItem = {
   label: string,
   icon: React.ReactNode,
   href?: string,
   match?: (path:string) => boolean,
}

const navIcon = (node:React.ReactNode) => <span className='w-5 inline-flex justify-center'>{node}</span>;

const Sidebar = ({ domains, showAddModal, showSettings, showDomainSettings }: SidebarProps) => {
   const router = useRouter();
   const { selectedDomain, setSelectedDomain } = useDomain();
   const [showDomainDropdown, setShowDomainDropdown] = useState(false);
   const [showProfile, setShowProfile] = useState(false);
   const [showGscPanel, setShowGscPanel] = useState(true);

   const activeSlug = useMemo(() => {
      const slug = router.query?.slug;
      if (typeof slug === 'string') { return slug; }
      return '';
   }, [router.query?.slug]);

   const activeDomain = useMemo(() => {
      if (!activeSlug) { return null; }
      return domains.find((d) => d.slug === activeSlug) || null;
   }, [domains, activeSlug]);

   const hasDomainContext = !!activeSlug;

   const logoutUser = async () => {
      try {
         const fetchOpts = { method: 'POST', headers: new Headers({ 'Content-Type': 'application/json', Accept: 'application/json' }) };
         const res = await fetch(`${window.location.origin}/api/logout`, fetchOpts).then((result) => result.json());
         if (!res.success) {
            toast(res.error, { icon: '⚠️' });
         } else {
            router.push('/login');
         }
      } catch (fetchError) {
         toast('Could not logout, The Server is not responsive.', { icon: '⚠️' });
      }
   };

   const sections: { label: string, items: NavItem[] }[] = useMemo(() => {
      const slug = activeSlug && activeSlug !== 'research' ? activeSlug : '';
      return [
         {
            label: 'Rankings',
            items: [
                {
                   label: 'Keyword',
                   icon: <Icon type='tracking' size={16} />,
                   href: slug ? `/domain/${slug}/rankings/keyword` : undefined,
                   match: (p) => p === '/domain/[slug]/rankings/keyword',
                },
                {
                   label: 'Ideas',
                   icon: <Icon type='idea' size={16} />,
                   href: slug ? `/domain/${slug}/rankings/ideas` : undefined,
                   match: (p) => p === '/domain/[slug]/rankings/ideas',
                },
            ],
         },
         {
            label: 'Search Console',
            items: [
               {
                  label: 'Dashboard',
                  icon: <Icon type='google' size={15} />,
                  href: slug ? `/domain/${slug}/search-console/dashboard` : undefined,
                  match: (p) => p === '/domain/[slug]/search-console/dashboard',
               },
               {
                  label: 'Performance',
                  icon: <Icon type='search' size={15} />,
                  href: slug ? `/domain/${slug}/search-console/performance` : undefined,
                  match: (p) => p === '/domain/[slug]/search-console/performance',
               },
            ],
         },
      ];
   }, [activeSlug]);

   const gscPanelSection = useMemo(() => {
      const slug = activeSlug && activeSlug !== 'research' ? activeSlug : '';
      return slug ? gscPanelTabs.map((tab) => ({
         ...tab,
         href: `/domain/${slug}/gsc-panel${tab.path}`,
         match: (p: string) => p === `/domain/[slug]/gsc-panel${tab.path}`,
      })) : [];
   }, [activeSlug]);

   const sectionLabelStyle = 'px-4 mt-5 mb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase';
   const footerBtn = 'w-full flex items-center gap-3 mx-2 px-3 py-2 rounded-md text-sm text-slate-300 hover:bg-slate-800 hover:text-white';
   const dropItem = 'flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-700 hover:text-white';
   const favSrc = (d:string) => `https://www.google.com/s2/favicons?domain=${d}&sz=32`;

   const renderNavItem = (item: NavItem) => {
      const isActive = item.match ? item.match(router.pathname) : false;
      const baseClasses = `group flex items-center gap-3 mx-2 px-3 py-2 rounded-md text-sm transition-colors ${
         isActive ? 'bg-slate-800 text-white font-medium' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`;
      const accent = (
         <span className={`absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r ${isActive ? 'bg-indigo-500' : 'bg-transparent'}`} />
      );
      if (item.href) {
         return (
            <li key={item.label} className='relative'>
               {accent}
               <Link href={item.href} passHref={true}>
                  <a className={baseClasses}>
                     {navIcon(item.icon)}
                     <span className='truncate'>{item.label}</span>
                  </a>
               </Link>
            </li>
         );
      }
      return (
         <li key={item.label} className='relative'>
            {accent}
            <span className={`${baseClasses} cursor-default opacity-60`}>
               {navIcon(item.icon)}
               <span className='truncate'>{item.label}</span>
            </span>
         </li>
      );
   };

   return (
   <>
      <aside
         className='sidebar hidden lg:flex lg:flex-col w-[240px] shrink-0 bg-sidebar text-slate-300 h-screen overflow-y-auto'
         data-testid="sidebar"
      >
         {/* Brand */}
          <Link href='/' passHref={true}>
             <a className='flex items-center gap-2 px-5 h-16 border-b border-slate-800 hover:bg-slate-800/50 transition-colors'>
                <Icon type="logo" size={26} color="#6366f1" />
                <div className='flex-1 min-w-0'>
                   <span className='text-white font-semibold text-base'>JP-SEO</span>
                </div>
             </a>
          </Link>

         {/* Domain selector */}
         <div className='px-3 py-3 border-b border-slate-800 relative'>
            <button
               className={'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-slate-800 '
                  + 'text-sm text-white hover:bg-slate-700'}
               onClick={() => setShowDomainDropdown(!showDomainDropdown)}
            >
               <span className='flex items-center gap-2 truncate'>
                  {activeDomain ? (
                     <img className='w-4 h-4' src={favSrc(activeDomain.domain)} alt={activeDomain.domain} />
                  ) : (
                     <Icon type='domains' size={15} color='#cbd5e1' />
                  )}
                  <span className='truncate'>{activeDomain ? activeDomain.domain : 'All Domains'}</span>
               </span>
               <Icon type='caret-down' size={14} color='#94a3b8' />
            </button>
            {showDomainDropdown && (
               <div className={'absolute left-3 right-3 mt-1 z-50 bg-slate-800 border border-slate-700 rounded-md '
                  + 'shadow-lg max-h-72 overflow-auto styled-scrollbar py-1'}>
                  <Link href={'/domains'} passHref={true}>
                     <a
                        className={`${dropItem} text-slate-300`}
                        onClick={() => setShowDomainDropdown(false)}
                     >
                        <Icon type='domains' size={14} color='#cbd5e1' /> All Domains
                     </a>
                  </Link>
                  {domains.map((d) => (
                       <Link key={d.domain} href={`/domain/${d.slug}/rankings/keyword`} passHref={true}>
                        <a
                           className={`${dropItem} truncate ${
                              activeDomain && activeDomain.slug === d.slug ? 'text-white bg-slate-700' : 'text-slate-300'
                           }`}
                           onClick={() => { setSelectedDomain(d.slug); setShowDomainDropdown(false); }}
                        >
                           <img className='w-4 h-4' src={favSrc(d.domain)} alt={d.domain} />
                           <span className='truncate'>{d.domain}</span>
                        </a>
                     </Link>
                  ))}
               </div>
            )}
         </div>

          {/* Nav */}
          <nav className='flex-1 overflow-auto styled-scrollbar py-2'>
             {sections.map((section) => (
                <div key={section.label}>
                   <p className={sectionLabelStyle}>{section.label}</p>
                   <ul>
                      {section.items.map((item) => renderNavItem(item))}
                   </ul>
                </div>
             ))}
              {gscPanelSection.length > 0 && (
                 <div>
                    <button
                       onClick={() => setShowGscPanel(!showGscPanel)}
                       className={'w-full flex items-center justify-between px-4 mt-5 mb-2 text-[10px] '
                          + 'font-semibold tracking-wider text-slate-500 uppercase hover:text-slate-300'}
                    >
                       <span>GSC Panel</span>
                       <Icon type={showGscPanel ? 'caret-up' : 'caret-down'} size={10} color='#94a3b8' />
                    </button>
                    {showGscPanel && (
                       <ul>
                          {gscPanelSection.map((item) => (
                             <li key={item.label} className='relative'>
                                {item.match?.(router.pathname) && (
                                   <span className='absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-indigo-500' />
                                )}
                                <Link href={item.href} passHref={true}>
                                    <a className={`group flex items-center gap-3 mx-2 px-3 py-2 rounded-md text-sm transition-colors ${
                                       item.match?.(router.pathname)
                                          ? 'bg-slate-800 text-white font-medium'
                                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                    }`}>
                                      <span className='w-1.5 h-1.5 rounded-full shrink-0' />
                                      <span className='truncate'>{item.label}</span>
                                   </a>
                                </Link>
                             </li>
                          ))}
                       </ul>
                    )}
                 </div>
              )}
          </nav>

          {/* Profile */}
          <div className='border-t border-slate-800'>
             <button
                onClick={() => setShowProfile(!showProfile)}
                className={'w-full flex items-center justify-between gap-2 px-4 py-3 text-sm '
                   + 'text-slate-300 hover:bg-slate-800 hover:text-white transition-colors'}
             >
                <span className='flex items-center gap-3'>
                   <span className='w-5 inline-flex justify-center'><Icon type='user' size={16} /></span>
                   <span>Profile</span>
                </span>
                <Icon type={showProfile ? 'caret-up' : 'caret-down'} size={12} color='#94a3b8' />
             </button>
             {showProfile && (
                <div className='pb-3'>
                   <button
                      data-testid="add_domain"
                      onClick={() => showAddModal(true)}
                      className={footerBtn}
                   >
                      <span className='w-5 inline-flex justify-center'><Icon type='domains' size={14} /></span>
                      <span>Add Domain</span>
                   </button>
                   {hasDomainContext && showDomainSettings && (
                      <button
                         onClick={() => showDomainSettings(true)}
                         className={footerBtn}
                      >
                         <span className='w-5 inline-flex justify-center'><Icon type='settings' size={15} /></span>
                         <span>Domain Settings</span>
                      </button>
                   )}
                    <Link href='/settings' passHref={true}>
                       <a className={footerBtn}>
                          <span className='w-5 inline-flex justify-center'><Icon type='settings-alt' size={16} /></span>
                          <span>Settings</span>
                       </a>
                    </Link>
                    <Link href='/changelog' passHref={true}>
                       <a className={footerBtn}>
                          <span className='w-5 inline-flex justify-center'><Icon type='clock' size={15} /></span>
                          <span>Changelog</span>
                       </a>
                    </Link>
                    <button
                      onClick={() => logoutUser()}
                      className={footerBtn}
                   >
                      <span className='w-5 inline-flex justify-center'><Icon type='logout' size={16} /></span>
                      <span>Logout</span>
                   </button>
                </div>
             )}
          </div>
      </aside>

    </>
    );
 };

export default Sidebar;
