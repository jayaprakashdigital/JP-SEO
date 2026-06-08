import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../../utils/verifyUser';
import { scQuery, dimRows, today, daysAgo, saLabel } from '../../../utils/gscPanel';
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
      const rows = dimRows(await scQuery(siteUrl, {
         startDate: daysAgo(period), endDate: today(), dimensions: ['searchAppearance'],
      })).map((r) => ({ ...r, label: saLabel(r.key) }));
      return res.status(200).json({ siteUrl, period, rows });
   } catch (error) {
      console.log('[ERROR] GSC search-appearance: ', error);
      return res.status(500).json({ error: 'Failed to load Search Appearance.' });
   }
}
