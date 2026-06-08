import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../../utils/verifyUser';
import { scQuery, dimRows, perfPayload, today, daysAgo } from '../../../utils/gscPanel';
import { resolveSiteUrl } from '../../../utils/gscProperty';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
   const authorized = verifyUser(req, res);
   if (authorized !== 'authorized') {
      return res.status(401).json({ error: authorized });
   }
   try {
      const siteUrl = await resolveSiteUrl(req.query.domain as string | undefined);
      if (siteUrl === null) { return res.status(404).json({ error: 'Domain not found or GSC not configured.' }); }
      const period = parseInt((req.query.period as string) || '30', 10) || 30;
      const start = daysAgo(period);
      const end = today();
      const cur = await perfPayload(siteUrl, period, 'discover');
      const pages = dimRows(await scQuery(siteUrl, {
         startDate: start, endDate: end, dimensions: ['page'], rowLimit: 100, type: 'discover',
      }));
      return res.status(200).json({
         siteUrl,
         period,
         hasData: cur.impressions_total > 0,
         totals: {
            clicks: cur.clicks_total,
            impressions: cur.impressions_total,
            ctr: cur.ctr,
            position: cur.position,
         },
         series: { dates: cur.dates, clicks: cur.clicks, impressions: cur.impressions },
         pages,
      });
   } catch (error) {
      console.log('[ERROR] GSC discover: ', error);
      return res.status(500).json({ error: 'Failed to load GSC discover.' });
   }
}
