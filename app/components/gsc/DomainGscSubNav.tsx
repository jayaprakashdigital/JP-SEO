import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

const TABS = [
   { label: 'Overview', path: '' },
   { label: 'Performance', path: '/performance' },
   { label: 'Discover', path: '/discover' },
   { label: 'Indexing', path: '/indexing' },
   { label: 'Sitemaps', path: '/sitemaps' },
   { label: 'Links', path: '/links' },
   { label: 'Search Appearance', path: '/search-appearance' },
   { label: 'URL Inspection', path: '/url-inspection' },
   { label: 'Core Web Vitals', path: '/core-web-vitals' },
];

type Props = { slug: string, domain: string };

const DomainGscSubNav = ({ slug, domain }: Props) => {
   const router = useRouter();
   const base = `/domain/${slug}/gsc-panel`;

   const isActive = (path: string) => {
      if (path === '') {
         return router.pathname === '/domain/[slug]/gsc-panel';
      }
      return router.pathname === `/domain/[slug]/gsc-panel${path}`;
   };

   const tabClass = (active: boolean) => `inline-flex items-center px-3 py-2 text-sm whitespace-nowrap rounded-t-md border-b-2 transition-colors ${
      active
         ? 'border-indigo-500 text-indigo-600 font-semibold bg-indigo-50'
         : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
   }`;

   return (
      <div className='mb-6'>
         <div className='flex items-center gap-1 text-xs text-slate-400 mb-3'>
            <span>Search Console</span>
            <span>›</span>
            <span className='text-slate-600 font-medium'>{domain}</span>
         </div>
         <div className='border-b border-slate-200'>
            <nav className='flex overflow-x-auto styled-scrollbar gap-1 -mb-px'>
               {TABS.map((tab) => (
                  <Link key={tab.label} href={`${base}${tab.path}`} passHref>
                     <a className={tabClass(isActive(tab.path))}>{tab.label}</a>
                  </Link>
               ))}
            </nav>
         </div>
      </div>
   );
};

export default DomainGscSubNav;
