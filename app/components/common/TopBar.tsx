/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Icon from './Icon';

const gscMenuItems = [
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

type TopbarProps = {
   showSettings: Function,
   showAddModal: Function,
   domains?: DomainType[],
}

const TopBar = ({ showSettings, showAddModal, domains = [] }: TopbarProps) => {
   const [showDrawer, setShowDrawer] = useState<boolean>(false);
   const router = useRouter();
   const isDomainsPage = router.pathname === '/domains';

   const activeSlug = useMemo(() => {
      const slug = router.query?.slug;
      return typeof slug === 'string' ? slug : '';
   }, [router.query?.slug]);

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

   const navItems = useMemo(() => {
      const slug = activeSlug;
      const kwActive = router.pathname === '/domain/[slug]/rankings/keyword';
      const ideasActive = router.pathname === '/domain/[slug]/rankings/ideas';
      return [
         { label: 'Keyword', href: slug ? `/domain/${slug}/rankings/keyword` : undefined, active: kwActive },
         { label: 'Ideas', href: slug ? `/domain/${slug}/rankings/ideas` : undefined, active: ideasActive },
      ];
   }, [activeSlug, router.pathname]);

   return (
      <div className='topbar lg:hidden'>
         {/* Mobile bar */}
         <div className='flex items-center justify-between w-full bg-white border-b border-slate-200 px-4 h-14'>
            <div className='flex items-center gap-3'>
                {!isDomainsPage && (
                  <Link href={'/domains'} passHref={true}>
                     <a className='text-slate-500 hover:text-slate-800' title='Go Back'>
                        <Icon type="caret-left" size={18} />
                     </a>
                  </Link>
               )}
               <h3 className='flex items-center gap-2 text-base font-semibold text-slate-900'>
                  <Icon type="logo" size={22} color="#6366f1" /> JP-SEO
               </h3>
            </div>
            <button className='p-2 text-slate-700' onClick={() => setShowDrawer(true)} aria-label='Open menu'>
               <Icon type="hamburger" size={22} />
            </button>
         </div>

         {/* Drawer */}
         {showDrawer && (
            <div className='fixed inset-0 z-50 flex'>
               <div className='absolute inset-0 bg-black/40' onClick={() => setShowDrawer(false)} />
               <div className='relative ml-auto w-72 max-w-[85%] h-full bg-sidebar text-slate-300 flex flex-col overflow-auto styled-scrollbar'>
                  <div className='flex items-center justify-between px-5 h-14 border-b border-slate-800'>
                     <span className='flex items-center gap-2 text-white font-semibold'>
                        <Icon type="logo" size={22} color="#6366f1" /> JP-SEO
                     </span>
                     <button className='p-1 text-slate-400' onClick={() => setShowDrawer(false)} aria-label='Close menu'>
                        <Icon type="close" size={18} color="#cbd5e1" />
                     </button>
                  </div>

                  {/* Domain links */}
                  {domains.length > 0 && (
                     <div className='border-b border-slate-800 py-2'>
                        <p className='px-4 mt-2 mb-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase'>Domains</p>
                        <Link href={'/domains'} passHref={true}>
                           <a
                              className='flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white'
                              onClick={() => setShowDrawer(false)}
                           >
                              <Icon type='domains' size={14} color='#cbd5e1' /> All Domains
                           </a>
                        </Link>
                        {domains.map((d) => (
                           <Link key={d.domain} href={`/domain/${d.slug}`} passHref={true}>
                              <a
                                 className={`flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-800 hover:text-white truncate ${
                                    activeSlug === d.slug ? 'text-white bg-slate-800' : 'text-slate-300'
                                 }`}
                                 onClick={() => setShowDrawer(false)}
                              >
                                 <img className='w-4 h-4' src={`https://www.google.com/s2/favicons?domain=${d.domain}&sz=32`} alt={d.domain} />
                                 <span className='truncate'>{d.domain}</span>
                              </a>
                           </Link>
                        ))}
                     </div>
                  )}

                  {/* Nav */}
                  <div className='border-b border-slate-800 py-2'>
                     <p className='px-4 mt-2 mb-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase'>Navigate</p>
                     <ul>
                        {navItems.map((item) => (
                           <li key={item.label}>
                              {item.href ? (
                                 <Link href={item.href} passHref={true}>
                                    <a
                                       className={`block px-4 py-2 text-sm hover:bg-slate-800 hover:text-white ${
                                          item.active ? 'text-white bg-slate-800' : 'text-slate-300'
                                       }`}
                                       onClick={() => setShowDrawer(false)}
                                    >
                                       {item.label}
                                    </a>
                                 </Link>
                              ) : (
                                 <span className='block px-4 py-2 text-sm text-slate-500 opacity-60'>{item.label}</span>
                              )}
                           </li>
                        ))}
                     </ul>
                  </div>
                  {/* GSC Panel */}
                   {activeSlug && (
                      <div className='border-b border-slate-800 py-2'>
                         <p className='px-4 mt-2 mb-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase'>GSC Panel</p>
                         <ul>
                            {gscMenuItems.map((item) => (
                               <li key={item.path}>
                                  <Link href={`/domain/${activeSlug}/gsc-panel${item.path}`} passHref={true}>
                                     <a
                                        className='block px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white'
                                        onClick={() => setShowDrawer(false)}
                                     >
                                        {item.label}
                                     </a>
                                  </Link>
                               </li>
                            ))}
                         </ul>
                      </div>
                   )}

                  {/* Actions */}
                  <div className='py-2 mt-auto'>
                     <button
                        data-testid="add_domain_mobile"
                        className='w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white'
                        onClick={() => { setShowDrawer(false); showAddModal(); }}
                     >
                        <span className='w-4 inline-flex justify-center'>+</span> Add Domain
                     </button>
                     <Link href='/settings' passHref={true}>
                        <a
                           className='w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white'
                           onClick={() => setShowDrawer(false)}
                        >
                           <Icon type='settings-alt' size={15} color='#cbd5e1' /> Settings
                        </a>
                     </Link>
                     <a
                        className='w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white'
                        href='https://docs.serpbear.com/' target="_blank" rel='noreferrer'
                     >
                        <Icon type='question' size={15} color='#cbd5e1' /> Help
                     </a>
                     <button
                        className='w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white'
                        onClick={() => { setShowDrawer(false); logoutUser(); }}
                     >
                        <Icon type='logout' size={15} color='#cbd5e1' /> Logout
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};

export default TopBar;
