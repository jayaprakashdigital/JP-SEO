/* eslint-disable max-len */
import React, { useState, useMemo } from 'react';
import TimeAgo from 'react-timeago';
import dayjs from 'dayjs';
import Icon from '../common/Icon';
import countries from '../../utils/countries';
import ChartSlim from '../common/ChartSlim';
import KeywordPosition from './KeywordPosition';
import { generateTheChartData } from '../../utils/client/generateChartData';
import { formattedNum } from '../../utils/client/helpers';

type KeywordProps = {
   keywordData: KeywordType,
   selected: boolean,
   index: number,
   refreshkeyword: Function,
   favoriteKeyword: Function,
   removeKeyword: Function,
   selectKeyword: Function,
   manageTags: Function,
   showKeywordDetails: Function,
   lastItem?:boolean,
   showSCData: boolean,
   scDataType: string,
   style: Object,
   maxTitleColumnWidth: number,
   tableColumns? : string[]
}

const Keyword = (props: KeywordProps) => {
   const {
      keywordData,
      refreshkeyword,
      favoriteKeyword,
      removeKeyword,
      selectKeyword,
      selected,
      showKeywordDetails,
      manageTags,
      lastItem,
      showSCData = true,
      style,
      index,
      scDataType = 'threeDays',
      tableColumns = [],
      maxTitleColumnWidth,
   } = props;
   const {
      keyword, domain, ID, city, position, url = '', lastUpdated, country, sticky, history = {}, updating = false, lastUpdateError = false, volume,
   } = keywordData;

   const [showOptions, setShowOptions] = useState(false);
   const [showPositionError, setPositionError] = useState(false);

   const turncatedURL = useMemo(() => {
      return url.replace(`https://${domain}`, '').replace(`https://www.${domain}`, '').replace(`http://${domain}`, '');
   }, [url, domain]);

   const chartData = useMemo(() => {
      return generateTheChartData(history, '7');
   }, [history]);

   const positionChange = useMemo(() => {
      let status = 0;
      if (Object.keys(history).length >= 2) {
         const historyArray = Object.keys(history).map((dateKey:string) => {
            return { date: new Date(dateKey).getTime(), dateRaw: dateKey, position: history[dateKey] };
         });
         const historySorted = historyArray.sort((a, b) => a.date - b.date);
         const previousPos = historySorted[historySorted.length - 2].position;
         status = previousPos === 0 ? position : previousPos - position;
         if (position === 0 && previousPos > 0) {
            status = previousPos - 100;
         }
      }
      return status;
   }, [history, position]);

   const bestPosition: false | {position: number, date: string} = useMemo(() => {
      let bestPos;
      if (Object.keys(history).length > 0) {
         const historyArray = Object.keys(history).map((itemID) => ({ date: itemID, position: history[itemID] }))
             .sort((a, b) => a.position - b.position).filter((el) => (el.position > 0));
         if (historyArray[0]) {
            bestPos = { ...historyArray[0] };
         }
      }

      return bestPos || false;
   }, [history]);

    const optionsButtonStyle = 'flex items-center gap-2 px-3 py-1.5 '
       + 'text-xs lg:text-sm text-slate-600 hover:bg-slate-50 '
       + 'hover:text-slate-900 transition-colors duration-150 cursor-pointer';

   return (
      <div
      key={keyword + ID}
      style={style}
       className={`keyword relative py-4 px-4 text-slate-600 border-b border-slate-100 lg:px-6 lg:flex lg:justify-between lg:items-center transition-colors duration-150 hover:bg-slate-50/40 ${
          selected ? 'bg-indigo-50/70 keyword--selected hover:bg-indigo-50/80' : ''
       } ${lastItem ? 'border-b-0' : ''}`}>

         <div className='w-3/4 font-medium text-slate-800 cursor-pointer lg:flex-1 lg:shrink-0 lg:basis-28 lg:w-auto lg:flex lg:items-center'>
            <button
               className={`w-4 h-4 mr-3 flex items-center justify-center rounded border transition-all duration-150 ${
                  selected ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'border-slate-300 hover:border-slate-400 text-transparent bg-white hover:bg-slate-50'
               }`}
               onClick={() => selectKeyword(ID)}
               >
                  <Icon type="check" size={8} />
            </button>
            <a
            style={{ maxWidth: `${maxTitleColumnWidth - 35}px` }}
            className={'py-2 hover:text-indigo-600 lg:flex lg:items-center w-full'}
            onClick={() => showKeywordDetails()}
            title={keyword}
            >
               <span
                  className={`fflag fflag-${country} w-[18px] h-[12px] mr-2.5 rounded-sm shadow-[0_0_0_1px_rgba(0,0,0,0.06)]`}
                  title={countries[country] && countries[country][0]}
               />
               <span className='inline-block text-ellipsis overflow-hidden whitespace-nowrap w-[calc(100%-50px)] text-slate-800 hover:text-indigo-600 transition-colors'>
                  {keyword}{city ? ` (${city})` : ''}
               </span>
            </a>
            {sticky && <button className='ml-2 relative top-[2px]' title='Favorite'><Icon type="star-filled" size={15} color="#f59e0b" /></button>}
            {lastUpdateError && lastUpdateError.date
               && <button className='ml-2 relative top-[2px]' onClick={() => setPositionError(true)}>
                  <Icon type="error" size={16} color="#ef4444" />
               </button>
            }
         </div>

         <div
         className='keyword_position absolute bg-slate-50 w-fit min-w-[50px] h-12 p-2 text-base mt-[-20px] rounded right-5 lg:relative lg:bg-transparent lg:w-auto lg:h-auto lg:mt-0 lg:p-0 lg:text-sm lg:flex-1 lg:basis-24 lg:grow-0 lg:right-0 text-center font-medium'>
            <KeywordPosition position={position} updating={updating} />
            {!updating && positionChange > 0 && (
               <span className='inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100/60 ml-1.5'>
                  ▲ {positionChange}
               </span>
            )}
            {!updating && positionChange < 0 && (
               <span className='inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-100/60 ml-1.5'>
                  ▼ {Math.abs(positionChange)}
               </span>
            )}
         </div>

           <div
           title={bestPosition && bestPosition.date
              ? new Date(bestPosition.date).toLocaleDateString('en-US', {
                 weekday: 'long', year: 'numeric', month: 'short', day: 'numeric',
              }) : ''
           }
           className={`keyword_best mr-1 bg-slate-50 float-right mt-8 w-14 rounded right-5 lg:relative lg:block ${
              !tableColumns.includes('Best') ? 'lg:hidden' : ''
           } lg:bg-transparent lg:w-auto lg:h-auto lg:mt-0 lg:mr-0 lg:p-0 lg:text-sm lg:flex-1 lg:basis-16 lg:grow-0 lg:right-0 text-center font-medium text-slate-800`}>
              {bestPosition ? bestPosition.position || '-' : (position || '-')}
           </div>

           {chartData.labels.length > 0 && (
              <div
                 className={`hidden basis-20 grow-0 cursor-pointer lg:block ${
                    !tableColumns.includes('History') ? 'lg:hidden' : ''
                 }`}
                 onClick={() => showKeywordDetails()}>
                 <ChartSlim labels={chartData.labels} series={chartData.series} />
              </div>
           )}

           <div
           className={`hidden bg-slate-50 w-fit min-w-[50px] h-12 p-2 text-base mt-[-20px] rounded right-5 lg:relative lg:block ${
              !tableColumns.includes('Volume') ? 'lg:hidden' : ''
           } lg:bg-transparent lg:w-auto lg:h-auto lg:mt-0 lg:p-0 lg:text-sm lg:flex-1 lg:basis-24 lg:grow-0 lg:right-0 text-center font-medium text-slate-600`}>
              {formattedNum(volume)}
           </div>

           <div
           className='keyword_url inline-block mt-4 mr-5 ml-5 lg:flex-1 text-slate-400 lg:m-0 max-w-[70px] overflow-hidden text-ellipsis whitespace-nowrap lg:max-w-none lg:pr-5 lg:pl-3 text-xs lg:text-[13px]'>
              <a href={url} target="_blank" rel="noreferrer" className='hover:text-indigo-600 transition-colors'><span className='mr-3 lg:hidden'>
                 <Icon type="link-alt" size={14} color="#999" /></span>{turncatedURL || '-'}
              </a>
           </div>

           <div
           className='inline-block mt-[4] top-[-5px] relative lg:flex-1 lg:m-0 lg:top-0 max-w-[150px] text-slate-400 text-xs lg:text-[13px]'>
              <span className='mr-2 lg:hidden'><Icon type="clock" size={14} color="#999" /></span>
              <TimeAgo title={dayjs(lastUpdated).format('DD-MMM-YYYY, hh:mm:ss A')} date={lastUpdated} />
           </div>

           {showSCData && tableColumns.includes('Search Console') && (
              <div className='keyword_sc_data min-w-[170px] lg:max-w-[170px] text-xs mt-4 pt-2 border-t border-slate-100 top-[6px] relative flex justify-between text-center lg:flex-1 lg:text-sm lg:m-0 lg:mt-0 lg:border-t-0 lg:pt-0 lg:top-0 text-slate-600 font-medium'>
               <span className='min-w-[40px]'>
                  <span className='lg:hidden'>SC Position: </span>
                  <KeywordPosition
                  position={keywordData?.scData?.position[scDataType as keyof KeywordSCDataChild] || 0}
                  type='sc'
                  />
               </span>
               <span className='min-w-[40px]'>
                  <span className='lg:hidden'>Impressions: </span>{keywordData?.scData?.impressions[scDataType as keyof KeywordSCDataChild] || 0}
               </span>
               <span className='min-w-[40px]'>
                  <span className='lg:hidden'>Visits: </span>{keywordData?.scData?.visits[scDataType as keyof KeywordSCDataChild] || 0}
               </span>
               {/* <span>{keywordData?.scData?.ctr[scDataType] || '0.00%'}</span> */}
            </div>
         )}

          <div className='absolute right-4 mt-[-10px] top-2 lg:flex-1 lg:basis-5 lg:grow-0 lg:shrink-0 lg:relative lg:right-[-10px] flex items-center justify-end'>
             <button
             className={`w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors duration-150 ${showOptions ? 'bg-slate-100 text-slate-700' : ''}`}
             onClick={() => setShowOptions(!showOptions)}>
                <Icon type="dots" size={18} />
             </button>
             {showOptions && (
                <ul className='absolute right-0 bg-white rounded-lg border border-slate-150 shadow-xl py-1 w-[180px] z-20 mt-36 lg:mt-40 ring-1 ring-black/5'>
                   <li>
                      <a className={optionsButtonStyle} onClick={() => { refreshkeyword([ID]); setShowOptions(false); }}>
                      <span className='w-5 h-5 flex items-center justify-center bg-indigo-50 text-indigo-600 rounded'><Icon type="reload" size={11} /></span> Refresh Keyword</a>
                   </li>
                   <li>
                      <a className={optionsButtonStyle}
                      onClick={() => { favoriteKeyword({ keywordID: ID, sticky: !sticky }); setShowOptions(false); }}>
                         <span className='w-5 h-5 flex items-center justify-center bg-amber-50 text-amber-600 rounded'>
                            <Icon type="star" size={12} />
                         </span> { sticky ? 'Unfavorite Keyword' : 'Favorite Keyword'}
                      </a>
                   </li>
                   <li><a className={optionsButtonStyle} onClick={() => { manageTags(); setShowOptions(false); }}>
                      <span className='w-5 h-5 flex items-center justify-center bg-emerald-50 text-emerald-600 rounded'><Icon type="tags" size={12} /></span> Add/Edit Tags</a>
                   </li>
                   <li><a className={optionsButtonStyle} onClick={() => { removeKeyword([ID]); setShowOptions(false); }}>
                      <span className='w-5 h-5 flex items-center justify-center bg-rose-50 text-rose-600 rounded'><Icon type="trash" size={12} /></span> Remove Keyword</a>
                   </li>
                </ul>
             )}
          </div>

         {lastUpdateError && lastUpdateError.date && showPositionError && (
            <div className={`absolute p-2 bg-white z-30 border border-red-200 rounded w-[220px] left-4 shadow-sm text-xs 
            ${index > 2 ? 'lg:bottom-12 mt-[-70px]' : ' top-12'}`}>
               Error Updating Keyword position (Tried <TimeAgo
                                                         title={dayjs(lastUpdateError.date).format('DD-MMM-YYYY, hh:mm:ss A')}
                                                         date={lastUpdateError.date} />)
               <i className='absolute top-0 right-0 ml-2 p-2 font-semibold not-italic cursor-pointer' onClick={() => setPositionError(false)}>
                  <Icon type="close" size={16} color="#999" />
               </i>
               <div className=' border-t-[1px] border-red-100 mt-2 pt-1'>
                  {lastUpdateError.scraper && <strong className='capitalize'>{lastUpdateError.scraper}: </strong>}{lastUpdateError.error}
               </div>
            </div>
         )}

      </div>
   );
 };

 export default Keyword;
