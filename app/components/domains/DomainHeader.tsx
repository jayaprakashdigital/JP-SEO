import { useRouter } from 'next/router';
import { useState } from 'react';
import Link from 'next/link';
import { useRefreshKeywords } from '../../services/keywords';
import Icon from '../common/Icon';
import SelectField from '../common/SelectField';

type DomainHeaderProps = {
   domain: DomainType,
   domains: DomainType[],
   showAddModal: Function,
   showSettingsModal: Function,
   exportCsv:Function,
   scFilter?: string
   setScFilter?: Function
   showIdeaUpdateModal?:Function
   hideTabs?: boolean
}

const DomainHeader = (
   { domain, showAddModal, showSettingsModal, exportCsv, domains,
      scFilter = 'thirtyDays', setScFilter, showIdeaUpdateModal, hideTabs = false }: DomainHeaderProps,
) => {
   const router = useRouter();
   const [showOptions, setShowOptions] = useState<boolean>(false);
   const [ShowSCDates, setShowSCDates] = useState<boolean>(false);
   const { mutate: refreshMutate } = useRefreshKeywords(() => {});
   const isKeyword = router.pathname === '/domain/[slug]/rankings/keyword';
   const isIdeas = router.pathname === '/domain/[slug]/rankings/ideas';

   const daysName = (dayKey:string) => dayKey.replace('three', '3').replace('seven', '7').replace('thirty', '30').replace('Days', ' Days');
   const buttonStyle = 'leading-6 inline-block px-2 py-2 text-slate-500 hover:text-slate-800';
   const buttonLabelStyle = 'ml-2 text-sm not-italic lg:invisible lg:opacity-0';
   const scDataFilterStlye = 'px-3 py-2 block w-full';
   const primaryBtn = 'ml-2 inline-flex items-center text-white font-semibold text-sm bg-indigo-500 hover:bg-indigo-600 rounded-md px-3 py-2';

   const tabs = [
      { label: 'Keyword', href: `/domain/${domain.slug}/rankings/keyword`, active: isKeyword },
      { label: 'Ideas', href: `/domain/${domain.slug}/rankings/ideas`, active: isIdeas },
   ];

   const tabClass = (active:boolean) => `inline-block px-1 py-3 mr-6 text-sm whitespace-nowrap border-b-2 transition-colors ${
      active ? 'border-indigo-500 text-indigo-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'
   }`;

   return (
      <div className='domain_keywords_head w-full'>
         <div className='flex flex-col gap-3 lg:hidden'>
            <div className='domain_selector bg-white'>
               <SelectField
                  options={domains && domains.length > 0 ? domains.map((d) => { return { label: d.domain, value: d.slug }; }) : []}
                  selected={[domain.slug]}
                  defaultLabel="Select Domain"
                  updateField={(updateSlug:[string]) => updateSlug && updateSlug[0] && router.push(`/domain/${updateSlug[0]}/rankings/keyword`)}
                  multiple={false}
                  rounded={'rounded'}
               />
            </div>
         </div>

         <div className='flex w-full items-end justify-between mt-4 lg:mt-0 border-b border-slate-200'>
            {!hideTabs && (
               <ul className='flex items-end overflow-auto max-w-[60%] lg:max-w-none styled-scrollbar'>
                  {tabs.map((tab) => (
                     <li key={tab.label}>
                        <Link href={tab.href} passHref={true}>
                           <a className={tabClass(tab.active)}>{tab.label}</a>
                        </Link>
                     </li>
                  ))}
               </ul>
            )}

            <div className={'flex items-center mb-1'}>
               <button className={`${buttonStyle} lg:hidden`} onClick={() => setShowOptions(!showOptions)}>
                  <Icon type='dots' size={20} />
               </button>
               <div
                  className={`hidden w-40 ml-[-70px] lg:flex lg:items-center absolute mt-10 bg-white border border-slate-100 z-40 rounded
                  lg:z-auto lg:relative lg:mt-0 lg:border-0 lg:w-auto lg:bg-transparent`}
                  style={{ display: showOptions ? 'block' : undefined }}
               >
                   <button
                      className={`domheader_action_button relative ${buttonStyle}`}
                      aria-pressed="false"
                      onClick={() => exportCsv()}
                   >
                      <Icon type='download' size={20} /><i className={`${buttonLabelStyle}`}>Export as csv</i>
                   </button>
                   <button
                      className={`domheader_action_button relative ${buttonStyle} lg:ml-3`}
                      aria-pressed="false"
                      onClick={() => refreshMutate({ ids: [], domain: domain.domain })}
                   >
                      <Icon type='reload' size={14} /><i className={`${buttonLabelStyle}`}>Reload All Serps</i>
                   </button>
                   <button
                      data-testid="show_domain_settings"
                      className={`domheader_action_button relative ${buttonStyle} lg:ml-3`}
                      aria-pressed="false"
                      onClick={() => showSettingsModal(true)}
                   >
                      <Icon type='settings' size={20} />
                      <i className={`${buttonLabelStyle}`}>Domain Settings</i>
                   </button>
                </div>
                {isKeyword && (
                   <button
                      data-testid="add_keyword"
                      className={primaryBtn}
                      onClick={() => showAddModal(true)}
                   >
                      <span className='leading-none mr-1 text-lg'>+</span>
                      <i className=' not-italic hidden lg:inline-block'>Add Keyword</i>
                   </button>
                )}
                {isIdeas && (
                  <button
                     data-testid="load_ideas"
                     className={primaryBtn}
                     onClick={() => showIdeaUpdateModal && showIdeaUpdateModal()}
                  >
                     <span className='mr-1'><Icon type='reload' size={12} color='#fff' /></span>
                     <i className=' not-italic hidden lg:inline-block'>Load Ideas</i>
                  </button>
               )}
            </div>
         </div>
      </div>
   );
};

export default DomainHeader;
