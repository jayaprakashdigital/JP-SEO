import '../styles/globals.css';
import React, { useEffect } from 'react';
import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ReactQueryDevtools } from 'react-query/devtools';
import { DomainProvider, useDomain } from '../context/ProjectContext';
import DomainSelector from '../components/common/DomainSelector';

function InnerApp({ Component, pageProps }: Pick<AppProps, 'Component' | 'pageProps'>) {
   const router = useRouter();
   const { selectedDomain, setSelectedDomain } = useDomain();

   // Sync context from URL when user navigates directly to a domain page
   useEffect(() => {
      const slug = router.query?.slug;
      if (typeof slug === 'string' && slug) {
         setSelectedDomain(slug);
      }
   }, [router.query?.slug, setSelectedDomain]);

   const isLoginPage = router.pathname.startsWith('/login');
   const showSelector = !isLoginPage && !selectedDomain;

   const handleSelect = (slug: string) => {
      setSelectedDomain(slug);
      router.push(`/domain/${slug}/rankings/keyword`);
   };

   return (
      <>
         {showSelector && <DomainSelector onSelect={handleSelect} />}
         <Component {...pageProps} />
      </>
   );
}

function MyApp({ Component, pageProps }: AppProps) {
   const [queryClient] = React.useState(() => new QueryClient({
      defaultOptions: {
         queries: { refetchOnWindowFocus: false },
      },
   }));

   return (
      <QueryClientProvider client={queryClient}>
         <DomainProvider>
            <InnerApp Component={Component} pageProps={pageProps} />
         </DomainProvider>
         <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
   );
}

export default MyApp;
