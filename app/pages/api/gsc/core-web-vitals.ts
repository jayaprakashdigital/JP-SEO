import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../../utils/verifyUser';
import {
   scQuery, dimRows, today, daysAgo, cruxRequest, parseCwvRecord,
   CWV_KEYS, DEVICE_LABEL, CRUX_API_KEY,
} from '../../../utils/gscPanel';
import { resolveSiteUrl } from '../../../utils/gscProperty';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
   const authorized = verifyUser(req, res);
   if (authorized !== 'authorized') {
      return res.status(401).json({ error: authorized });
   }
   try {
      const siteUrl = await resolveSiteUrl(req.query.domain as string | undefined);
      if (siteUrl === null) { return res.status(404).json({ error: 'Domain not found or GSC not configured.' }); }
      const hasCruxKey = !!CRUX_API_KEY;
      const mobileRec = await cruxRequest(siteUrl, 'queryRecord', 'PHONE');
      const desktopRec = await cruxRequest(siteUrl, 'queryRecord', 'DESKTOP');
      const hasData = (mobileRec && Object.keys(mobileRec).length > 0) || (desktopRec && Object.keys(desktopRec).length > 0);

      const topPages = dimRows(await scQuery(siteUrl, {
         startDate: daysAgo(90), endDate: today(), dimensions: ['page'], rowLimit: 15,
      }));

      const devices = dimRows(await scQuery(siteUrl, { startDate: daysAgo(30), endDate: today(), dimensions: ['device'] }))
         .map((d) => ({ ...d, label: DEVICE_LABEL[d.key] || d.key }));

      const psiBase = 'https://pagespeed.web.dev/report?url=';
      const psiLinks = topPages.slice(0, 8).map((p) => ({ url: p.key, psiUrl: psiBase + encodeURIComponent(p.key) }));

      return res.status(200).json({
         siteUrl,
         hasCruxKey,
         hasData,
         cwvKeys: CWV_KEYS,
         mobile: parseCwvRecord(mobileRec),
         desktop: parseCwvRecord(desktopRec),
         topPages,
         devices,
         psiLinks,
      });
   } catch (error) {
      console.log('[ERROR] GSC core-web-vitals: ', error);
      return res.status(500).json({ error: 'Failed to load Core Web Vitals.' });
   }
}
