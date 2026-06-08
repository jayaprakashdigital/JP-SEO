import { useQuery } from 'react-query';

const STALE = 5 * 60 * 1000;

async function getJSON(url: string) {
   const res = await fetch(url, { method: 'GET' });
   if (res.status >= 400 && res.status < 600) {
      if (res.status === 401 && typeof window !== 'undefined') {
         window.location.href = '/login';
      }
      throw new Error('Bad response from server');
   }
   return res.json();
}

function domainParam(domain?: string) {
   return domain ? `&domain=${encodeURIComponent(domain)}` : '';
}

export function useFetchGscOverview(domain?: string) {
   return useQuery(
      ['gsc-overview', domain || ''],
      () => getJSON(`/api/gsc/overview?${domainParam(domain)}`),
      { staleTime: STALE, enabled: domain !== undefined ? !!domain : true },
   );
}

export type PerformanceFilters = {
   period?: number,
   startDate?: string,
   endDate?: string,
   compareStart?: string,
   compareEnd?: string,
   compare?: 'previous',
   type?: string,
   country?: string,
   device?: string,
   query?: string,
   page?: string,
};

export function useFetchGscPerformance(filters: PerformanceFilters = {}, domain?: string) {
   const {
      period = 28,
      startDate,
      endDate,
      compareStart,
      compareEnd,
      compare,
      type = 'web',
      country,
      device,
      query,
      page,
   } = filters;

   const qs = new URLSearchParams();
   if (startDate && endDate) {
      qs.set('startDate', startDate);
      qs.set('endDate', endDate);
   } else {
      qs.set('period', String(period));
   }
   if (compareStart && compareEnd) {
      qs.set('compareStart', compareStart);
      qs.set('compareEnd', compareEnd);
   } else if (compare) {
      qs.set('compare', compare);
   }
   qs.set('type', type);
   if (country) { qs.set('country', country); }
   if (device) { qs.set('device', device); }
   if (query) { qs.set('query', query); }
   if (page) { qs.set('page', page); }
   if (domain) { qs.set('domain', domain); }

   const key = ['gsc-performance', domain || '', qs.toString()];

   return useQuery(
      key,
      () => getJSON(`/api/gsc/performance?${qs.toString()}`),
      { staleTime: STALE, keepPreviousData: true, enabled: domain !== undefined ? !!domain : true },
   );
}

export function useFetchGscIndexing(domain?: string) {
   return useQuery(
      ['gsc-indexing', domain || ''],
      () => getJSON(`/api/gsc/indexing?${domainParam(domain)}`),
      { staleTime: STALE, enabled: domain !== undefined ? !!domain : true },
   );
}

export function useFetchGscSitemaps(domain?: string) {
   return useQuery(
      ['gsc-sitemaps', domain || ''],
      () => getJSON(`/api/gsc/sitemaps?${domainParam(domain)}`),
      { staleTime: STALE, enabled: domain !== undefined ? !!domain : true },
   );
}

export function useFetchGscUrlInspection(url: string, domain?: string) {
   return useQuery(
      ['gsc-url-inspection', url, domain || ''],
      () => getJSON(`/api/gsc/url-inspection?url=${encodeURIComponent(url)}${domainParam(domain)}`),
      { staleTime: STALE, enabled: !!url },
   );
}

export function useFetchGscCoreWebVitals(domain?: string) {
   return useQuery(
      ['gsc-core-web-vitals', domain || ''],
      () => getJSON(`/api/gsc/core-web-vitals?${domainParam(domain)}`),
      { staleTime: STALE, enabled: domain !== undefined ? !!domain : true },
   );
}

export function useFetchGscDiscover(period: number, domain?: string) {
   return useQuery(
      ['gsc-discover', period, domain || ''],
      () => getJSON(`/api/gsc/discover?period=${period}${domainParam(domain)}`),
      { staleTime: STALE, keepPreviousData: true, enabled: domain !== undefined ? !!domain : true },
   );
}

export function useFetchGscLinks(period: number, domain?: string) {
   return useQuery(
      ['gsc-links', period, domain || ''],
      () => getJSON(`/api/gsc/links?period=${period}${domainParam(domain)}`),
      { staleTime: STALE, keepPreviousData: true, enabled: domain !== undefined ? !!domain : true },
   );
}

export function useFetchGscSearchAppearance(period: number, domain?: string) {
   return useQuery(
      ['gsc-search-appearance', period, domain || ''],
      () => getJSON(`/api/gsc/search-appearance?period=${period}${domainParam(domain)}`),
      { staleTime: STALE, keepPreviousData: true, enabled: domain !== undefined ? !!domain : true },
   );
}
