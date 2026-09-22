import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, TrendingUp, Calendar, ArrowUpDown } from 'lucide-react';
import { getExperiments } from '../services/api';
import { toast } from 'sonner';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
} from '@tanstack/react-table';

export function Experiments() {
  const [data, setData] = useState([]);
  const [sorting, setSorting] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getExperiments().then(res => {
      // Map API response to table format
      const mapped = res.map(row => ({
        id: `EXP-${row.id}`,
        dataset: row.dataset_name,
        date: new Date(row.created_at).toISOString().split('T')[0],
        pipeline: row.recommended_pipeline,
        conf: (row.confidence * 100).toFixed(1),
        shift: row.missing_ratio > 0.5 ? 'HIGH' : 'LOW',
        perf: (row.confidence * 95).toFixed(1)
      }));
      setData(mapped);
    }).catch(err => {
      toast.error(err.message || 'Failed to load experiments');
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const columns = [
    {
      accessorKey: 'id',
      header: 'Experiment ID',
      cell: info => <span className="font-mono text-[var(--color-brand-blue)]">{info.getValue()}</span>,
    },
    {
      accessorKey: 'dataset',
      header: 'Dataset',
      cell: info => <div className="flex items-center gap-2"><Database className="w-4 h-4 text-white/50" /> {info.getValue()}</div>,
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: info => <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-white/50" /> {info.getValue()}</div>,
    },
    {
      accessorKey: 'pipeline',
      header: 'Recommended Pipeline',
      cell: info => <span className="font-bold">{info.getValue()}</span>,
    },
    {
      accessorKey: 'conf',
      header: 'Confidence',
      cell: info => <span>{info.getValue()}%</span>,
    },
    {
      accessorKey: 'shift',
      header: 'Shift Risk',
      cell: info => {
        const val = info.getValue();
        return <span className={val === 'LOW' ? 'text-green-400' : val === 'MODERATE' ? 'text-yellow-400' : 'text-red-400'}>{val}</span>;
      },
    },
    {
      accessorKey: 'perf',
      header: 'Est. Performance',
      cell: info => <div className="flex items-center gap-2"><TrendingUp className="w-4 h-4 text-white/50" /> {info.getValue()}%</div>,
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="py-12 px-8 md:px-16 min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">Experiment History</h1>
        <p className="text-white/60 mb-12">Track previous dataset analyses and pipeline recommendations with sortable data grids.</p>
        
        <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-black/40 border-b border-white/10 text-xs uppercase tracking-widest text-white/50">
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th 
                        key={header.id} 
                        className="px-6 py-4 cursor-pointer hover:text-white transition-colors select-none"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <div className="flex items-center gap-2">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {{
                            asc: <ArrowUpDown className="w-3 h-3 text-[var(--color-brand-blue)]" />,
                            desc: <ArrowUpDown className="w-3 h-3 text-[var(--color-brand-purple)]" />,
                          }[header.column.getIsSorted()] ?? <ArrowUpDown className="w-3 h-3 opacity-20" />}
                        </div>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr><td colSpan={7} className="px-6 py-8 text-center text-white/50">Loading experiments...</td></tr>
                ) : data.length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-8 text-center text-white/50">No experiments run yet. Go analyze a dataset!</td></tr>
                ) : (
                  table.getRowModel().rows.map(row => (
                    <tr key={row.id} className="hover:bg-white/5 transition-colors">
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="px-6 py-4 text-sm">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
