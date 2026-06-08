/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useState } from 'react';
import Icon from './Icon';

type DomainSelectorProps = {
   onSelect: (slug: string) => void;
};

const DomainSelector = ({ onSelect }: DomainSelectorProps) => {
   const [domains, setDomains] = useState<DomainType[]>([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      fetch(`${window.location.origin}/api/domains`)
         .then((r) => r.json())
         .then((data: { domains?: DomainType[] }) => {
            if (data.domains) { setDomains(data.domains); }
            setLoading(false);
         })
         .catch(() => setLoading(false));
   }, []);

   const favSrc = (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/95 backdrop-blur-sm">
         <div className="w-full max-w-lg mx-4">
            <div className="flex items-center justify-center gap-3 mb-8">
               <Icon type="logo" size={32} color="#6366f1" />
               <span className="text-white font-bold text-2xl">JP-SEO</span>
            </div>

            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
               <div className="px-6 py-5 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-800">Select a Domain</h2>
                  <p className="text-sm text-slate-500 mt-0.5">Choose a domain to view its rankings and data</p>
               </div>

               <div className="p-4">
                  {loading && (
                     <div className="py-8 text-center text-sm text-slate-400">
                        <Icon type="loading" /> Loading domains...
                     </div>
                  )}

                  {!loading && domains.length === 0 && (
                     <div className="py-8 text-center text-sm text-slate-500">
                        No domains found. Add a domain to get started.
                     </div>
                  )}

                  {!loading && domains.length > 0 && (
                     <div className="space-y-2 max-h-64 overflow-y-auto">
                        {domains.map((d) => (
                           <button
                              key={d.domain}
                              onClick={() => onSelect(d.slug)}
                              className={'w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200'
                                 + ' hover:border-indigo-400 hover:bg-indigo-50 transition-colors group text-left'}
                           >
                              <div className="flex items-center gap-3">
                                 <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                                    <img
                                       className="w-5 h-5"
                                       src={favSrc(d.domain)}
                                       alt={d.domain}
                                    />
                                 </div>
                                 <div>
                                    <div className="text-sm font-semibold text-slate-800 group-hover:text-indigo-700">
                                       {d.domain}
                                    </div>
                                    <div className="text-xs text-slate-400">
                                       {d.keywordCount || 0} {(d.keywordCount || 0) === 1 ? 'keyword' : 'keywords'}
                                    </div>
                                 </div>
                              </div>
                              <svg className="w-4 h-4 text-slate-300 group-hover:text-indigo-500"
                                 fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                           </button>
                        ))}
                     </div>
                  )}
               </div>
            </div>
         </div>
      </div>
   );
};

export default DomainSelector;
