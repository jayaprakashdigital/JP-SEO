import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../../utils/verifyUser';
import { wmGet } from '../../../utils/gscPanel';
import { resolveSiteUrl } from '../../../utils/gscProperty';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
   const authorized = verifyUser(req, res);
   if (authorized !== 'authorized') {
      return res.status(401).json({ error: authorized });
   }
   try {
      const siteUrl = await resolveSiteUrl(req.query.domain as string | undefined);
      if (siteUrl === null) { return res.status(404).json({ error: 'Domain not found or GSC not configured.' }); }
      const data = await wmGet(siteUrl, '/sitemaps');
      const list = (data && data.sitemap) || [];
      const sitemaps = list.map((s: any) => ({
         path: s.path || '',
         type: s.type || '',
         isPending: s.isPending || false,
         isSitemapsIndex: s.isSitemapsIndex || false,
         lastDownloaded: s.lastDownloaded ? String(s.lastDownloaded).slice(0, 10) : '—',
         lastSubmitted: s.lastSubmitted ? String(s.lastSubmitted).slice(0, 10) : '—',
         warnings: s.warnings || 0,
         errors: s.errors || 0,
         contents: s.contents || [],
      }));
      return res.status(200).json({ siteUrl, sitemaps });
   } catch (error) {
      console.log('[ERROR] GSC sitemaps: ', error);
      return res.status(500).json({ error: 'Failed to load GSC sitemaps.' });
   }
}
