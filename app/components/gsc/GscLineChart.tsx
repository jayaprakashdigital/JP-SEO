import React from 'react';
import { Line } from 'react-chartjs-2';
import './chartSetup';
import type { GscMetric } from './GscMetricToggleBar';

type GscLineChartProps = {
   dates: string[],
   clicks: number[],
   impressions: number[],
   height?: number,
   activeMetrics?: GscMetric[],
   prevDates?: string[],
   prevClicks?: number[],
   prevImpressions?: number[],
};

const COLORS: Record<GscMetric, string> = {
   clicks: '#4285f4',
   impressions: '#0f9d58',
   ctr: '#f4b400',
   position: '#db4437',
};

const GscLineChart = ({
   dates,
   clicks,
   impressions,
   height = 300,
   activeMetrics = ['clicks', 'impressions'],
   prevDates,
   prevClicks,
   prevImpressions,
}: GscLineChartProps) => {
   const hasComparison = !!(prevDates && prevDates.length > 0);

   const datasets: any[] = [];

   if (activeMetrics.includes('clicks')) {
      datasets.push({
         label: 'Clicks',
         data: clicks,
         borderColor: COLORS.clicks,
         backgroundColor: 'rgba(66,133,244,0.08)',
         yAxisID: 'yClicks',
         fill: true,
         tension: 0.3,
         pointRadius: 0,
         borderWidth: 2,
      });
      if (hasComparison && prevClicks) {
         datasets.push({
            label: 'Clicks (prev)',
            data: prevClicks,
            borderColor: COLORS.clicks,
            backgroundColor: 'transparent',
            yAxisID: 'yClicks',
            fill: false,
            tension: 0.3,
            pointRadius: 0,
            borderWidth: 1.5,
            borderDash: [4, 3],
         });
      }
   }

   if (activeMetrics.includes('impressions')) {
      datasets.push({
         label: 'Impressions',
         data: impressions,
         borderColor: COLORS.impressions,
         backgroundColor: 'rgba(15,157,88,0.06)',
         yAxisID: 'yImpressions',
         fill: true,
         tension: 0.3,
         pointRadius: 0,
         borderWidth: 2,
      });
      if (hasComparison && prevImpressions) {
         datasets.push({
            label: 'Impressions (prev)',
            data: prevImpressions,
            borderColor: COLORS.impressions,
            backgroundColor: 'transparent',
            yAxisID: 'yImpressions',
            fill: false,
            tension: 0.3,
            pointRadius: 0,
            borderWidth: 1.5,
            borderDash: [4, 3],
         });
      }
   }

   const data = { labels: dates, datasets };

   const options: any = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
         legend: { position: 'top', labels: { boxWidth: 12, usePointStyle: true } },
         tooltip: { enabled: true },
      },
      scales: {
         x: {
            grid: { display: false },
            ticks: { maxTicksLimit: 8, font: { size: 10 } },
         },
         yClicks: {
            type: 'linear',
            position: 'left',
            beginAtZero: true,
            display: activeMetrics.includes('clicks'),
            grid: { color: 'rgba(0,0,0,0.04)' },
            ticks: { font: { size: 10 } },
         },
         yImpressions: {
            type: 'linear',
            position: 'right',
            beginAtZero: true,
            display: activeMetrics.includes('impressions'),
            grid: { drawOnChartArea: false },
            ticks: { font: { size: 10 } },
         },
      },
   };

   return (
      <div style={{ height }}>
         <Line data={data} options={options} />
      </div>
   );
};

export default GscLineChart;
