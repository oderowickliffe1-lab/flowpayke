import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Search, 
  Download, 
  Filter, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw,
  Zap,
  ShieldCheck,
  Building2,
  Smartphone
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LogEntry {
  id: string;
  timestamp: string;
  type: 'INGRESS' | 'EGRESS' | 'SWAP' | 'LIQUIDITY';
  rail: string;
  amount: string;
  status: 'SETTLED' | 'PROCESSING' | 'FINALIZED';
  hash: string;
  fee: string;
}

const INITIAL_LOGS: LogEntry[] = [
  { id: '1', timestamp: '10:15:22 UTC', type: 'EGRESS', rail: 'M-Pesa Express (B2C)', amount: '-145,000 KES', status: 'FINALIZED', hash: 'SJL9821039', fee: '57 KES' },
  { id: '2', timestamp: '09:42:01 UTC', type: 'INGRESS', rail: 'UK GBP Faster Payments', amount: '+1,200 GBP', status: 'SETTLED', hash: 'UK-FP-88910', fee: '£0.99' },
  { id: '3', timestamp: '08:30:15 UTC', type: 'SWAP', rail: 'GBP/KES Liquidity Lock', amount: '£1,000 → 154,500 KES', status: 'SETTLED', hash: 'SWAP-77201', fee: '£0.00' },
  { id: '4', timestamp: '07:12:00 UTC', type: 'LIQUIDITY', rail: 'KCB Clearing Pool Injection', amount: '+500,000 KES', status: 'FINALIZED', hash: 'KCB-INJ-002', fee: '0 KES' },
  { id: '5', timestamp: '06:05:44 UTC', type: 'EGRESS', rail: 'M-Pesa Till (Java House)', amount: '-1,850 KES', status: 'FINALIZED', hash: 'SJL7391028', fee: '0 KES' },
  { id: '6', timestamp: '05:18:10 UTC', type: 'INGRESS', rail: 'SWIFT Priority Clearing', amount: '+3,500 GBP', status: 'SETTLED', hash: 'SWIFT-99120', fee: '£1.50' },
  { id: '7', timestamp: '04:00:00 UTC', type: 'LIQUIDITY', rail: 'Automated Nightly Reserve Rebalance', amount: '£10,000', status: 'FINALIZED', hash: 'REBAL-0091', fee: '£0.00' },
];

interface NetworkLogsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NetworkLogsModal: React.FC<NetworkLogsModalProps> = ({ isOpen, onClose }) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);

  if (!isOpen) return null;

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.hash.toLowerCase().includes(search.toLowerCase()) || 
                          log.rail.toLowerCase().includes(search.toLowerCase()) ||
                          log.amount.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'ALL' || log.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleExportCSV = () => {
    const headers = 'ID,Timestamp,Type,Rail,Amount,Status,Hash,Fee\n';
    const rows = filteredLogs.map(l => `${l.id},"${l.timestamp}","${l.type}","${l.rail}","${l.amount}","${l.status}","${l.hash}","${l.fee}"`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FlowPay-Network-Logs-${Date.now()}.csv`;
    a.click();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-slate-900 border border-border dark:border-dark-border w-full max-w-4xl rounded-3xl p-8 shadow-2xl relative max-h-[85vh] flex flex-col"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 text-sub hover:text-main rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-primary/10 text-primary rounded-2xl">
              <Zap size={22} />
            </div>
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-primary block">Real-time Telemetry</span>
              <h3 className="text-2xl font-black text-main tracking-tight">Network & Settlement Logs</h3>
            </div>
          </div>

          {/* SEARCH & CONTROLS */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-3 text-sub" />
              <input 
                type="text" 
                value={search} 
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transaction hash, rail, or amount..."
                className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border pl-10 pr-4 py-2.5 rounded-xl text-xs font-bold text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex gap-2">
              <select 
                value={filterType} 
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border px-3 py-2.5 rounded-xl text-xs font-bold text-main focus:outline-none"
              >
                <option value="ALL">All Event Types</option>
                <option value="INGRESS">Ingress (Inbound)</option>
                <option value="EGRESS">Egress (Payout)</option>
                <option value="SWAP">FX Swaps</option>
                <option value="LIQUIDITY">Liquidity Injections</option>
              </select>

              <button 
                onClick={handleExportCSV}
                className="bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md hover:bg-primary-dark transition-all"
              >
                <Download size={14} /> Export CSV
              </button>
            </div>
          </div>

          {/* TABLE LOGS */}
          <div className="flex-1 overflow-y-auto border border-border dark:border-dark-border rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-800/80 border-b border-border dark:border-dark-border text-[9px] font-black uppercase tracking-widest text-sub">
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Rail Event</th>
                  <th className="p-3.5">Tx Hash</th>
                  <th className="p-3.5">Volume</th>
                  <th className="p-3.5">Fee</th>
                  <th className="p-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 dark:divide-dark-border/60 font-mono">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 text-sub text-[11px]">{log.timestamp}</td>
                    <td className="p-3.5 font-sans font-bold text-main">
                      <span className="flex items-center gap-1.5">
                        {log.type === 'INGRESS' && <ArrowDownLeft size={13} className="text-emerald-500" />}
                        {log.type === 'EGRESS' && <ArrowUpRight size={13} className="text-primary" />}
                        {log.type === 'SWAP' && <RefreshCw size={13} className="text-amber-500" />}
                        {log.type === 'LIQUIDITY' && <Zap size={13} className="text-indigo-500" />}
                        {log.rail}
                      </span>
                    </td>
                    <td className="p-3.5 text-sub text-[11px]">{log.hash}</td>
                    <td className={cn(
                      "p-3.5 font-black text-xs",
                      log.amount.startsWith('+') ? "text-emerald-500" : log.amount.startsWith('-') ? "text-primary" : "text-main"
                    )}>
                      {log.amount}
                    </td>
                    <td className="p-3.5 text-sub text-[11px]">{log.fee}</td>
                    <td className="p-3.5 text-right font-sans">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
