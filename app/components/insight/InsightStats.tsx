import React, { useMemo } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formattedNum } from '../../utils/client/helpers';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

type InsightStatsProps = {
   stats: SearchAnalyticsStat[],
   totalKeywords: number,
   totalCountries: number,
   totalPages: number,
}

const InsightStats = ({ stats = [], totalKeywords = 0, totalPages = 0 }:InsightStatsProps) => {
    const totalStat = useMemo(() => {
      const totals = stats.reduce((acc, item) => {
          return {
            impressions: item.impressions + acc.impressions,
            clicks: item.clicks + acc.clicks,
            position: item.position + acc.position,
          };
      }, { impressions: 0, clicks: 0, position: 0 });

      return {
          ...totals,
          ctr: totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0,
      };
    }, [stats]);

   const chartData = useMemo(() => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const chartSeries: {[key:string]: number[]} = { clicks: [], impressions: [], position: [], ctr: [] };
      stats.forEach((item) => {
         chartSeries.clicks.push(item.clicks);
         chartSeries.impressions.push(item.impressions);
         chartSeries.position.push(item.position);
         chartSeries.ctr.push(item.ctr);
      });
      return {
         labels: stats && stats.length > 0 ? stats.map((item) => `${new Date(item.date).getDate()}-${months[new Date(item.date).getMonth()]}`) : [],
         series: chartSeries };
   }, [stats]);

   const renderChart = () => {
      // Doc: https://www.chartjs.org/docs/latest/samples/line/multi-axis.html
      const chartOptions = {
         responsive: true,
         maintainAspectRatio: false,
         animation: false as const,
         interaction: {
            mode: 'index' as const,
            intersect: false,
          },
         scales: {
            x: {
               grid: {
                  display: false,
                  drawOnChartArea: false,
                },
            },
            y: {
               grid: {
                  color: '#eef1f6',
               },
               border: { display: false },
            },
            y1: {
               display: true,
               position: 'right' as const,
               grid: {
                 drawOnChartArea: false,
               },
               border: { display: false },
             },
         },
         plugins: {
            legend: {
                display: true,
                position: 'top' as const,
                align: 'end' as const,
                labels: { boxWidth: 12, boxHeight: 12, usePointStyle: true, pointStyle: 'circle' as const, font: { size: 12 } },
            },
        },
      };
      const { clicks, impressions } = chartData.series || {};
      const lineBase = { tension: 0.3, fill: true, pointRadius: 0, borderWidth: 2 };
      const dataSet = [
         { label: 'Clicks', data: clicks, borderColor: '#6366f1', backgroundColor: 'rgba(99, 102, 241, 0.1)', yAxisID: 'y', ...lineBase },
         { label: 'Impressions', data: impressions, borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.08)', yAxisID: 'y1', ...lineBase },
      ];
      return <Line datasetIdKey={'xxx'} options={chartOptions} data={{ labels: chartData.labels, datasets: dataSet }} />;
   };

   const avgPosition = totalStat.position ? Math.round(totalStat.position / stats.length) : 0;
   const compact = (val:number) => new Intl.NumberFormat(
      'en-US',
      { notation: 'compact', compactDisplay: 'short' },
   ).format(val || 0).replace('T', 'K');
   const ctrVal = `${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(totalStat.ctr || 0)}%`;

   const cards = [
      { label: 'Clicks', value: compact(totalStat.clicks || 0), color: '#6366f1', title: `${formattedNum(totalStat.clicks || 0)} Clicks` },
      {
         label: 'Impressions',
         value: compact(totalStat.impressions || 0),
         color: '#8b5cf6',
         title: `${formattedNum(totalStat.impressions || 0)} Impressions`,
      },
      { label: 'CTR', value: ctrVal, color: '#0891b2' },
      { label: 'Avg Position', value: `${avgPosition}`, color: '#f59e0b' },
      { label: 'Keywords', value: formattedNum(totalKeywords), color: '#64748b' },
      { label: 'Pages', value: formattedNum(totalPages), color: '#64748b' },
   ];

   return (
      <div className='py-6'>
         <div className='grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6 mb-6'>
            {cards.map((card) => (
               <div
                  key={card.label}
                  className='bg-white border border-slate-200 rounded-lg p-4 border-t-4 shadow-sm'
                  style={{ borderTopColor: card.color }}
                  title={card.title}
               >
                  <span className='block text-[11px] font-semibold uppercase tracking-wide text-slate-500'>{card.label}</span>
                  <span className='block mt-2 text-2xl font-semibold' style={{ color: card.color }}>{card.value}</span>
               </div>
            ))}
         </div>
         <div className='bg-white border border-slate-200 rounded-lg p-5 shadow-sm'>
            <div className='h-80'>
               {renderChart()}
            </div>
         </div>
      </div>
   );
};

export default InsightStats;
