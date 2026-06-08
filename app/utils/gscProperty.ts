import Domain from '../database/models/domain';
import { DEFAULT_SITE_URL } from './gscPanel';

export function gscPropertyForDomain(d: { domain: string, gsc_property?: string | null }): string {
   if (d.gsc_property && d.gsc_property.trim()) {
      return d.gsc_property.trim();
   }
   return `sc-domain:${d.domain}`;
}

/**
 * Resolves the GSC property URL for a domain parameter.
 * - No domain param → returns DEFAULT_SITE_URL (global /gsc/* pages).
 * - Known domain → returns that domain's GSC property.
 * - Unknown domain → returns null (caller must return 404).
 */
export async function resolveSiteUrl(domainParam?: string): Promise<string | null> {
   if (!domainParam) {
      return DEFAULT_SITE_URL || null;
   }
   try {
      const row = await Domain.findOne({ where: { domain: domainParam } });
      if (!row) { return null; }
      return gscPropertyForDomain({ domain: row.domain, gsc_property: row.gsc_property });
   } catch {
      return null;
   }
}
