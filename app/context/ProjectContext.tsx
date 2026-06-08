import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

type DomainContextType = {
   selectedDomain: string;
   setSelectedDomain: (slug: string) => void;
   clearSelectedDomain: () => void;
};

export const DomainContext = createContext<DomainContextType>({
   selectedDomain: '',
   setSelectedDomain: () => {},
   clearSelectedDomain: () => {},
});

export const useDomain = () => useContext(DomainContext);

type DomainProviderProps = {
   children: React.ReactNode;
};

export const DomainProvider = ({ children }: DomainProviderProps) => {
   const [selectedDomain, setDomainState] = useState<string>('');

   useEffect(() => {
      const saved = localStorage.getItem('jp_seo_domain');
      if (saved) { setDomainState(saved); }
   }, []);

   const setSelectedDomain = useCallback((slug: string) => {
      localStorage.setItem('jp_seo_domain', slug);
      setDomainState(slug);
   }, []);

   const clearSelectedDomain = useCallback(() => {
      localStorage.removeItem('jp_seo_domain');
      setDomainState('');
   }, []);

   return (
      <DomainContext.Provider value={{ selectedDomain, setSelectedDomain, clearSelectedDomain }}>
         {children}
      </DomainContext.Provider>
   );
};
