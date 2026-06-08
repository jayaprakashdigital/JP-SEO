import React from 'react';

type Props = {
   siteUrl?: string,
   loading?: boolean,
};

const GscPropertyHeader = ({ siteUrl, loading }: Props) => {
   if (loading) {
      return (
         <div className='flex items-center gap-2 px-4 py-2 bg-white border-b border-slate-200'>
            <div className='w-4 h-4 rounded-full bg-slate-200 animate-pulse' />
            <div className='w-48 h-3 bg-slate-200 rounded animate-pulse' />
         </div>
      );
   }

   if (!siteUrl) { return null; }

   const display = siteUrl.replace(/^sc-domain:/, '');
   const isDomainProperty = siteUrl.startsWith('sc-domain:');

   return (
      <div className='flex items-center gap-2 px-4 py-2 bg-white border-b border-slate-200 text-sm text-slate-600'>
         <svg className='w-4 h-4 text-slate-400 shrink-0' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
            <path
               strokeLinecap='round'
               strokeLinejoin='round'
               strokeWidth={2}
               // eslint-disable-next-line max-len
               d='M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9'
            />
         </svg>
         <span className='font-medium'>{display}</span>
         {isDomainProperty && (
            <span className='ml-1 px-1.5 py-0.5 text-xs bg-blue-50 text-blue-600 rounded font-mono'>Domain</span>
         )}
      </div>
   );
};

export default GscPropertyHeader;
