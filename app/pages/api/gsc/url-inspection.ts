import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../../utils/verifyUser';
import { urlInspect } from '../../../utils/gscPanel';
import { resolveSiteUrl } from '../../../utils/gscProperty';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
   const authorized = verifyUser(req, res);
   if (authorized !== 'authorized') {
      return res.status(401).json({ error: authorized });
   }
   try {
      const siteUrl = await resolveSiteUrl(req.query.domain as string | undefined);
      if (siteUrl === null) { return res.status(404).json({ error: 'Domain not found or GSC not configured.' }); }
      const url = (req.query.url as string) || '';
      if (!url) {
         return res.status(200).json({ siteUrl, inspectedUrl: '', result: null, error: null });
      }
      const { result, error } = await urlInspect(siteUrl, url);
      return res.status(200).json({ siteUrl, inspectedUrl: url, result, error });
   } catch (error) {
      console.log('[ERROR] GSC url-inspection: ', error);
      return res.status(500).json({ error: 'Failed to inspect URL.' });
   }
}
