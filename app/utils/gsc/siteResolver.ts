import type { NextApiRequest, NextApiResponse } from 'next';
import { resolveSiteUrl } from '../gscProperty';

/**
 * Resolves the GSC site URL for an API request.
 * Returns the siteUrl string, or ends the response with 404/500 and returns null.
 * Caller must check for null and return immediately.
 */
export async function resolveOrReject(
   req: NextApiRequest,
   res: NextApiResponse,
): Promise<string | null> {
   const domainParam = req.query.domain as string | undefined;
   const siteUrl = await resolveSiteUrl(domainParam);
   if (siteUrl === null) {
      if (domainParam) {
         res.status(404).json({
            error: { code: 'DOMAIN_NOT_FOUND', message: `Domain '${domainParam}' not found or GSC property not configured.` },
         });
      } else {
         res.status(500).json({
            error: { code: 'GSC_NOT_CONFIGURED', message: 'GSC_SITE_URL is not configured.' },
         });
      }
      return null;
   }
   return siteUrl;
}
