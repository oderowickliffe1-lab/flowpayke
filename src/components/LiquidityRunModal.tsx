import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Zap, 
  CheckCircle2, 
  RefreshCw, 
  ArrowRight, 
  Building2, 
  Smartphone, 
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LiquidityRunModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunComplete: (amountGbp: number, amountKes: number) => void;
}

export const LiquidityRunModal: React.FC<LiquidityRunModalProps> = ({
  isOpen,
  onClose,
  onRunComplete
}) => {
  const [gbpInput, setGbpInput] = useState<number>(5000);
  const [isRunning, setIsRunning] = useState(false);
  const [step, setStep] = useState<number>(0);

  if (!isOpen) return null;

  const calculatedKes = Math.round(gbpInput * 154.5);

  const handleStartLiquidityRun = () => {
    setIsRunning(true);
    setStep(1);

    setTimeout(() => {
      setStep(2);
      setTimeout(() => {
        setStep(3);
        setTimeout(() => {
          setStep(4);
          setTimeout(() => {
            onRunComplete(gbpInput, calculatedKes);
            setIsRunning(false);
            setStep(0);
            onClose();
          }, 1200);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-slate-900 border border-border dark:border-dark-border w-full max-w-md rounded-3xl p-8 shadow-2xl relative overflow-hidden space-y-6"
        >
          <button 
            onClick={onClose}
            disabled={isRunning}
            className="absolute top-6 right-6 p-2 text-sub hover:text-main rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl border border-emerald-500/20">
              <Zap size={22} />
            </div>
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500 block">Automated Treasury</span>
              <h3 className="text-2xl font-black text-main tracking-tight">Execute Liquidity Run</h3>
            </div>
          </div>

          <p className="text-xs text-sub leading-relaxed">
            Instantly rebalance capital reserves between the UK Vault (GBP) and the Nairobi M-Pesa Settlement Buffer (KES) at guaranteed wholesale FX rates.
          </p>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Injection Volume (GBP)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-sm font-black text-sub">£</span>
                <input 
                  type="number" 
                  value={gbpInput}
                  disabled={isRunning}
                  onChange={(e) => setGbpInput(Number(e.target.value))}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border pl-8 pr-4 py-3 rounded-xl text-sm font-mono font-black text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-black uppercase text-sub block">Target M-Pesa Buffer</span>
                <span className="text-lg font-black font-mono text-emerald-500">+ KES {calculatedKes.toLocaleString()}</span>
              </div>
              <TrendingUp className="text-emerald-500" size={24} />
            </div>
          </div>

          {/* PROCESS PROGRESS STEPS */}
          {isRunning && (
            <div className="p-4 bg-gray-50 dark:bg-slate-800/80 rounded-2xl border border-border dark:border-dark-border space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-main">
                <RefreshCw size={14} className="animate-spin text-emerald-500" />
                <span>Executing Automated Liquidity Sweep...</span>
              </div>

              <div className="space-y-1.5 text-[10px] font-mono">
                <div className={cn("flex items-center justify-between", step >= 1 ? "text-emerald-500 font-bold" : "text-sub")}>
                  <span>1. UK Vault Reserve Verification</span>
                  {step >= 1 && <CheckCircle2 size={12} />}
                </div>
                <div className={cn("flex items-center justify-between", step >= 2 ? "text-emerald-500 font-bold" : "text-sub")}>
                  <span>2. Wholesale FX Spot Rate Lock (154.5)</span>
                  {step >= 2 && <CheckCircle2 size={12} />}
                </div>
                <div className={cn("flex items-center justify-between", step >= 3 ? "text-emerald-500 font-bold" : "text-sub")}>
                  <span>3. Safaricom B2C Float Injection</span>
                  {step >= 3 && <CheckCircle2 size={12} />}
                </div>
                <div className={cn("flex items-center justify-between", step >= 4 ? "text-emerald-500 font-bold" : "text-sub")}>
                  <span>4. Ledger Finality Synchronized</span>
                  {step >= 4 && <CheckCircle2 size={12} />}
                </div>
              </div>
            </div>
          )}

          {!isRunning && (
            <button 
              onClick={handleStartLiquidityRun}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3.5 rounded-2xl font-black uppercase text-xs tracking-wider transition-all shadow-xl shadow-emerald-600/20 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Zap size={16} /> Start Liquidity Sweep
            </button>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
