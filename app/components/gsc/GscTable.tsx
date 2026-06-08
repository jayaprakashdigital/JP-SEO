import React, { useMemo, useState } from 'react';

export type GscColumn = {
   key: string,
   label: string,
   align?: 'left' | 'right',
   numeric?: boolean,
   render?: (row: any) => React.ReactNode,
};

type GscTableProps = {
   rows: any[],
   columns: GscColumn[],
   pageSize?: number,
   emptyText?: string,
};

const GscTable = ({ rows, columns, pageSize = 25, emptyText = 'No data available.' }: GscTableProps) => {
   const [sortKey, setSortKey] = useState<string>('');
   const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
   const [page, setPage] = useState(0);

   const sortedRows = useMemo(() => {
      if (!sortKey) { return rows; }
      const sorted = [...rows].sort((a, b) => {
         const av = a[sortKey];
         const bv = b[sortKey];
         if (typeof av === 'number' && typeof bv === 'number') {
            return sortDir === 'asc' ? av - bv : bv - av;
         }
         const as = String(av ?? '');
         const bs = String(bv ?? '');
         return sortDir === 'asc' ? as.localeCompare(bs) : bs.localeCompare(as);
      });
      return sorted;
   }, [rows, sortKey, sortDir]);

   const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
   const safePage = Math.min(page, totalPages - 1);
   const pageRows = sortedRows.slice(safePage * pageSize, safePage * pageSize + pageSize);

   const onSort = (key: string) => {
      if (sortKey === key) {
         setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
      } else {
         setSortKey(key);
         setSortDir('desc');
      }
      setPage(0);
   };

   if (!rows || rows.length === 0) {
      return <div className='text-sm text-slate-400 py-6 text-center'>{emptyText}</div>;
   }

   return (
      <div>
         <div className='overflow-x-auto styled-scrollbar'>
            <table className='w-full text-sm'>
               <thead>
                  <tr className='border-b border-slate-200 text-slate-500'>
                     {columns.map((col) => (
                        <th
                           key={col.key}
                           className={`py-2 px-3 font-medium cursor-pointer select-none whitespace-nowrap ${
                              col.align === 'right' || col.numeric ? 'text-right' : 'text-left'
                           }`}
                           onClick={() => onSort(col.key)}
                        >
                           {col.label}
                           {sortKey === col.key && <span className='ml-1'>{sortDir === 'asc' ? '▲' : '▼'}</span>}
                        </th>
                     ))}
                  </tr>
               </thead>
               <tbody>
                  {pageRows.map((row, i) => (
                     <tr key={i} className='border-b border-slate-100 hover:bg-slate-50'>
                        {columns.map((col) => (
                           <td
                              key={col.key}
                              className={`py-2 px-3 ${col.align === 'right' || col.numeric ? 'text-right' : 'text-left'} ${
                                 col.numeric ? 'tabular-nums text-slate-700' : 'text-slate-600'
                              }`}
                           >
                              {col.render ? col.render(row) : row[col.key]}
                           </td>
                        ))}
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
         {totalPages > 1 && (
            <div className='flex items-center justify-between mt-3 text-xs text-slate-500'>
               <span>Page {safePage + 1} of {totalPages} · {sortedRows.length} rows</span>
               <div className='flex gap-2'>
                  <button
                     className='px-2 py-1 rounded border border-slate-200 disabled:opacity-40'
                     disabled={safePage === 0}
                     onClick={() => setPage(safePage - 1)}
                  >
                     Prev
                  </button>
                  <button
                     className='px-2 py-1 rounded border border-slate-200 disabled:opacity-40'
                     disabled={safePage >= totalPages - 1}
                     onClick={() => setPage(safePage + 1)}
                  >
                     Next
                  </button>
               </div>
            </div>
         )}
      </div>
   );
};

export default GscTable;
