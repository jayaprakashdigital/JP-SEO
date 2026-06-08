import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../../utils/verifyUser';
import {
   scQuery, totals, dimRows, today, daysAgo,
   countryName, countryFlag, saLabel, DEVICE_LABEL,
} from '../../../utils/gscPanel';
import { resolveSiteUrl } from '../../../utils/gscProperty';
import { parsePerformanceParams, buildDimFilters } from '../../../utils/gsc/queryParams';
import { gscError } from '../../../utils/gsc/errors';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
   const authorized = verifyUser(req, res);
   if (authorized !== 'authorized') {
      return res.status(401).json({ error: authorized });
   }
   try {
      const siteUrl = await resolveSiteUrl(req.query.domain as string | undefined);
      if (siteUrl === null) {
         return res.status(404).json(gscError('DOMAIN_NOT_FOUND', 'Domain not found or GSC property not configured.'));
      }

      const params = parsePerformanceParams(req, siteUrl);
      const dimFilters = buildDimFilters(params);

      const baseQuery = {
         startDate: params.startDate,
         endDate: params.endDate,
         type: params.type,
         ...(dimFilters.length > 0 ? { dimensionFilterGroups: [{ filters: dimFilters }] } : {}),
      };

      // Main date-series for chart
      const dateRows = await scQuery(siteUrl, { ...baseQuery, dimensions: ['date'] });
      const periodTotals = totals(dateRows);
      const dates = dateRows.map((r) => String(r.keys?.[0] || ''));
      const clicks = dateRows.map((r) => Math.round(r.clicks || 0));
      const impressions = dateRows.map((r) => Math.round(r.impressions || 0));

      // Comparison series
      let prevDates: string[] = [];
      let prevClicks: number[] = [];
      let prevImpressions: number[] = [];
      let prevTotals: ReturnType<typeof totals> | null = null;

      const { compareStart, compareEnd } = params;

      if (compareStart && compareEnd) {
         const prevRows = await scQuery(siteUrl, {
            ...baseQuery,
            startDate: compareStart,
            endDate: compareEnd,
            dimensions: ['date'],
         });
         prevTotals = totals(prevRows);
         prevDates = prevRows.map((r) => String(r.keys?.[0] || ''));
         prevClicks = prevRows.map((r) => Math.round(r.clicks || 0));
         prevImpressions = prevRows.map((r) => Math.round(r.impressions || 0));
      } else {
         // Legacy auto-comparison (previous period of same length)
         const period = Math.round(
            (new Date(params.endDate).getTime() - new Date(params.startDate).getTime()) / 86400000,
         ) || 30;
         const pstart = daysAgo(period * 2);
         const pend = daysAgo(period + 1);
         const prevRows = await scQuery(siteUrl, { ...baseQuery, startDate: pstart, endDate: pend, dimensions: ['date'] });
         prevTotals = totals(prevRows);
         prevDates = prevRows.map((r) => String(r.keys?.[0] || ''));
         prevClicks = prevRows.map((r) => Math.round(r.clicks || 0));
         prevImpressions = prevRows.map((r) => Math.round(r.impressions || 0));
      }

      const fetchDim = async (dim: string, limit = 200) => dimRows(
         await scQuery(siteUrl, { ...baseQuery, dimensions: [dim], rowLimit: limit }),
      );

      const [queries, pages, countries, devices, appearance, datesDim] = await Promise.all([
         fetchDim('query', 500),
         fetchDim('page', 500),
         fetchDim('country', 250).then((rows) => rows.map((c) => ({ ...c, name: countryName(c.key), flag: countryFlag(c.key) }))),
         fetchDim('device').then((rows) => rows.map((d) => ({ ...d, label: DEVICE_LABEL[d.key] || d.key }))),
         fetchDim('searchAppearance').then((rows) => rows.map((a) => ({ ...a, label: saLabel(a.key) }))),
         fetchDim('date', 500),
      ]);

      return res.status(200).json({
         siteUrl,
         startDate: params.startDate,
         endDate: params.endDate,
         compareStart,
         compareEnd,
         type: params.type,
         filters: {
            country: params.country,
            device: params.device,
            query: params.queryFilter,
            page: params.pageFilter,
         },
         totals: {
            clicks: periodTotals.clicks,
            impressions: periodTotals.impressions,
            ctr: periodTotals.ctr,
            position: periodTotals.position,
         },
         previous: prevTotals,
         series: { dates, clicks, impressions },
         prevSeries: { dates: prevDates, clicks: prevClicks, impressions: prevImpressions },
         queries,
         pages,
         countries,
         devices,
         appearance,
         dates: datesDim,
      });
   } catch (error) {
      console.log('[ERROR] GSC performance: ', error);
      return res.status(500).json(gscError('API_ERROR', 'Failed to load GSC performance.'));
   }
}
