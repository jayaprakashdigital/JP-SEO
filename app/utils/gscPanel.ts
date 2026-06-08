import { readFile } from 'fs/promises';

// ─── Constants (ported from gsc-panel/auth.py) ────────────────────────────────

const TOKEN_FILE = process.env.GSC_TOKEN_FILE || process.env.TOKEN_FILE || '/creds/webmasters_token.json';
const CLIENT_ID = process.env.GSC_OAUTH_CLIENT_ID || '';
const CLIENT_SECRET = process.env.GSC_OAUTH_CLIENT_SECRET || '';
export const DEFAULT_SITE_URL = process.env.GSC_SITE_URL || '';
/** @deprecated Use DEFAULT_SITE_URL or pass siteUrl explicitly. Kept for legacy /gsc/* pages. */
export const SITE_URL = DEFAULT_SITE_URL;
export const ENCODED_SITE = DEFAULT_SITE_URL ? encodeURIComponent(DEFAULT_SITE_URL) : '';
export const CRUX_API_KEY = process.env.CRUX_API_KEY || '';
const GCP_PROJECT = process.env.GSC_GCP_PROJECT || process.env.GCP_PROJECT || '';

const SC_BASE = 'https://searchconsole.googleapis.com/v1';

export function siteBase(siteUrl: string): string {
   return `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}`;
}

export function originFromProperty(siteUrl: string): string {
   if (siteUrl.startsWith('sc-domain:')) {
      return `https://${siteUrl.slice('sc-domain:'.length)}`;
   }
   return siteUrl.replace(/\/$/, '');
}

// ─── Access token cache ───────────────────────────────────────────────────────

let cachedToken: string | null = null;
let cachedExpiry = 0;

/**
 * Reads the OAuth refresh token from the mounted token file, exchanges it for a
 * fresh access token, and caches the result module-level until shortly before expiry.
 * @returns {Promise<string>} A valid Google OAuth access token (empty string on failure).
 */
export async function getAccessToken(): Promise<string> {
   const now = Date.now();
   if (cachedToken && now < cachedExpiry) {
      return cachedToken;
   }
   try {
      const raw = await readFile(TOKEN_FILE, { encoding: 'utf-8' });
      const tok = JSON.parse(raw);
      const refreshToken = tok.refresh_token;
      if (!refreshToken) { return ''; }
      const resp = await fetch('https://oauth2.googleapis.com/token', {
         method: 'POST',
         headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
         body: new URLSearchParams({
            grant_type: 'refresh_token',
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            refresh_token: refreshToken,
         }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.access_token) { return ''; }
      cachedToken = data.access_token as string;
      // Refresh a minute before the real expiry to be safe.
      const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : 3600;
      cachedExpiry = now + (expiresIn - 60) * 1000;
      return cachedToken;
   } catch (error) {
      console.log('[ERROR] GSC getAccessToken: ', error);
      return '';
   }
}

/**
 * Builds the standard authorization headers for Google Search Console API requests.
 * @returns {Promise<Record<string, string>>} Headers including a Bearer token.
 */
export async function getGscHeaders(): Promise<Record<string, string>> {
   const token = await getAccessToken();
   return {
      Authorization: `Bearer ${token}`,
      'x-goog-user-project': GCP_PROJECT,
      'Content-Type': 'application/json',
   };
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

/**
 * Returns today's date as an ISO date string (YYYY-MM-DD).
 */
export function today(): string {
   return new Date().toISOString().slice(0, 10);
}

/**
 * Returns the date n days ago as an ISO date string (YYYY-MM-DD).
 * @param {number} n - Number of days in the past.
 */
export function daysAgo(n: number): string {
   const d = new Date();
   d.setDate(d.getDate() - n);
   return d.toISOString().slice(0, 10);
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type GscRow = {
   keys?: string[],
   clicks?: number,
   impressions?: number,
   ctr?: number,
   position?: number,
};

export type DimRow = {
   key: string,
   keys: string[],
   clicks: number,
   impressions: number,
   ctr: number,
   position: number,
};

export type Totals = { clicks: number, impressions: number, ctr: number, position: number };

export type PerfType = 'web' | 'image' | 'video' | 'news' | 'googleNews' | 'discover';

// ─── Search-analytics helpers ─────────────────────────────────────────────────

/**
 * POSTs a Search Analytics query. Always strips `dataState` so the response matches
 * the GSC UI (confirmed data only) — never requests dataState="all".
 * @param {Record<string, any>} body - The searchAnalytics request body.
 * @returns {Promise<GscRow[]>} The `rows` array from the response (empty on error).
 */
export async function scQuery(siteUrl: string, body: Record<string, any>): Promise<GscRow[]> {
   const payload = { ...body };
   delete payload.dataState;
   try {
      const headers = await getGscHeaders();
      const resp = await fetch(`${siteBase(siteUrl)}/searchAnalytics/query`, {
         method: 'POST',
         headers,
         body: JSON.stringify(payload),
      });
      if (!resp.ok) { return []; }
      const data = await resp.json();
      return (data.rows || []) as GscRow[];
   } catch (error) {
      console.log('[ERROR] GSC scQuery: ', error);
      return [];
   }
}

/**
 * GET request against the webmasters v3 site endpoint (used for sitemaps/site info).
 * @param {string} path - Path appended to the site base URL (e.g. '/sitemaps').
 */
export async function wmGet(siteUrl: string, path: string): Promise<any> {
   try {
      const headers = await getGscHeaders();
      const resp = await fetch(`${siteBase(siteUrl)}${path}`, { method: 'GET', headers });
      if (!resp.ok) { return null; }
      return resp.json();
   } catch (error) {
      console.log('[ERROR] GSC wmGet: ', error);
      return null;
   }
}

/**
 * Inspects a single URL via the Search Console URL Inspection API.
 * @param {string} inspectionUrl - The URL to inspect.
 * @returns {Promise<{result: any, error: string|null}>} The inspection result or an error message.
 */
export async function urlInspect(siteUrl: string, inspectionUrl: string): Promise<{ result: any, error: string | null }> {
   try {
      const headers = await getGscHeaders();
      const resp = await fetch(`${SC_BASE}/urlInspection/index:inspect`, {
         method: 'POST',
         headers,
         body: JSON.stringify({ inspectionUrl, siteUrl }),
      });
      const data = await resp.json();
      if (resp.ok) {
         return { result: data.inspectionResult || {}, error: null };
      }
      return { result: null, error: data?.error?.message || 'Inspection failed.' };
   } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : 'Inspection failed.' };
   }
}

/**
 * Sums clicks/impressions and averages CTR (as %) and position across rows.
 * @param {GscRow[]} rows - Search Analytics rows.
 * @returns {Totals} Aggregated totals.
 */
export function totals(rows: GscRow[]): Totals {
   const clicks = Math.round(rows.reduce((s, r) => s + (r.clicks || 0), 0));
   const impressions = Math.round(rows.reduce((s, r) => s + (r.impressions || 0), 0));
   const ctr = impressions ? Math.round((clicks / impressions) * 1000) / 10 : 0;
   const posRows = rows.filter((r) => typeof r.position === 'number');
   const position = posRows.length
      ? Math.round((posRows.reduce((s, r) => s + (r.position || 0), 0) / posRows.length) * 10) / 10
      : 0;
   return { clicks, impressions, ctr, position };
}

/**
 * Normalizes Search Analytics rows into flat objects keyed by the dimension at `idx`.
 * @param {GscRow[]} rows - Search Analytics rows.
 * @param {number} idx - Index of the dimension key to use as `key`.
 * @returns {DimRow[]} Normalized rows.
 */
export function dimRows(rows: GscRow[], idx = 0): DimRow[] {
   return rows.map((r) => {
      const keys = r.keys || [];
      return {
         key: idx < keys.length ? keys[idx] : '',
         keys,
         clicks: Math.round(r.clicks || 0),
         impressions: Math.round(r.impressions || 0),
         ctr: Math.round((r.ctr || 0) * 1000) / 10,
         position: typeof r.position === 'number' ? Math.round(r.position * 10) / 10 : 0,
      };
   });
}

/**
 * Computes percentage change between a current and previous value.
 * @param {number} current - Current period value.
 * @param {number} previous - Previous period value.
 * @returns {{change: number, dir: 'up'|'down'|'flat'}} The signed percentage change and direction.
 */
export function pctChange(current: number, previous: number): { change: number, dir: 'up' | 'down' | 'flat' } {
   if (previous === 0) {
      return { change: current > 0 ? 100 : 0, dir: current > 0 ? 'up' : 'flat' };
   }
   const diff = ((current - previous) / previous) * 100;
   let dir: 'up' | 'down' | 'flat' = 'flat';
   if (diff > 0) { dir = 'up'; }
   if (diff < 0) { dir = 'down'; }
   return { change: Math.round(diff), dir };
}

// ─── Performance payload builder ──────────────────────────────────────────────

export type PerfPayload = {
   clicks_total: number,
   impressions_total: number,
   ctr: number,
   position: number,
   dates: string[],
   clicks: number[],
   impressions: number[],
};

/**
 * Builds the time-series + totals payload for a given period and search type.
 * @param {number} period - Number of days back from today.
 * @param {PerfType} type - GSC search type (web/image/video/news/googleNews/discover).
 * @returns {Promise<PerfPayload>} Totals plus aligned date/clicks/impressions series.
 */
export async function perfPayload(siteUrl: string, period: number, type: PerfType = 'web'): Promise<PerfPayload> {
   const start = daysAgo(period);
   const end = today();
   const rowsDate = await scQuery(siteUrl, { startDate: start, endDate: end, dimensions: ['date'], type });
   const t = totals(rowsDate);
   const dates = rowsDate.map((r) => (r.keys ? r.keys[0] : ''));
   const clicks = rowsDate.map((r) => Math.round(r.clicks || 0));
   const impressions = rowsDate.map((r) => Math.round(r.impressions || 0));
   return {
      clicks_total: t.clicks,
      impressions_total: t.impressions,
      ctr: t.ctr,
      position: t.position,
      dates,
      clicks,
      impressions,
   };
}

// ─── Label maps (ported from gsc-panel/app.py) ────────────────────────────────

export const COUNTRY: Record<string, [string, string]> = {
   ind: ['India', '🇮🇳'], usa: ['United States', '🇺🇸'], gbr: ['United Kingdom', '🇬🇧'],
   are: ['United Arab Emirates', '🇦🇪'], can: ['Canada', '🇨🇦'], aus: ['Australia', '🇦🇺'],
   deu: ['Germany', '🇩🇪'], fra: ['France', '🇫🇷'], omn: ['Oman', '🇴🇲'],
   sau: ['Saudi Arabia', '🇸🇦'], pak: ['Pakistan', '🇵🇰'], bgd: ['Bangladesh', '🇧🇩'],
   npl: ['Nepal', '🇳🇵'], lka: ['Sri Lanka', '🇱🇰'], sgp: ['Singapore', '🇸🇬'],
   mys: ['Malaysia', '🇲🇾'], qat: ['Qatar', '🇶🇦'], kwt: ['Kuwait', '🇰🇼'],
   bhr: ['Bahrain', '🇧🇭'], zaf: ['South Africa', '🇿🇦'], nga: ['Nigeria', '🇳🇬'],
   phl: ['Philippines', '🇵🇭'], idn: ['Indonesia', '🇮🇩'], tha: ['Thailand', '🇹🇭'],
   jpn: ['Japan', '🇯🇵'], chn: ['China', '🇨🇳'], kor: ['South Korea', '🇰🇷'],
   ita: ['Italy', '🇮🇹'], esp: ['Spain', '🇪🇸'], nld: ['Netherlands', '🇳🇱'],
   bra: ['Brazil', '🇧🇷'], mex: ['Mexico', '🇲🇽'], arg: ['Argentina', '🇦🇷'],
   egy: ['Egypt', '🇪🇬'], tur: ['Turkey', '🇹🇷'], rus: ['Russia', '🇷🇺'],
   irl: ['Ireland', '🇮🇪'], che: ['Switzerland', '🇨🇭'], swe: ['Sweden', '🇸🇪'],
   nor: ['Norway', '🇳🇴'], dnk: ['Denmark', '🇩🇰'], pol: ['Poland', '🇵🇱'],
   nzl: ['New Zealand', '🇳🇿'], ken: ['Kenya', '🇰🇪'], gha: ['Ghana', '🇬🇭'],
};

export function countryName(code: string): string {
   return COUNTRY[code] ? COUNTRY[code][0] : code.toUpperCase();
}

export function countryFlag(code: string): string {
   return COUNTRY[code] ? COUNTRY[code][1] : '🏳';
}

export const DEVICE_LABEL: Record<string, string> = {
   DESKTOP: 'Desktop', MOBILE: 'Mobile', TABLET: 'Tablet',
};

export const SEARCH_APPEARANCE_LABEL: Record<string, string> = {
   AMP_BLUE_LINK: 'AMP non-rich results',
   AMP_TOP_STORIES: 'AMP article',
   AMP_STORY: 'Web Stories',
   RICHCARD: 'Rich card',
   RICHSNIPPET: 'Rich snippet',
   BREADCRUMBS: 'Breadcrumbs',
   SITELINKS_SEARCHBOX: 'Sitelinks searchbox',
   TRANSLATED_RESULT: 'Translated result',
   VIDEO: 'Videos',
   REVIEW_SNIPPET: 'Review snippet',
   PRODUCT_SNIPPETS: 'Product snippets',
   FAQ_RICH: 'FAQ rich results',
   HOWTO_RICH: 'How-to rich results',
   MERCHANT_LISTINGS: 'Merchant listings',
   EVENT: 'Events',
   RECIPE_FEATURE: 'Recipes',
   JOB_LISTING: 'Job listings',
   ORGANIZATION: 'Organization',
   VIDEO_HOME_PAGE_HOST: 'Video on home page',
   LEARNING_VIDEO: 'Learning videos',
};

export function saLabel(code: string): string {
   if (SEARCH_APPEARANCE_LABEL[code]) { return SEARCH_APPEARANCE_LABEL[code]; }
   return code.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── CrUX / Core Web Vitals helpers (ported from app.py) ──────────────────────

export const CWV_KEYS = [
   'largest_contentful_paint', 'interaction_to_next_paint',
   'cumulative_layout_shift', 'first_contentful_paint',
   'experimental_time_to_first_byte',
];

export const CWV_LABELS: Record<string, string> = {
   largest_contentful_paint: 'LCP',
   interaction_to_next_paint: 'INP',
   cumulative_layout_shift: 'CLS',
   first_contentful_paint: 'FCP',
   experimental_time_to_first_byte: 'TTFB',
};

export const CWV_NAMES: Record<string, string> = {
   largest_contentful_paint: 'Largest Contentful Paint',
   interaction_to_next_paint: 'Interaction to Next Paint',
   cumulative_layout_shift: 'Cumulative Layout Shift',
   first_contentful_paint: 'First Contentful Paint',
   experimental_time_to_first_byte: 'Time to First Byte',
};

const CWV_THRESHOLDS: Record<string, [number, number]> = {
   largest_contentful_paint: [2500, 4000],
   interaction_to_next_paint: [200, 500],
   cumulative_layout_shift: [0.1, 0.25],
   first_contentful_paint: [1800, 3000],
   experimental_time_to_first_byte: [800, 1800],
};

/**
 * Requests a CrUX record (or history record) for the configured origin.
 * @param {string} endpoint - 'queryRecord' or 'queryHistoryRecord'.
 * @param {string} formFactor - 'PHONE' or 'DESKTOP'.
 * @returns {Promise<any>} The CrUX `record` object (empty object on failure / no key).
 */
export async function cruxRequest(siteUrl: string, endpoint: string, formFactor: string): Promise<any> {
   if (!CRUX_API_KEY) { return {}; }
   try {
      const url = `https://chromeuxreport.googleapis.com/v1/records:${endpoint}?key=${CRUX_API_KEY}`;
      const resp = await fetch(url, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
            origin: originFromProperty(siteUrl),
            formFactor,
            metrics: CWV_KEYS,
         }),
      });
      if (resp.ok) {
         const data = await resp.json();
         return data.record || {};
      }
   } catch (error) {
      console.log('[ERROR] GSC cruxRequest: ', error);
   }
   return {};
}

function cwvStatus(p75: number | null, key: string): string {
   if (p75 === null) { return 'no-data'; }
   const [lo, hi] = CWV_THRESHOLDS[key] || [0, 0];
   if (p75 <= lo) { return 'good'; }
   if (p75 <= hi) { return 'needs-improvement'; }
   return 'poor';
}

function fmtP75(p75: number | null, key: string): string {
   if (p75 === null) { return '—'; }
   if (key === 'cumulative_layout_shift') { return p75.toFixed(2); }
   if (p75 >= 1000) { return `${(p75 / 1000).toFixed(1)}s`; }
   return `${Math.round(p75)}ms`;
}

/**
 * Parses a CrUX record into per-metric p75 values, status and histogram densities.
 * @param {any} record - A CrUX record object.
 */
export function parseCwvRecord(record: any): Record<string, any> {
   const metrics = (record && record.metrics) || {};
   const out: Record<string, any> = {};
   CWV_KEYS.forEach((k) => {
      const m = metrics[k] || {};
      const hist = m.histogram || [];
      let p75: number | null = m.percentiles && m.percentiles.p75 !== undefined ? Number(m.percentiles.p75) : null;
      if (p75 !== null && Number.isNaN(p75)) { p75 = null; }
      out[k] = {
         label: CWV_LABELS[k], name: CWV_NAMES[k],
         p75, p75_display: fmtP75(p75, k),
         status: cwvStatus(p75, k),
         good: hist.length > 0 ? Math.round(hist[0].density * 100) : 0,
         ni: hist.length > 1 ? Math.round(hist[1].density * 100) : 0,
         poor: hist.length > 2 ? Math.round(hist[2].density * 100) : 0,
      };
   });
   return out;
}
