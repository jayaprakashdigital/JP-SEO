import React from 'react';
import type { GscMetric } from './GscMetricToggleBar';

type Change = { change: number, dir: 'up' | 'down' | 'flat' };

type GscMetricCardsProps = {
   clicks: number,
   impressions: number,
   ctr: number,
   position: number,
   changes?: {
      clicks?: Change,
      impressions?: Change,
      ctr?: Change,
      position?: Change,
   },
   activeMetrics?: GscMetric[],
   onToggleMetric?: (metric: GscMetric) => void,
};

const METRIC_COLORS: Record<GscMetric, string> = {
   clicks: '#4285f4',
   impressions: '#0f9d58',
   ctr: '#f4b400',
   position: '#db4437',
};

const fmtNum = (n: number): string => {
   if (n >= 1_000_000) { return `${(n / 1_000_000).toFixed(1)}M`; }
   if (n >= 1_000) { return `${(n / 1_000).toFixed(1)}K`; }
   return `${Math.round(n)}`;
};

const ChangeBadge = ({ change }: { change?: Change }) => {
   if (!change || change.dir === 'flat') {
      return <span className='text-xs text-slate-400'>—</span>;
   }
   const up = change.dir === 'up';
   const color = up ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50';
   const arrow = up ? '▲' : '▼';
   return (
      <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${color}`}>
         {arrow} {Math.abs(change.change)}%
      </span>
   );
};

type CardProps = {
   metricKey: GscMetric,
   label: string,
   value: string,
   change?: Change,
   active?: boolean,
   onClick?: () => void,
};

const Card = ({ metricKey, label, value, change, active = true, onClick }: CardProps) => {
   const color = METRIC_COLORS[metricKey];
   return (
      <button
         type='button'
         onClick={onClick}
         className={[
            'text-left bg-white border rounded-lg p-4 transition-all w-full',
            active
               ? 'border-slate-200 shadow-sm'
               : 'border-slate-100 opacity-50',
            onClick ? 'cursor-pointer hover:border-slate-300' : '',
         ].join(' ')}
      >
         <div className='flex items-center justify-between'>
            <div className='flex items-center gap-1.5'>
               <span
                  className='w-2.5 h-2.5 rounded-full shrink-0'
                  style={{ backgroundColor: active ? color : '#94a3b8' }}
               />
               <span className='text-xs font-medium text-slate-500 uppercase tracking-wider'>{label}</span>
            </div>
            <ChangeBadge change={change} />
         </div>
         <div className='mt-2 text-2xl font-semibold text-slate-900'>{value}</div>
      </button>
   );
};

const GscMetricCards = ({
   clicks,
   impressions,
   ctr,
   position,
   changes = {},
   activeMetrics,
   onToggleMetric,
}: GscMetricCardsProps) => {
   const isActive = (m: GscMetric) => !activeMetrics || activeMetrics.includes(m);

   const cards: { key: GscMetric, label: string, value: string, change?: Change }[] = [
      { key: 'clicks', label: 'Total Clicks', value: fmtNum(clicks), change: changes.clicks },
      { key: 'impressions', label: 'Total Impressions', value: fmtNum(impressions), change: changes.impressions },
      { key: 'ctr', label: 'Average CTR', value: `${ctr}%`, change: changes.ctr },
      { key: 'position', label: 'Average Position', value: `${position}`, change: changes.position },
   ];

   return (
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
         {cards.map((c) => (
            <Card
               key={c.key}
               metricKey={c.key}
               label={c.label}
               value={c.value}
               change={c.change}
               active={isActive(c.key)}
               onClick={onToggleMetric ? () => onToggleMetric(c.key) : undefined}
            />
         ))}
      </div>
   );
};

export default GscMetricCards;
