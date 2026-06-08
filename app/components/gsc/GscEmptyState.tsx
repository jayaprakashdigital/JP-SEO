import React from 'react';

type Props = {
   title?: string,
   message?: string,
};

const GscEmptyState = ({ title = 'No data available', message }: Props) => (
   <div className='bg-white border border-slate-200 rounded-lg p-8 text-center'>
      <div className='inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 mb-3'>
         <svg className='w-6 h-6 text-slate-400' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
            <path
               strokeLinecap='round'
               strokeLinejoin='round'
               strokeWidth={1.5}
               d='M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
            />
         </svg>
      </div>
      <h3 className='text-sm font-semibold text-slate-700 mb-1'>{title}</h3>
      {message && <p className='text-sm text-slate-500'>{message}</p>}
   </div>
);

export default GscEmptyState;
