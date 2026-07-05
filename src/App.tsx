import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  BarChart3, 
  Settings, 
  Bell, 
  Search,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Info,
  ChevronRight,
  Wallet,
  Zap,
  ArrowRightLeft,
  Landmark,
  Smartphone,
  Star,
  Clock,
  Cpu,
  Activity
} from 'lucide-react';
import { RoutingEngine } from './lib/routing-engine';
import { CORRIDOR_DATA, CROSS_BORDER_COMPLIANCE_FEE, INTERNATIONAL_TX_CHARGE_PERCENTAGE, PaymentRail, PaymentRequest, RouteOption } from './types';
import { cn } from './lib/utils';
import { ErrorBoundary } from './components/ErrorBoundary';
import { registerServiceWorker } from './components/ServiceWorkerRegistration';
import { fetchFxSnapshot } from './lib/api';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const MarketTelemetryCard = lazy(() => import('./components/MarketTelemetryCard').then((module) => ({ default: module.MarketTelemetryCard })));

const SIM_TOOLKIT_ITEMS = [
  {
    id: 'ussd',
    title: 'USSD Command Builder',
    description: 'Generate secure SIM toolkit menus for M-Pesa authorization and top-up flows.',
    status: 'Ready',
  },
  {
    id: 'profiles',
    title: 'SIM Network Profiles',
    description: 'Manage network operators, IMSI routing, and local connectivity preferences.',
    status: 'Active',
  },
  {
    id: 'alerts',
    title: 'Balance Alert Engine',
    description: 'Track airtime, data, and mobile wallet thresholds with programmable alerts.',
    status: 'Live',
  },
  {
    id: 'provisioning',
    title: 'OTA Provisioning',
    description: 'Push remote SIM toolkit configuration updates and secure settings over the air.',
    status: 'Enabled',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'wallet' | 'transfers' | 'mpesa' | 'sim' | 'blueprint' | 'diagnostics' | 'settings'>('dashboard');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('flowpay_theme') === 'dark');
  const [showNotifications, setShowNotifications] = useState(false);
  const [amountInput, setAmountInput] = useState('1000');
  const [amount, setAmount] = useState<number>(1000);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [fxRate, setFxRate] = useState<number>(154.5);
  const [fxSource, setFxSource] = useState<string>('fallback');
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('flowpay_favs');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [mpesaNumbers, setMpesaNumbers] = useState(() => {
    const saved = localStorage.getItem('flowpay_mpesa');
    return saved ? JSON.parse(saved) : [{ 
      id: 'primary', 
      number: '+254 712 345 994', 
      label: 'Primary M-Pesa Wallet', 
      verified: true,
      dailyLimit: 500000,
      transactionLimit: 150000,
      monthlyLimit: 1500000,
      usage: 80
    }];
  });
  const [showAddMpesa, setShowAddMpesa] = useState(false);
  const [newMpesaNumber, setNewMpesaNumber] = useState('');
  const [routingPriority, setRoutingPriority] = useState<'cost' | 'speed'>('cost');

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('flowpay_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('flowpay_theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('flowpay_mpesa', JSON.stringify(mpesaNumbers));
  }, [mpesaNumbers]);

  useEffect(() => {
    const handleOnlineStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);
    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchFxSnapshot().then((snapshot) => {
      if (!isMounted) return;
      setFxRate(snapshot.rate);
      setFxSource(snapshot.source);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  useEffect(() => {
    const parsedValue = Number(amountInput);
    if (amountInput.trim() === '') {
      setAmount(0);
      setRouteError('Enter a transfer amount to evaluate routes.');
      return;
    }

    if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
      setAmount(0);
      setRouteError('Please enter a positive transfer amount.');
      return;
    }

    setRouteError(null);
    setIsLoadingRoutes(true);
    const debounceTimer = window.setTimeout(() => {
      setAmount(parsedValue);
      setIsLoadingRoutes(false);
    }, 350);

    return () => window.clearTimeout(debounceTimer);
  }, [amountInput]);

  useEffect(() => {
    if (amount <= 0) {
      setRoutes([]);
      setSelectedRouteId(null);
      setRouteError('Enter a transfer amount to evaluate routes.');
      return;
    }

    const req: PaymentRequest = {
      senderCountry: 'UK',
      receiverCountry: 'KE',
      sourceAmount: amount,
      sourceCurrency: 'GBP',
      targetCurrency: 'KES',
      routingPriority,
    };

    const results = RoutingEngine.getBestRoutes(req);
    setRoutes(results);
    setIsLoadingRoutes(false);

    if (results.length === 0) {
      setRouteError('No routing options are available for this corridor right now.');
      setSelectedRouteId(null);
      return;
    }

    setRouteError(null);
    if (!selectedRouteId || !results.find((route) => route.id === selectedRouteId)) {
      setSelectedRouteId(results.find((route) => route.isOptimal)?.id || results[0].id);
    }
  }, [amount, routingPriority]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((favorite) => favorite !== id) : [...prev, id],
    );
  }, []);

  const selectedRoute = useMemo(() => routes.find((route) => route.id === selectedRouteId) ?? null, [routes, selectedRouteId]);
  const projectedReceive = useMemo(() => selectedRoute?.totalReceive ?? 0, [selectedRoute]);
  const displayRate = useMemo(() => (fxRate ? fxRate.toFixed(2) : '154.50'), [fxRate]);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastTxnId, setLastTxnId] = useState('');

  const handleSend = useCallback(() => {
    if (amount <= 0 || !selectedRouteId) return;
    setIsProcessing(true);
    setRouteError(null);
    window.setTimeout(() => {
      setIsProcessing(false);
      const txnId = `FP-QN-${Math.floor(Math.random() * 1000000).toString(16).toUpperCase()}`;
      setLastTxnId(txnId);
      setShowSuccessModal(true);
    }, 2400);
  }, [amount, selectedRouteId]);

  return (
    <ErrorBoundary>
    <div className={cn("min-h-screen bg-bg transition-colors duration-500 overflow-hidden relative selection:bg-primary selection:text-white antialiased", isDark && "dark")}>
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-10 border border-border dark:border-dark-border shadow-2xl relative overflow-hidden text-center"
            >
              <div className="absolute inset-0 engineering-grid opacity-10 pointer-events-none" />
              <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white mx-auto mb-8 shadow-xl shadow-primary/20">
                <CheckCircle2 size={40} strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-black tracking-tighter text-main mb-2">Rail Synchronized</h2>
              <p className="text-xl font-black tracking-tighter text-primary mb-2">
                {(routes.find(r => r.id === selectedRouteId)?.totalReceive || 0).toLocaleString()} KES
              </p>
              <p className="text-xs text-sub uppercase font-black tracking-widest mb-6">Transaction Hash: {lastTxnId}</p>
              
              <div className="bg-gray-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-border dark:border-dark-border mb-8 text-left space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-sub">
                  <span>Protocol Latency</span>
                  <span className="text-main">1.2ms (Zero-Hops)</span>
                </div>
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-sub">
                  <span>Settlement Rail</span>
                  <span className="text-primary font-mono">M-PESA_GLOBAL_V2</span>
                </div>
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-sub">
                  <span>Intl Regulatory Fee</span>
                  <span className="text-main font-mono">£ {(amount * INTERNATIONAL_TX_CHARGE_PERCENTAGE).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-sub">
                  <span>Yield Finality</span>
                  <span className="text-green-500">GUARANTEED</span>
                </div>
              </div>

              <button 
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-slate-950 dark:bg-white dark:text-slate-950 text-white py-4 rounded-xl font-black uppercase tracking-[0.2em] text-xs transition-all hover:scale-[1.02]"
              >
                Return to Command
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Engineering Grid */}
      <div className="absolute inset-0 engineering-grid opacity-30 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-tr from-bg via-transparent to-primary/5 pointer-events-none" />

      {/* Top Status Bar (Engineering Standard) */}
      <div className="h-8 bg-white dark:bg-slate-900 border-b border-border dark:border-dark-border flex items-center justify-between px-6 relative z-50 transition-colors">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-widest text-primary">System: Optimal</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 border-l border-border dark:border-dark-border pl-6">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
            <span className="text-[9px] font-black uppercase tracking-widest text-sub">Global SLA: ACTIVE <span className="text-[7px] opacity-60">(12H MAX)</span></span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[8px] font-mono text-sub uppercase tracking-tighter">
          <span className="hidden md:inline">Quantum_Sync: FX-9928-XA</span>
          <span className="hidden sm:inline">Latency: <span className="text-main">{isProcessing ? "0.4ms" : "12ms"}</span></span>
          <span className={cn("transition-colors", isProcessing && "text-primary")}>Buffer: <span className="text-main">99.98%</span></span>
          <div className="h-3 w-px bg-border dark:bg-dark-border" />
          <span className="text-main">{new Date().toLocaleTimeString()} UTC</span>
        </div>
      </div>

      <div className="flex h-[calc(100vh-32px)] relative z-10 transition-colors">
        {/* Engineering Architecture Sidebar */}
        <aside className="w-64 bg-white dark:bg-slate-900 border-r border-border dark:border-dark-border flex flex-col p-6 transition-colors shadow-2xl lg:shadow-none z-40">
          <div className="mb-10 flex items-center gap-3 px-1">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <Zap size={22} className="fill-current" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-main">FLOWPAY</h1>
              <p className="text-[9px] font-bold text-sub uppercase tracking-[.2em] -mt-1 leading-none">Quantum Rail</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            <NavOption active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={Activity} label="System Dash" />
            <NavOption active={activeTab === 'wallet'} onClick={() => setActiveTab('wallet')} icon={Wallet} label="Capital Assets" />
            <NavOption active={activeTab === 'transfers'} onClick={() => setActiveTab('transfers')} icon={ArrowRightLeft} label="Neural Routing" />
            <NavOption active={activeTab === 'mpesa'} onClick={() => setActiveTab('mpesa')} icon={Smartphone} label="Mobile Liquidity" />
            <NavOption active={activeTab === 'sim'} onClick={() => setActiveTab('sim')} icon={Star} label="SIM Toolkit" />
            <NavOption active={activeTab === 'blueprint'} onClick={() => setActiveTab('blueprint')} icon={ShieldCheck} label="Protocol TRD" />
            <NavOption active={activeTab === 'diagnostics'} onClick={() => setActiveTab('diagnostics')} icon={Cpu} label="Sys Diagnostics" />
          </nav>

          <div className="pt-6 border-t border-border dark:border-dark-border mt-auto">
            <NavOption active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={Settings} label="Global Logic" />
          </div>
        </aside>

        {/* Primary Operational Area */}
        <main className="flex-1 overflow-y-auto bg-transparent relative">
          <div className="p-8 max-w-6xl mx-auto">
            {activeTab === 'dashboard' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <span className="label-caps inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-border dark:border-dark-border mb-4 shadow-sm">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                      Infrastructure Monitoring
                    </span>
                    <h2 className="text-4xl font-black tracking-tighter text-main">Central Operations</h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <button onClick={() => setShowNotifications(!showNotifications)} className={cn("p-3 bg-white dark:bg-slate-800 border border-border dark:border-dark-border rounded-xl transition-all relative", showNotifications ? "text-primary border-primary/30" : "text-sub hover:text-primary")}>
                        <Bell size={18} />
                        <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-white dark:border-slate-800" />
                      </button>
                      
                      <AnimatePresence>
                        {showNotifications && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="absolute top-full right-0 mt-3 w-80 bg-white dark:bg-slate-900 border border-border dark:border-dark-border rounded-2xl shadow-2xl p-4 z-[60] space-y-3"
                          >
                            <div className="flex items-center justify-between px-1 mb-2">
                              <span className="text-[10px] font-black uppercase tracking-widest text-sub">Notifications</span>
                              <button onClick={() => setShowNotifications(false)} className="text-[10px] font-black text-primary uppercase">Clear All</button>
                            </div>
                            <NotificationItem title="Liquidity Injection" desc="£ 5,000.00 added to Pool A from UK Vault." time="2m ago" type="success" />
                            <NotificationItem title="Network Congestion" desc="Higher latency detected on SWIFT rails." time="1h ago" type="warning" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <button className="px-5 py-2.5 bg-white dark:bg-slate-800 border border-border dark:border-dark-border rounded-xl text-xs font-bold text-main hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                      Network Logs
                    </button>
                    <button className="px-6 py-2.5 bg-primary text-white rounded-xl text-xs font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                      Liquidity Run
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatsCard 
                    label="Available Liquidity" 
                    value="£ 42,900.50" 
                    subValue="Institutional Pool A"
                    trend="up"
                    icon={TrendingUp} 
                  />
                  <StatsCard 
                    label="Rail Finality" 
                    value="15.2s" 
                    subValue="Quantum Optimized"
                    trend="down"
                    icon={Zap} 
                  />
                  <StatsCard 
                    label="Global SLA" 
                    value="8.4 hrs" 
                    subValue="System Average"
                    trend="down"
                    icon={ShieldCheck} 
                  />
                </div>

                <Suspense fallback={<div className="h-[360px] rounded-3xl border border-border dark:border-dark-border bg-white dark:bg-slate-900 p-6 text-sm text-sub">Loading telemetry…</div>}>
                  <MarketTelemetryCard rate={fxRate} source={fxSource} />
                </Suspense>
              </motion.div>
            )}

            {activeTab === 'transfers' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-border dark:border-dark-border shadow-sm">
                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-sub block mb-4">Capital Input (GBP)</span>
                      <div className="flex items-center gap-3">
                        <span className="text-3xl font-black text-sub">£</span>
                        <input 
                          type="number" 
                          value={amountInput}
                          onChange={(e) => setAmountInput(e.target.value)}
                          className="bg-transparent border-none text-4xl font-black text-main w-full outline-none p-0 focus:ring-0 font-mono tracking-tighter"
                        />
                      </div>
                      <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-sub">{isOnline ? 'Live routing synchronized' : 'Offline mode — using cached estimates'}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-border dark:border-dark-border shadow-sm text-right">
                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-sub block mb-4">Yield Forecast (KES)</span>
                      <div className="flex items-center justify-end gap-3">
                        <span className="text-4xl font-black text-main font-mono tracking-tighter">
                          {projectedReceive.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                      {isLoadingRoutes && <p className="mt-2 text-[10px] font-black uppercase tracking-widest text-primary">Optimizing routes…</p>}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-border dark:border-dark-border overflow-hidden shadow-xl">
                    {/* Grid Header */}
                    <div className="grid grid-cols-12 px-6 py-3 bg-gray-50 dark:bg-slate-800/50 border-b border-border dark:border-dark-border">
                      <div className="col-span-5"><span className="text-[9px] font-black uppercase tracking-widest text-sub">Liquidity Provider</span></div>
                      <div className="col-span-2 text-center"><span className="text-[9px] font-black uppercase tracking-widest text-sub">Latency</span></div>
                      <div className="col-span-2 text-center"><span className="text-[9px] font-black uppercase tracking-widest text-sub">FX Rate</span></div>
                      <div className="col-span-3 text-right"><span className="text-[9px] font-black uppercase tracking-widest text-sub">Status</span></div>
                    </div>

                    <div className="divide-y divide-border dark:divide-dark-border">
                      {routeError && (
                        <div className="px-6 py-4 text-sm text-amber-600 bg-amber-50 dark:bg-amber-500/10 border-b border-amber-200 dark:border-amber-500/20">{routeError}</div>
                      )}
                      {routes.map((route) => (
                        <div 
                          key={route.id} 
                          onClick={() => setSelectedRouteId(route.id)}
                          className={cn(
                            "grid grid-cols-12 items-center px-6 py-5 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-slate-800/80 group relative",
                            selectedRouteId === route.id && "bg-primary/5 dark:bg-primary/10"
                          )}
                        >
                          {selectedRouteId === route.id && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                          )}
                          <div className="col-span-5 flex items-center gap-4">
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center transition-all shadow-sm border",
                              selectedRouteId === route.id 
                                ? "bg-primary text-white border-primary" 
                                : "bg-white dark:bg-slate-800 text-sub border-border dark:border-dark-border"
                            )}>
                              {route.rail === PaymentRail.BANK && <Landmark size={18} />}
                              {route.rail === PaymentRail.MOBILE_MONEY && <Smartphone size={18} />}
                              {route.rail === PaymentRail.QUANTUM && <Cpu size={18} />}
                              {route.rail === PaymentRail.SWIFT && <Landmark size={18} className="opacity-50" />}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-black text-main">{route.provider}</p>
                                {route.isOptimal && (
                                  <span className="text-[7px] font-black px-1.5 py-0.5 bg-primary text-white rounded uppercase tracking-tighter">Optimal</span>
                                )}
                              </div>
                              <p className="text-[9px] text-sub uppercase font-bold tracking-widest">{route.rail}</p>
                            </div>
                          </div>
                          <div className="col-span-2 text-center">
                            <p className="text-xs font-black text-main font-mono">{route.estimatedTime}</p>
                          </div>
                          <div className="col-span-2 text-center">
                            <p className="text-xs font-black text-main font-mono">{route.exchangeRate.toFixed(2)}</p>
                            <p className="text-[8px] text-sub font-bold uppercase tracking-tighter">Rate Locked</p>
                          </div>
                          <div className="col-span-3 text-right">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-500 rounded-full border border-green-500/20 text-[9px] font-black uppercase tracking-widest">
                              <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse" />
                              Synchronized
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedRouteId && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.99 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={cn(
                        "p-6 rounded-2xl border transition-all flex items-start gap-4 shadow-sm",
                        routingPriority === 'speed' 
                          ? "bg-amber-500/5 border-amber-500/20" 
                          : "bg-primary/5 border-primary/20"
                      )}
                    >
                      <div className={cn(
                        "p-2.5 rounded-xl shrink-0",
                        routingPriority === 'speed' ? "bg-amber-500 text-white" : "bg-primary text-white"
                      )}>
                        <Zap size={18} className="fill-current" />
                      </div>
                      <div>
                        <p className={cn(
                          "text-xs font-black uppercase tracking-[0.2em] mb-2",
                          routingPriority === 'speed' ? "text-amber-800 dark:text-amber-400" : "text-primary"
                        )}>
                          {routingPriority === 'speed' ? "Hyper-Speed Engine Logic" : "Neural Route Optimization"}
                        </p>
                        <p className="text-xs text-sub leading-relaxed font-medium">
                          {selectedRoute?.rationale}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>

                <aside className="lg:col-span-4 space-y-6">
                  <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden ring-1 ring-white/10">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full translate-x-24 -translate-y-24 blur-[80px]" />
                    
                    <div className="flex items-center justify-between mb-8 opacity-60">
                      <span className="text-[10px] font-black uppercase tracking-widest">Final Execution</span>
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    </div>
                    
                    <div className="space-y-8 relative z-10">
                      <div className="space-y-4">
                        <div className="flex justify-between items-end border-b border-white/10 pb-6">
                          <div>
                            <p className="text-[10px] font-black uppercase text-blue-200/60 mb-2">Net Proceeds</p>
                            <p className="text-4xl font-black tracking-tighter">KES {projectedReceive.toLocaleString()}</p>
                          </div>
                        </div>

                        <div className="space-y-4 py-4">
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-white/40">
                            <span>Network Protocol</span>
                            <span className="text-white">MoonPay Core</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-white/40">
                            <span>Rail Latency</span>
                            <span className="text-primary font-mono">{selectedRoute?.estimatedTime}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-white/40">
                            <span>Execution Fee</span>
                            <span className="text-white font-mono">£ {selectedRoute?.fee.toFixed(2) ?? '0.00'}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-white/40">
                            <span>Intl Regulatory Surcharge</span>
                            <span className="text-amber-400 font-mono">£ {(amount * INTERNATIONAL_TX_CHARGE_PERCENTAGE).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-white/40">
                            <span>Compliance Check</span>
                            <span className="text-amber-400 font-mono">£ {CROSS_BORDER_COMPLIANCE_FEE.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={handleSend}
                        disabled={isProcessing || amount <= 0}
                        className="w-full bg-primary hover:bg-primary-hover text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-primary/40 transition-all active:scale-[0.97] disabled:opacity-50 disabled:grayscale group relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-white/10 translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                        <span className="relative z-10 flex items-center justify-center gap-3">
                          {isProcessing ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Synchronizing...
                            </>
                          ) : (
                            <>
                              Commit Transaction
                              <ArrowRight size={16} strokeWidth={3} />
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-8 bg-white dark:bg-slate-900 border border-border dark:border-dark-border rounded-3xl shadow-sm space-y-6">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-sub block mb-4">Neural Configuration</span>
                      <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-border dark:border-dark-border">
                        <p className="text-[9px] font-black text-main uppercase mb-3">Priority Weights</p>
                        <div className="flex gap-1 h-2 mb-4">
                          <div className="w-[60%] bg-primary rounded-full" />
                          <div className="w-[20%] bg-blue-500 rounded-full" />
                          <div className="w-[20%] bg-slate-300 dark:bg-slate-600 rounded-full" />
                        </div>
                        <div className="flex justify-between text-[8px] font-black text-sub uppercase">
                          <span className="text-primary">Yield 60%</span>
                          <span>Speed 20%</span>
                          <span>SLA 20%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border overflow-hidden relative shadow-xl">
                <div className="absolute inset-0 engineering-grid opacity-10 pointer-events-none" />
                <div className="flex justify-between items-center mb-10 relative z-10">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sub block mb-1">Execution History</span>
                    <h2 className="text-3xl font-black tracking-tighter text-main leading-none">Neural Audit Log</h2>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-3 bg-white dark:bg-slate-800 border border-border dark:border-dark-border rounded-xl text-sub hover:text-main transition-all"><ArrowDownLeft size={18} /></button>
                    <button className="p-3 bg-white dark:bg-slate-800 border border-border dark:border-dark-border rounded-xl text-sub hover:text-main transition-all"><ArrowUpRight size={18} /></button>
                  </div>
                </div>
                <div className="space-y-4 relative z-10">
                  <ActivityRow title="Payout: Global Invoice #8821" sub="M-Pesa Multi-Rail" amount="-145,000 KES" status="FINALIZED" time="12m ago" />
                  <ActivityRow title="Ingress: UK Alpha Agency" sub="SWIFT High-Priority" amount="+1,200 GBP" status="SETTLED" time="5h ago" highlight />
                  <ActivityRow title="FX Swap: GBP/KES Bridge" sub="Quantum Bridge Protocol" amount="0.00" status="SYNCED" time="1d ago" />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'wallet' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-xl">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sub block mb-8">Base Asset Reserves</span>
                <div className="space-y-6">
                  <CapitalAsset currency="GBP" amount="12,450.00" label="Primary Liquidity Pool" trend="+0.4%" />
                  <div className="p-px bg-gradient-to-r from-transparent via-border dark:via-dark-border to-transparent my-6" />
                  <CapitalAsset currency="KES" amount="420,500.00" label="Local Settlement Buffer" trend="Nominal" />
                  <div className="p-px bg-gradient-to-r from-transparent via-border dark:via-dark-border to-transparent my-6" />
                  <CapitalAsset currency="USDC" amount="2,100.00" label="Quantum Bridge Collateral" trend="+1.2%" />
                </div>
              </div>
              <div className="bg-slate-900 text-white rounded-3xl p-10 flex flex-col justify-between relative overflow-hidden ring-1 ring-white/10 shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full translate-x-32 -translate-y-32 blur-[100px]" />
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                    <Zap className="text-primary" size={24} />
                  </div>
                  <h3 className="text-3xl font-black tracking-tighter mb-4 text-white">Expand Infrastructure</h3>
                  <p className="text-white/50 text-sm leading-relaxed max-w-sm">Connect authorized high-velocity rails or local mobile liquidity endpoints to optimize neural routing paths.</p>
                </div>
                <button className="bg-white text-slate-950 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs mt-12 flex items-center justify-center gap-3 hover:bg-gray-100 transition-all shadow-xl shadow-white/5 relative z-10">
                  <Plus size={18} strokeWidth={3} /> Register New Rail Source
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'mpesa' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md">
                  <div className="flex items-center justify-between mb-10">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sub block mb-1">Mobile Liquidity Endpoints</span>
                      <h2 className="text-3xl font-black tracking-tighter text-main leading-none">Registered Rails</h2>
                    </div>
                    <div className="px-3 py-1 bg-green-500/10 text-green-500 text-[10px] font-black rounded-full border border-green-500/20 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                      Active Systems
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    {mpesaNumbers.map((item: any) => (
                      <div 
                        key={item.id} 
                        className={cn(
                          "p-6 rounded-2xl border transition-all relative overflow-hidden group",
                          item.id === 'primary' ? "bg-primary/5 border-primary/20" : "bg-white dark:bg-slate-900 border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-slate-800"
                        )}
                      >
                        <div className="flex items-center justify-between mb-6 relative z-10">
                          <div className="flex items-center gap-4">
                            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shadow-sm", item.id === 'primary' ? "bg-primary text-white" : "bg-white dark:bg-slate-800 text-sub border border-border dark:border-dark-border")}>
                              <Smartphone size={24} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-black text-main uppercase tracking-tight">{item.label}</p>
                                {item.verified && (
                                  <div className="flex items-center gap-1.5 text-[8px] font-black text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20 uppercase tracking-widest">
                                    <CheckCircle2 size={8} strokeWidth={3} /> Verified
                                  </div>
                                )}
                              </div>
                              <p className="text-xs text-sub font-mono tracking-tighter mt-0.5">{item.number}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-black text-sub uppercase tracking-widest mb-1">KYC STATUS</p>
                            <p className="text-xs font-black text-main uppercase">Tier 2 Enterprise</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-8 py-5 border-y border-border/50 dark:border-dark-border/50 mb-6 bg-gray-50/50 dark:bg-slate-800/30 -mx-6 px-6">
                          <div>
                            <p className="text-[9px] font-black text-sub uppercase tracking-widest mb-1 opacity-60">Unit Limit</p>
                            <p className="text-sm font-black text-main font-mono">{(item.transactionLimit || 150000).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-sub uppercase tracking-widest mb-1 opacity-60">24H Ceiling</p>
                            <p className="text-sm font-black text-main font-mono">{(item.dailyLimit || 500000).toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[9px] font-black text-sub uppercase tracking-widest mb-1 opacity-60">Monthly Max</p>
                            <p className="text-sm font-black text-main font-mono">{(item.monthlyLimit || 1500000).toLocaleString()}</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex justify-between items-end">
                            <p className="text-[9px] font-black text-sub uppercase tracking-widest">Throughput Utilization</p>
                            <p className="text-[9px] font-black text-main">{item.usage || 0}%</p>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${item.usage || 0}%` }}
                              transition={{ duration: 1.5, ease: [0.34, 1.56, 0.64, 1] }}
                              className={cn(
                                "h-full rounded-full transition-all shadow-[0_0_8px_rgba(var(--color-primary),0.5)]",
                                (item.usage || 0) > 90 ? "bg-orange-500" : "bg-primary"
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    {showAddMpesa ? (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="p-6 bg-primary/5 rounded-2xl border border-primary/20 space-y-4"
                      >
                        <p className="text-xs font-bold text-primary uppercase">Link New M-Pesa Number</p>
                        <input 
                          type="text" 
                          placeholder="+254 7XX XXX XXX" 
                          className="w-full bg-white dark:bg-slate-800 border border-border dark:border-dark-border p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                          value={newMpesaNumber}
                          onChange={(e) => setNewMpesaNumber(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              if (newMpesaNumber.length > 8) {
                                setMpesaNumbers([...mpesaNumbers, { 
                                  id: Date.now().toString(), 
                                  number: newMpesaNumber, 
                                  label: 'Secondary Wallet', 
                                  verified: true,
                                  dailyLimit: 300000,
                                  transactionLimit: 150000,
                                  monthlyLimit: 1000000,
                                  usage: 0
                                }]);
                                setNewMpesaNumber('');
                                setShowAddMpesa(false);
                              }
                            }}
                            className="bg-primary text-white px-4 py-2 rounded-lg text-xs font-bold shadow-lg shadow-primary/20"
                          >
                            Add Number
                          </button>
                          <button 
                            onClick={() => setShowAddMpesa(false)}
                            className="text-sub px-4 py-2 text-xs font-bold"
                          >
                            Cancel
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <button 
                        onClick={() => setShowAddMpesa(true)}
                        className="w-full p-6 border-2 border-dashed border-border dark:border-dark-border rounded-2xl text-sub font-black text-[10px] uppercase tracking-[0.3em] hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-main dark:hover:text-white transition-all flex items-center justify-center gap-3"
                      >
                        <Plus size={16} strokeWidth={3} /> Link Secondary Rail
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sub block mb-8">SIM Toolkit Integration</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 bg-slate-950 rounded-2xl text-white shadow-2xl ring-1 ring-white/10 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-white/10 rounded-xl"><Cpu size={16} className="text-primary" /></div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-200">Quantum Bridge</p>
                      </div>
                      <p className="text-[11px] text-white/50 mb-6 leading-relaxed">Direct M-Pesa to UK capital highway for real-time settlement logic.</p>
                      <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10">
                        <p className="text-[8px] font-black text-white/40 uppercase">State</p>
                        <p className="text-[8px] font-black text-green-400 uppercase flex items-center gap-2">
                          <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse" /> Sync Optimal
                        </p>
                      </div>
                    </div>
                    <div className="p-5 bg-white dark:bg-slate-800/50 rounded-2xl border border-border dark:border-dark-border group hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-primary/10 rounded-xl"><Activity size={16} className="text-primary" /></div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-sub">Predictive Flow AI</p>
                      </div>
                      <p className="text-[11px] text-sub mb-6 leading-relaxed">Anticipating network congestion across international payment rails.</p>
                      <div className="flex justify-between items-center group-hover:bg-primary/5 p-3 rounded-xl transition-all">
                        <p className="text-[8px] font-black text-sub uppercase">AI Model</p>
                        <p className="text-[8px] font-black text-main uppercase tracking-widest">SLA-Guard-v4</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className="bg-primary text-white rounded-3xl p-8 shadow-2xl shadow-primary/30 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-16 -translate-y-16 blur-3xl" />
                  <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Liquidity Guarantee</span>
                  <h3 className="text-3xl font-black mt-3 tracking-tighter">Instant Payout</h3>
                  <p className="text-[13px] opacity-70 mt-6 leading-relaxed font-medium">
                    UK settlements are routed through authorized liquidity pools ensuring &gt;12hr global rail finality for Kenyan freelancers.
                  </p>
                  <div className="mt-10 pt-10 border-t border-white/10 flex justify-between items-end">
                    <div>
                      <p className="text-[9px] font-black opacity-40 uppercase tracking-widest">Target Latency</p>
                      <p className="text-2xl font-black font-mono tracking-tighter text-white">~ 1.8 mins</p>
                    </div>
                    <Zap className="opacity-40 animate-pulse text-white" size={40} strokeWidth={3} />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'sim' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sub block mb-1">SIM Toolkit</span>
                      <h2 className="text-3xl font-black tracking-tighter text-main leading-none">Mobile Command Center</h2>
                    </div>
                    <div className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black rounded-full uppercase tracking-widest flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" /> Connected
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {SIM_TOOLKIT_ITEMS.map((item) => (
                      <div key={item.id} className="p-5 rounded-3xl border border-border dark:border-dark-border bg-slate-50 dark:bg-slate-800 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <p className="text-sm font-black text-main">{item.title}</p>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-sub mt-2">{item.description}</p>
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">{item.status}</span>
                        </div>
                        <button className="mt-4 w-full bg-primary text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-primary-hover transition-all">
                          Launch
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="lg:col-span-4 space-y-6">
                <div className="bg-primary text-white rounded-3xl p-8 shadow-2xl shadow-primary/30 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-16 -translate-y-16 blur-3xl" />
                  <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Toolset Overview</span>
                  <h3 className="text-3xl font-black mt-3 tracking-tighter">SIM Toolkit Ops</h3>
                  <p className="text-[13px] opacity-70 mt-6 leading-relaxed font-medium">
                    Use the SIM toolkit to manage M-Pesa command flows, network profiles, and airtime balance alerts from a single control plane.
                  </p>
                  <div className="mt-10 pt-10 border-t border-white/10 flex justify-between items-end">
                    <div>
                      <p className="text-[9px] font-black opacity-40 uppercase tracking-widest">Supported Network</p>
                      <p className="text-2xl font-black font-mono tracking-tighter text-white">Safaricom</p>
                    </div>
                    <Smartphone className="opacity-40 animate-pulse text-white" size={40} strokeWidth={3} />
                  </div>
                </div>
              </aside>
            </motion.div>
          )}

          {activeTab === 'blueprint' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-4xl space-y-10"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 border border-border dark:border-dark-border shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 engineering-grid opacity-10 pointer-events-none" />
                <div className="relative z-10">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary block mb-4">Architecture Specification v1.02</span>
                  <h2 className="text-4xl font-black tracking-tighter text-main mb-8 leading-none">Quantum Rail Protocol</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-8">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-main mb-4 border-l-4 border-primary pl-4">Network Selection</h4>
                        <p className="text-xs text-sub leading-relaxed">
                          Hybrid ISO 20022 compliant messaging with Liquidity Nodes for &lt; 60s finality. 
                          By utilizing pre-funded local nodes via <span className="text-primary font-bold">Airwallex</span> or <span className="text-primary font-bold">Currencycloud</span>, 
                          the system bypasses the 3-5 day SWIFT window.
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-main mb-4 border-l-4 border-primary pl-4">Local-to-Local Mirror</h4>
                        <p className="text-xs text-sub leading-relaxed">
                          Transactions never "cross" the ocean. Ledgers are synchronized in real-time. 
                          Collecting GBP in a London vault triggers a simultaneous release of KES from a Nairobi liquidity buffer.
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-2xl border border-border dark:border-dark-border">
                      <h4 className="text-xs font-black uppercase tracking-widest text-main mb-6">Neural Compliance Logic</h4>
                      <div className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg bg-green-500/20 text-green-500 flex items-center justify-center text-[10px] font-bold">1</div>
                          <div>
                            <p className="text-[10px] font-black text-main uppercase">Identity Sync (Alloy)</p>
                            <p className="text-[9px] text-sub uppercase">Instant KYC Orchestration</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-500 flex items-center justify-center text-[10px] font-bold">2</div>
                          <div>
                            <p className="text-[10px] font-black text-main uppercase">AML Screen (ComplyAdv)</p>
                            <p className="text-[9px] text-sub uppercase">Real-time PEP/Sanction Scan</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-[10px] font-bold">3</div>
                          <div>
                            <p className="text-[10px] font-black text-main uppercase">FX Hedge Lock</p>
                            <p className="text-[9px] text-sub uppercase">15-Min Volatility Guard</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-12 p-10 bg-slate-950 rounded-3xl border border-white/5 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-200 mb-8 relative z-10">Local-to-Local Physical Engine</h4>
                    
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                      <div className="text-center space-y-4">
                        <div className="w-20 h-20 bg-white/5 rounded-full border border-white/10 flex flex-col items-center justify-center">
                          <span className="text-xs font-black">UK</span>
                          <span className="text-[10px] font-black text-primary">VAULT</span>
                        </div>
                        <p className="text-[9px] font-black uppercase text-white/40">Ingress Rail</p>
                      </div>

                      <div className="flex-1 h-px bg-gradient-to-r from-primary/50 via-primary to-primary/50 relative">
                        <motion.div 
                          animate={{ x: [0, 200, 0] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                          className="absolute -top-1 w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_#2563eb]"
                        />
                        <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center">
                          <p className="text-[8px] font-black text-primary uppercase whitespace-nowrap">Neural Sync Protocol</p>
                          <p className="text-[7px] text-white/30 uppercase mt-1">Zero Physical Transfer</p>
                        </div>
                      </div>

                      <div className="text-center space-y-4">
                        <div className="w-20 h-20 bg-white/5 rounded-full border border-white/10 flex flex-col items-center justify-center">
                          <span className="text-xs font-black">KE</span>
                          <span className="text-[10px] font-black text-green-500">BUFFER</span>
                        </div>
                        <p className="text-[9px] font-black uppercase text-white/40">Egress Rail</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-12 p-6 bg-primary/5 rounded-2xl border border-primary/20 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest">Global Payout Efficiency</p>
                      <p className="text-xl font-black tracking-tighter text-main mt-1">Target Latency: 1.8 mins Avg.</p>
                    </div>
                    <button className="px-6 py-2.5 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20">
                      View API Docs
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'diagnostics' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl space-y-10"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 border border-border dark:border-dark-border shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 engineering-grid opacity-10 pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary block mb-4">Core Systems Audit</span>
                      <h2 className="text-4xl font-black tracking-tighter text-main leading-none">Global Diagnostics</h2>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-500 rounded-full border border-green-500/20">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-[9px] font-black uppercase tracking-widest">Live: Operational</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <DiagnosticStat label="Latency" value="0.8ms" trend="Optimal" icon={Zap} />
                    <DiagnosticStat label="Uptime" value="99.99%" trend="Steady" icon={Activity} />
                    <DiagnosticStat label="Node Health" value="100%" trend="Connected" icon={Cpu} />
                  </div>

                  <div className="bg-slate-950 rounded-3xl p-8 border border-white/5 space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-200/60 mb-2">Protocol Log Stream</h4>
                    <div className="space-y-4">
                      <DiagnosticLog title="Quantum Rail Sync" status="operational" details="Mirroring ledgers between London/Nairobi vaults." />
                      <DiagnosticLog title="Liquidity Pool A" status="operational" details="KES 12.4M buffer verified. Rebalancing initiated." />
                      <DiagnosticLog title="AML Logic Engine" status="operational" details="Scanning incoming ACH batch. 0 flags detected." />
                      <DiagnosticLog title="FX Hedge Lock" status="warning" details="Market volatility detected. Locking at 154.5 KES/GBP." />
                    </div>
                  </div>

                  <div className="mt-12 flex justify-between items-center">
                    <p className="text-[9px] text-sub font-medium uppercase tracking-widest">Last scan completed at {new Date().toLocaleTimeString()} UTC</p>
                    <button className="px-8 py-4 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95">
                      Relaunch System Scan
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-4xl space-y-10"
            >
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sub block mb-2">Protocol Parameters</span>
                <h2 className="text-4xl font-black tracking-tighter text-main">System Config</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <section className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><BarChart3 size={20} /></div>
                    <h3 className="text-xl font-black tracking-tight text-main">Logic Identity</h3>
                  </div>
                  <div className="space-y-5">
                    <ConfigRow label="Freelance Agent ID" value="KTH-8829-X" />
                    <ConfigRow label="Validation Level" value="Tier 2 (FCA)" />
                    <div onClick={() => setIsDark(!isDark)} className="group cursor-pointer">
                      <ConfigRow label="Engine Visual Mode" value={isDark ? "DARK_OPTIC" : "LIGHT_OPTIC"} />
                    </div>
                  </div>
                </section>

                <section className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><Bell size={20} /></div>
                    <h3 className="text-xl font-black tracking-tight text-main">Telemetry</h3>
                  </div>
                  <div className="space-y-5">
                    <ConfigRow label="Push Status" value="ACTIVE" />
                    <ConfigRow label="Log Rotation" value="WEEKLY" />
                    <ConfigRow label="Volatility Alerts" value="ENABLED" />
                  </div>
                </section>

                <section className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md space-y-8 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><ShieldCheck size={20} /></div>
                      <h3 className="text-xl font-black tracking-tight text-main">Security Core</h3>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
                    <ConfigRow label="Auth Protocol" value="BIOMETRIC_2FA" />
                    <ConfigRow label="API Status" value="READ_ONLY" />
                    <ConfigRow label="Vault Timeout" value="600 SEC" />
                    <ConfigRow label="Hardware Key" value="UNLINKED" />
                  </div>
                  <div className="pt-8 border-t border-border dark:border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <p className="text-[11px] text-sub max-w-sm leading-relaxed font-medium">
                      PURGE_CORE: Purging will permanently delete all local cryptographic keys and cached neural routes. This action is irreversible.
                    </p>
                    <button className="bg-red-500/10 text-red-500 border border-red-500/20 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10">
                      Purge Core State
                    </button>
                  </div>
                </section>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  </div>
    </ErrorBoundary>
  );
}

function StatsCard({ label, value, subValue, trend, icon: Icon }: any) {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-border dark:border-dark-border shadow-md transition-all hover:shadow-xl group relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full translate-x-12 -translate-y-12 blur-2xl group-hover:bg-primary/10 transition-all" />
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-2xl border border-border dark:border-dark-border group-hover:scale-110 transition-transform">
          <Icon className="text-primary" size={20} />
        </div>
        <div className={cn(
          "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border",
          trend === 'up' ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-blue-500/10 text-blue-500 border-blue-500/20"
        )}>
          {trend === 'up' ? "Optimal" : "Nominal"}
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-sub mb-1">{label}</p>
        <h3 className="text-2xl font-black tracking-tighter text-main leading-none mb-2">{value}</h3>
        <p className="text-[9px] font-black text-sub uppercase tracking-widest">{subValue}</p>
      </div>
    </div>
  );
}

function NavOption({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all relative group overflow-hidden border border-transparent",
        active 
          ? "bg-primary text-white shadow-lg shadow-primary/20 border-primary/20" 
          : "text-sub hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-main dark:hover:text-white"
      )}
    >
      <Icon size={18} className={cn("transition-transform duration-300", active ? "scale-110" : "group-hover:scale-110")} />
      <span className="text-[11px] font-black uppercase tracking-widest">{label}</span>
      
      {active && (
        <motion.div 
          layoutId="sidebar-active"
          className="absolute left-0 top-0 w-1 h-full bg-white opacity-40" 
        />
      )}
    </button>
  );
}

function NotificationItem({ title, desc, time, type }: any) {
  return (
    <div className="p-3 bg-gray-50 rounded-xl border border-border group cursor-pointer hover:bg-gray-100 transition-all">
      <div className="flex justify-between items-start mb-1">
        <span className={cn("text-[10px] font-bold uppercase", type === 'success' ? "text-green-600" : "text-amber-600")}>
          {type}
        </span>
        <span className="text-[9px] font-bold text-gray-400 uppercase">{time}</span>
      </div>
      <p className="text-xs font-bold text-main group-hover:text-primary transition-colors">{title}</p>
      <p className="text-[11px] text-sub leading-tight mt-0.5">{desc}</p>
    </div>
  );
}

function CapitalAsset({ currency, amount, label, trend }: any) {
  return (
    <div className="flex items-center justify-between group">
      <div>
        <p className="text-[9px] uppercase font-black text-sub mb-2 tracking-[0.2em] opacity-60">{label}</p>
        <div className="flex items-baseline gap-3">
          <span className="text-lg font-black text-primary">{currency}</span>
          <span className="text-3xl font-black text-main font-mono tracking-tighter">{amount}</span>
        </div>
      </div>
      <div className={cn(
        "px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border",
        trend.includes('+') 
          ? "bg-green-500/10 text-green-500 border-green-500/20" 
          : "bg-blue-500/10 text-blue-500 border-blue-500/20"
      )}>
        {trend}
      </div>
    </div>
  );
}

function DiagnosticStat({ label, value, trend, icon: Icon }: any) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-border dark:border-dark-border group hover:border-primary/30 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-primary/10 rounded-xl text-primary group-hover:scale-110 transition-transform"><Icon size={16} /></div>
        <span className="text-[9px] font-black uppercase tracking-widest text-green-500">{trend}</span>
      </div>
      <p className="text-[10px] font-black text-sub uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-black text-main tracking-tighter">{value}</p>
    </div>
  );
}

function DiagnosticLog({ title, status, details }: any) {
  return (
    <div className="flex items-start gap-4 py-4 border-b border-white/5 last:border-0 group">
      <div className={cn(
        "w-2 h-2 rounded-full mt-1.5 shadow-[0_0_8px]",
        status === 'operational' ? "bg-green-500 shadow-green-500/20" : "bg-amber-500 shadow-amber-500/20"
      )} />
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[11px] font-black text-white group-hover:text-primary transition-colors uppercase tracking-widest">{title}</p>
          <p className={cn(
            "text-[9px] font-black uppercase tracking-widest",
            status === 'operational' ? "text-green-500" : "text-amber-500"
          )}>{status}</p>
        </div>
        <p className="text-[10px] text-white/40 leading-relaxed font-medium">{details}</p>
      </div>
    </div>
  );
}

function ConfigRow({ label, value }: any) {
  return (
    <div className="flex justify-between items-center group py-1 border-b border-border/10">
      <span className="text-[10px] font-black text-sub uppercase tracking-widest group-hover:text-main transition-colors">{label}</span>
      <span className="text-xs font-black text-main font-mono tracking-tighter">{value}</span>
    </div>
  );
}

function ActivityRow({ title, sub, amount, status, time, highlight }: any) {
  return (
    <div className="flex items-center justify-between group py-4 hover:px-4 hover:bg-gray-50 dark:hover:bg-slate-800 transition-all rounded-2xl border border-transparent hover:border-border dark:hover:border-dark-border">
      <div className="flex items-center gap-5">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm ring-1 ring-inset",
          highlight 
            ? "bg-primary/10 text-primary ring-primary/30" 
            : "bg-gray-100 dark:bg-slate-800 text-sub ring-border/50 dark:ring-dark-border/50"
        )}>
          {highlight ? <TrendingUp size={20} /> : (amount.startsWith('-') ? <TrendingDown size={20} className="text-amber-500" /> : <ArrowRightLeft size={20} />)}
        </div>
        <div>
          <p className="text-sm font-black text-main group-hover:text-primary transition-colors tracking-tight">{title}</p>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-[9px] text-sub font-black uppercase tracking-[0.15em]">{sub}</p>
            <div className="w-1 h-1 rounded-full bg-border dark:bg-dark-border" />
            <p className="text-[9px] text-sub font-black uppercase tracking-[0.15em]">{time}</p>
          </div>
        </div>
      </div>
      <div className="text-right">
        <p className={cn(
          "text-sm font-black font-mono tracking-tighter",
          amount.startsWith('+') ? "text-primary" : "text-main"
        )}>
          {amount}
        </p>
        <div className="flex items-center justify-end gap-2 mt-1">
          <div className={cn(
            "w-1.5 h-1.5 rounded-full animate-pulse",
            status === 'SETTLED' || status === 'FINALIZED' || status === 'SYNCED' ? "bg-green-500" : "bg-amber-500"
          )} />
          <p className={cn(
            "text-[9px] font-black uppercase tracking-widest",
            status === 'SETTLED' || status === 'FINALIZED' || status === 'SYNCED' ? "text-green-500" : "text-amber-500"
          )}>
            {status}
          </p>
        </div>
      </div>
    </div>
  );
}
