import type { NextApiRequest } from 'next';
import type { PerfType } from '../gscPanel';
import { daysAgo, today } from '../gscPanel';

const VALID_TYPES: PerfType[] = ['web', 'image', 'video', 'news', 'discover', 'googleNews'];
const MAX_PERIOD = 480;

export type PerformanceParams = {
   siteUrl: string,
   startDate: string,
   endDate: string,
   compareStart: string | null,
   compareEnd: string | null,
   type: PerfType,
   country: string | null,
   device: string | null,
   queryFilter: string | null,
   pageFilter: string | null,
};

export function parsePerformanceParams(req: NextApiRequest, siteUrl: string): PerformanceParams {
   const q = req.query;

   // Date range: prefer explicit startDate/endDate, fall back to period
   let startDate: string;
   let endDate: string;
   if (q.startDate && q.endDate) {
      startDate = String(q.startDate).slice(0, 10);
      endDate = String(q.endDate).slice(0, 10);
   } else {
      const period = Math.min(parseInt(String(q.period || '30'), 10) || 30, MAX_PERIOD);
      startDate = daysAgo(period);
      endDate = today();
   }

   // Comparison range
   let compareStart: string | null = null;
   let compareEnd: string | null = null;
   if (q.compareStart && q.compareEnd) {
      compareStart = String(q.compareStart).slice(0, 10);
      compareEnd = String(q.compareEnd).slice(0, 10);
   } else if (q.compare === 'previous') {
      const days = Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000);
      const startMs = new Date(startDate).getTime();
      compareStart = new Date(startMs - days * 86400000).toISOString().slice(0, 10);
      compareEnd = new Date(startMs - 86400000).toISOString().slice(0, 10);
   }

   let type = (q.type as PerfType) || 'web';
   if (!VALID_TYPES.includes(type)) { type = 'web'; }

   return {
      siteUrl,
      startDate,
      endDate,
      compareStart,
      compareEnd,
      type,
      country: q.country ? String(q.country).toLowerCase().slice(0, 3) : null,
      device: q.device ? String(q.device).toUpperCase() : null,
      queryFilter: q.query ? String(q.query).slice(0, 500) : null,
      pageFilter: q.page ? String(q.page).slice(0, 2000) : null,
   };
}

export function buildDimFilters(params: PerformanceParams): any[] {
   const filters: any[] = [];
   if (params.country) {
      filters.push({ dimension: 'country', operator: 'equals', expression: params.country });
   }
   if (params.device) {
      filters.push({ dimension: 'device', operator: 'equals', expression: params.device });
   }
   if (params.queryFilter) {
      filters.push({ dimension: 'query', operator: 'contains', expression: params.queryFilter });
   }
   if (params.pageFilter) {
      filters.push({ dimension: 'page', operator: 'contains', expression: params.pageFilter });
   }
   return filters;
}
