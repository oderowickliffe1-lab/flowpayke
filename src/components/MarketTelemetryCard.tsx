import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface MarketTelemetryCardProps {
  rate?: number;
  source?: string;
}

const CHART_DATA = [
  { name: 'Jan', rate: 148 },
  { name: 'Feb', rate: 152 },
  { name: 'Mar', rate: 151 },
  { name: 'Apr', rate: 154 },
  { name: 'May', rate: 154.5 },
];

export const MarketTelemetryCard: React.FC<MarketTelemetryCardProps> = ({ rate = 154.5, source = 'fallback' }) => {
  const chartData = [
    { name: 'Jan', rate: 148 },
    { name: 'Feb', rate: 152 },
    { name: 'Mar', rate: 151 },
    { name: 'Apr', rate: 154 },
    { name: 'May', rate },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md">
      <div className="flex items-center justify-between mb-8">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sub block mb-1">Market Telemetry</span>
          <h3 className="text-2xl font-black tracking-tighter text-main">FX Volatility Index</h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-[10px] font-black uppercase tracking-widest text-sub">GBP/KES {rate.toFixed(2)} via {source}</span>
          </div>
        </div>
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.1} />
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fontWeight: 900, fill: 'var(--color-sub)' }}
              dy={10}
            />
            <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                borderColor: 'var(--color-border)',
                borderRadius: '12px',
                fontSize: '10px',
                fontWeight: 900,
              }}
            />
            <Area type="monotone" dataKey="rate" stroke="var(--color-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRate)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
