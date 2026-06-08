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
      const rows = dimRows(await scQuery(siteUrl, {
         startDate: daysAgo(30), endDate: today(), dimensions: ['page'], rowLimit: 200,
      }));
      return res.status(200).json({ siteUrl, pages: rows, total: rows.length });
   } catch (error) {
      console.log('[ERROR] GSC indexing: ', error);
      return res.status(500).json({ error: 'Failed to load GSC indexing.' });
   }
}
