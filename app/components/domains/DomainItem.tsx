/* eslint-disable @next/next/no-img-element */
import TimeAgo from 'react-timeago';
import dayjs from 'dayjs';
import Link from 'next/link';
import Icon from '../common/Icon';

type DomainItemProps = {
   domain: DomainType,
   selected: boolean,
   isConsoleIntegrated: boolean,
   thumb: string,
   updateThumb: Function,
}

const DomainItem = ({ domain, selected, isConsoleIntegrated = false, updateThumb }: DomainItemProps) => {
   const { keywordsUpdated, slug, keywordCount = 0, avgPosition = 0, scVisits = 0, scImpressions = 0, scPosition = 0 } = domain;
   const compact = (val:number) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(val).replace('T', 'K');

   return (
      <Link href={`/domain/${slug}/rankings/keyword`} passHref={true}>
         <a className={`group block bg-white rounded-lg border border-slate-200 mb-4 transition-all hover:shadow-md
            ${selected ? 'border-l-4 border-l-indigo-500' : ''}`}>
            <div className='p-5'>
               {/* Header row */}
               <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3 min-w-0'>
                     <img
                        className='w-7 h-7 rounded'
                        src={`https://www.google.com/s2/favicons?domain=${domain.domain}&sz=64`}
                        alt={domain.domain}
                     />
                     <div className='min-w-0'>
                        <h3 className='font-semibold text-base text-slate-900 truncate group-hover:text-indigo-600' title={domain.domain}>
                           {domain.domain}
                        </h3>
                        {keywordsUpdated && (
                           <span className='text-slate-500 text-xs'>
                              Updated <TimeAgo title={dayjs(keywordsUpdated).format('DD-MMM-YYYY, hh:mm:ss A')} date={keywordsUpdated} />
                           </span>
                        )}
                     </div>
                  </div>
                  <button
                     className='text-slate-400 hover:text-slate-700 p-1 transition-colors opacity-0 group-hover:opacity-100'
                     title='Reload Website Screenshot'
                     onClick={(e) => { e.preventDefault(); e.stopPropagation(); updateThumb(domain.domain); }}
                  >
                     <Icon type="reload" size={14} />
                  </button>
               </div>

               {/* Divider */}
               <div className='border-t border-slate-100 my-4' />

               {/* Stats row */}
               <div className='flex flex-wrap items-center gap-x-8 gap-y-2 text-sm'>
                  <div className='flex items-center gap-2'>
                     <span className='text-slate-500'>Keywords:</span>
                     <span className='font-semibold text-slate-900'>{keywordCount}</span>
                  </div>
                  <div className='flex items-center gap-2'>
                     <span className='text-slate-500'>Avg Pos:</span>
                     <span className='font-semibold text-slate-900'>{avgPosition}</span>
                  </div>
                  {isConsoleIntegrated && (
                     <>
                        <span className='hidden lg:inline-block text-slate-200'>|</span>
                        <div className='flex items-center gap-2'>
                           <span className='text-slate-500'>Visits:</span>
                           <span className='font-semibold text-slate-900'>{compact(scVisits)}</span>
                        </div>
                        <div className='flex items-center gap-2'>
                           <span className='text-slate-500'>Impr:</span>
                           <span className='font-semibold text-slate-900'>{compact(scImpressions)}</span>
                        </div>
                        <div className='flex items-center gap-2'>
                           <span className='text-slate-500'>SC Pos:</span>
                           <span className='font-semibold text-slate-900'>{scPosition}</span>
                        </div>
                     </>
                  )}
               </div>
            </div>
         </a>
      </Link>
   );
};

export default DomainItem;
