import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../../utils/verifyUser';
import {
   scQuery, totals, dimRows, pctChange, perfPayload, today, daysAgo,
   countryName, countryFlag, saLabel,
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
      const period = 30;
      const start = daysAgo(period);
      const end = today();
      const pstart = daysAgo(period * 2);
      const pend = daysAgo(period + 1);

      const cur = await perfPayload(siteUrl, period);
      const prevRows = await scQuery(siteUrl, { startDate: pstart, endDate: pend, dimensions: ['date'] });
      const prev = totals(prevRows);

      const clicksChg = pctChange(cur.clicks_total, prev.clicks);
      const impsChg = pctChange(cur.impressions_total, prev.impressions);
      const ctrChg = pctChange(cur.ctr, prev.ctr);
      const posRaw = pctChange(cur.position, prev.position);
      let posDir: 'up' | 'down' | 'flat' = 'flat';
      if (posRaw.dir === 'up') { posDir = 'down'; }
      if (posRaw.dir === 'down') { posDir = 'up'; }
      const posChg = { change: posRaw.change, dir: posDir };

      const topQueries = dimRows(await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['query'], rowLimit: 10 }));
      const topPages = dimRows(await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['page'], rowLimit: 10 }));

      const devRows = dimRows(await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['device'] }));
      const devices = devRows.map((d) => ({ ...d, label: d.key.charAt(0) + d.key.slice(1).toLowerCase() }));

      const countries = dimRows(await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['country'], rowLimit: 10 }))
         .map((c) => ({ ...c, name: countryName(c.key), flag: countryFlag(c.key) }));

      const searchAppearance = dimRows(await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['searchAppearance'] }))
         .map((s) => ({ ...s, label: saLabel(s.key) }));

      const discover = await perfPayload(siteUrl, period, 'discover');

      return res.status(200).json({
         siteUrl,
         period,
         totals: {
            clicks: cur.clicks_total,
            impressions: cur.impressions_total,
            ctr: cur.ctr,
            position: cur.position,
         },
         changes: { clicks: clicksChg, impressions: impsChg, ctr: ctrChg, position: posChg },
         previous: prev,
         series: { dates: cur.dates, clicks: cur.clicks, impressions: cur.impressions },
         queries: topQueries,
         pages: topPages,
         devices,
         countries,
         searchAppearance,
         discover: {
            clicks: discover.clicks_total,
            impressions: discover.impressions_total,
            hasData: discover.impressions_total > 0,
         },
      });
   } catch (error) {
      console.log('[ERROR] GSC overview: ', error);
      return res.status(500).json({ error: 'Failed to load GSC overview.' });
   }
}
