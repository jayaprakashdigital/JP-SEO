import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../../utils/verifyUser';
import { scQuery, dimRows, today, daysAgo } from '../../../utils/gscPanel';
import { resolveSiteUrl } from '../../../utils/gscProperty';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
   const authorized = verifyUser(req, res);
   if (authorized !== 'authorized') {
      return res.status(401).json({ error: authorized });
   }
   try {
      const siteUrl = await resolveSiteUrl(req.query.domain as string | undefined);
      if (siteUrl === null) { return res.status(404).json({ error: 'Domain not found or GSC not configured.' }); }
      const period = parseInt((req.query.period as string) || '90', 10) || 90;
      const start = daysAgo(period);
      const end = today();

      const topPages = dimRows(await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['page'], rowLimit: 100 }))
         .sort((a, b) => b.impressions - a.impressions);

      const anchors = dimRows(await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['query'], rowLimit: 100 }))
         .sort((a, b) => b.impressions - a.impressions);

      const crossRaw = await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['page', 'query'], rowLimit: 100 });
      const cross = crossRaw.map((r) => ({
         page: r.keys ? r.keys[0] : '',
         query: r.keys ? r.keys[1] : '',
         clicks: Math.round(r.clicks || 0),
         impressions: Math.round(r.impressions || 0),
      })).sort((a, b) => b.impressions - a.impressions);

      return res.status(200).json({ siteUrl, period, topPages, anchors, cross });
   } catch (error) {
      console.log('[ERROR] GSC links: ', error);
      return res.status(500).json({ error: 'Failed to load GSC links.' });
   }
}
