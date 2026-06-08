import React from 'react';

export type GscMetric = 'clicks' | 'impressions' | 'ctr' | 'position';

type MetricConfig = {
   key: GscMetric,
   label: string,
   color: string,
   format: (v: number) => string,
};

const METRICS: MetricConfig[] = [
   { key: 'clicks', label: 'Total clicks', color: '#4285f4', format: (v) => v.toLocaleString() },
   { key: 'impressions', label: 'Total impressions', color: '#0f9d58', format: (v) => v.toLocaleString() },
   { key: 'ctr', label: 'Average CTR', color: '#f4b400', format: (v) => `${(v * 100).toFixed(1)}%` },
   { key: 'position', label: 'Average position', color: '#db4437', format: (v) => v.toFixed(1) },
];

type Props = {
   active: GscMetric[],
   totals?: Partial<Record<GscMetric, number>>,
   onChange: (metrics: GscMetric[]) => void,
};

const GscMetricToggleBar = ({ active, totals = {}, onChange }: Props) => {
   const toggle = (key: GscMetric) => {
      if (active.includes(key)) {
         if (active.length === 1) { return; }
         onChange(active.filter((m) => m !== key));
      } else {
         onChange([...active, key]);
      }
   };

   return (
      <div className='flex gap-0 border border-slate-200 rounded-lg overflow-hidden bg-white'>
         {METRICS.map((m, idx) => {
            const isActive = active.includes(m.key);
            const val = totals[m.key];
            return (
               <button
                  key={m.key}
                  type='button'
                  onClick={() => toggle(m.key)}
                  className={[
                     'flex-1 px-4 py-3 text-left transition-colors',
                     idx > 0 ? 'border-l border-slate-200' : '',
                     isActive ? 'bg-white' : 'bg-slate-50 opacity-60',
                  ].join(' ')}
               >
                  <div className='flex items-center gap-1.5 mb-0.5'>
                     <span
                        className='w-2.5 h-2.5 rounded-full shrink-0'
                        style={{ backgroundColor: isActive ? m.color : '#94a3b8' }}
                     />
                     <span className='text-xs text-slate-500 truncate'>{m.label}</span>
                  </div>
                  <div className='text-lg font-semibold text-slate-800 tabular-nums'>
                     {val !== undefined ? m.format(val) : '—'}
                  </div>
               </button>
            );
         })}
      </div>
   );
};

export default GscMetricToggleBar;
