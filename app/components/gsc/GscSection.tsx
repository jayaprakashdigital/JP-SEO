import React, { ReactNode } from 'react';

type GscSectionProps = {
   title?: string,
   right?: ReactNode,
   children: ReactNode,
   className?: string,
};

const GscSection = ({ title, right, children, className = '' }: GscSectionProps) => (
   <div className={`bg-white border border-slate-200 rounded-lg p-4 ${className}`}>
      {(title || right) && (
         <div className='flex items-center justify-between mb-3'>
            {title && <h3 className='text-sm font-semibold text-slate-800'>{title}</h3>}
            {right}
         </div>
      )}
      {children}
   </div>
);

export const GscSkeleton = ({ lines = 5 }: { lines?: number }) => (
   <div className='animate-pulse space-y-3'>
      {Array.from({ length: lines }).map((_, i) => (
         <div key={i} className='h-4 bg-slate-100 rounded w-full' />
      ))}
   </div>
);

export const GscPageHeading = ({ title, subtitle }: { title: string, subtitle?: string }) => (
   <div className='mb-5'>
      <h1 className='text-xl font-semibold text-slate-900'>{title}</h1>
      {subtitle && <p className='text-sm text-slate-500 mt-0.5'>{subtitle}</p>}
   </div>
);

export default GscSection;
