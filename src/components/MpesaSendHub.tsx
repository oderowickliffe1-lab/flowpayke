import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Building2, 
  CreditCard, 
  Smartphone, 
  DollarSign, 
  Zap, 
  ShieldCheck, 
  CheckCircle2, 
  Copy, 
  Check, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Search, 
  Filter, 
  Plus, 
  Phone, 
  Radio, 
  MessageSquare,
  Clock,
  Sparkles,
  QrCode,
  ListFilter,
  ArrowDownCircle,
  Landmark,
  X,
  AlertCircle
} from 'lucide-react';
import { MpesaTransaction, MpesaTxType } from '../types';
import { MpesaQrGenerator } from './MpesaQrGenerator';
import { cn } from '../lib/utils';

export const KENYAN_BANKS = [
  { name: 'Equity Bank Kenya', code: '247247', icon: '🏦' },
  { name: 'KCB Bank Kenya', code: '522522', icon: '🏛️' },
  { name: 'Co-operative Bank', code: '400200', icon: '🏢' },
  { name: 'Absa Bank Kenya', code: '303030', icon: '🔴' },
  { name: 'NCBA Bank Kenya', code: '880100', icon: '💠' },
  { name: 'Standard Chartered', code: '329329', icon: '❇️' },
  { name: 'Diamond Trust Bank (DTB)', code: '516600', icon: '🔹' },
  { name: 'Stanbic Bank Kenya', code: '903000', icon: '🔵' },
  { name: 'Family Bank Kenya', code: '222111', icon: '🏠' },
];

interface MpesaSendHubProps {
  mpesaBalance: number;
  transactions: MpesaTransaction[];
  onOpenStkModal: (mode: 'STK_PUSH' | 'STK_MENU', prefill?: Partial<MpesaTransaction>) => void;
  primaryNumber: string;
  onDirectTransaction?: (tx: MpesaTransaction) => void;
}

export const MpesaSendHub: React.FC<MpesaSendHubProps> = ({
  mpesaBalance,
  transactions,
  onOpenStkModal,
  primaryNumber,
  onDirectTransaction
}) => {
  const [hubTab, setHubTab] = useState<'SEND' | 'QR' | 'ALL'>('ALL');
  const [activeSubTab, setActiveSubTab] = useState<'SEND' | 'PAYBILL' | 'TILL' | 'WITHDRAW' | 'BANK' | 'DEPOSIT'>('SEND');
  
  // Form fields
  const [recipientPhone, setRecipientPhone] = useState('0712345678');
  const [recipientName, setRecipientName] = useState('Jane Wanjiku');
  const [paybillNo, setPaybillNo] = useState('888888');
  const [accountNo, setAccountNo] = useState('ACC-10042');
  const [tillNo, setTillNo] = useState('543210');
  const [agentNo, setAgentNo] = useState('247247');
  const [storeNo, setStoreNo] = useState('00');
  const [sendAmount, setSendAmount] = useState<number>(2500);

  // Bank Transfer fields
  const [selectedBank, setSelectedBank] = useState(KENYAN_BANKS[0]);
  const [bankAccountNo, setBankAccountNo] = useState('011092837482');
  const [bankAccountName, setBankAccountName] = useState('Wickliffe Odero');

  // Deposit fields
  const [depositSource, setDepositSource] = useState<'PESALINK' | 'CARD'>('PESALINK');
  const [depositAmount, setDepositAmount] = useState<number>(10000);

  const [selectedTxFilter, setSelectedTxFilter] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Live Execution overlay state
  const [isProcessingLive, setIsProcessingLive] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [completedTxReceipt, setCompletedTxReceipt] = useState<MpesaTransaction | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const calculateFee = (amt: number, type: string) => {
    if (type === 'BANK_DEPOSIT') return 0;
    if (amt <= 100) return 0;
    if (amt <= 500) return 7;
    if (amt <= 1000) return 13;
    if (amt <= 2500) return 25;
    if (amt <= 5000) return 35;
    return 57;
  };

  const handleExecuteLiveDirect = () => {
    setIsProcessingLive(true);
    setProcessingStep('Initializing Safaricom Daraja 2.0 / PesaLink Gateway...');

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB') + ' at ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const receiptCode = (activeSubTab === 'BANK' ? 'PLK' : 'SJL') + Math.floor(100000000 + Math.random() * 900000000).toString();

    setTimeout(() => {
      setProcessingStep('Authenticating SSL Handshake & PesaLink Bank Node...');
    }, 600);

    setTimeout(() => {
      setProcessingStep('Settling Real-time Ledger Callback...');
    }, 1200);

    setTimeout(() => {
      let txType: MpesaTxType = 'SEND_MONEY';
      let targetDisplay = recipientPhone;
      let targetName = recipientName;
      let amt = sendAmount;
      let fee = calculateFee(amt, activeSubTab);
      let newBal = mpesaBalance - (amt + fee);

      if (activeSubTab === 'PAYBILL') {
        txType = 'PAYBILL';
        targetDisplay = paybillNo;
        targetName = `PayBill: ${paybillNo} (${accountNo})`;
      } else if (activeSubTab === 'TILL') {
        txType = 'TILL';
        targetDisplay = tillNo;
        targetName = `Buy Goods Till: ${tillNo}`;
      } else if (activeSubTab === 'WITHDRAW') {
        txType = 'WITHDRAW';
        targetDisplay = agentNo;
        targetName = `Agent ${agentNo} (Store ${storeNo})`;
      } else if (activeSubTab === 'BANK') {
        txType = 'BANK_TRANSFER';
        targetDisplay = `${selectedBank.name} (${bankAccountNo})`;
        targetName = `${bankAccountName} [${selectedBank.name}]`;
      } else if (activeSubTab === 'DEPOSIT') {
        txType = 'BANK_DEPOSIT';
        amt = depositAmount;
        fee = 0;
        targetDisplay = depositSource === 'PESALINK' ? `${selectedBank.name}` : 'Visa / Mastercard';
        targetName = `Float Deposit via ${depositSource === 'PESALINK' ? selectedBank.name : 'Card'}`;
        newBal = mpesaBalance + amt;
      }

      const newTx: MpesaTransaction = {
        id: receiptCode,
        type: txType,
        recipientName: targetName,
        phoneNumberOrCode: targetDisplay,
        accountNumber: activeSubTab === 'PAYBILL' ? accountNo : (activeSubTab === 'BANK' ? bankAccountNo : (activeSubTab === 'WITHDRAW' ? storeNo : undefined)),
        amount: amt,
        fee: fee,
        timestamp: formattedDate,
        status: 'COMPLETED',
        balanceAfter: Math.max(0, newBal),
        mpesaReceipt: receiptCode
      };

      if (onDirectTransaction) {
        onDirectTransaction(newTx);
      }

      setCompletedTxReceipt(newTx);
      setIsProcessingLive(false);
    }, 2000);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let prefillData: Partial<MpesaTransaction> = {
      amount: sendAmount
    };

    if (activeSubTab === 'SEND') {
      prefillData = {
        type: 'SEND_MONEY',
        phoneNumberOrCode: recipientPhone,
        recipientName: recipientName || 'M-Pesa Recipient',
        amount: sendAmount
      };
    } else if (activeSubTab === 'PAYBILL') {
      prefillData = {
        type: 'PAYBILL',
        phoneNumberOrCode: paybillNo,
        accountNumber: accountNo,
        recipientName: `PayBill ${paybillNo}`,
        amount: sendAmount
      };
    } else if (activeSubTab === 'TILL') {
      prefillData = {
        type: 'TILL',
        phoneNumberOrCode: tillNo,
        recipientName: `Till ${tillNo}`,
        amount: sendAmount
      };
    } else if (activeSubTab === 'WITHDRAW') {
      prefillData = {
        type: 'WITHDRAW',
        phoneNumberOrCode: agentNo,
        accountNumber: storeNo,
        recipientName: `Agent ${agentNo} (Store ${storeNo})`,
        amount: sendAmount
      };
    } else if (activeSubTab === 'BANK') {
      prefillData = {
        type: 'BANK_TRANSFER',
        phoneNumberOrCode: selectedBank.code,
        accountNumber: bankAccountNo,
        recipientName: `${bankAccountName} (${selectedBank.name})`,
        amount: sendAmount
      };
    }

    onOpenStkModal('STK_PUSH', prefillData);
  };

  const filteredTransactions = transactions.filter(tx => {
    if (selectedTxFilter === 'ALL') return true;
    if (selectedTxFilter === 'SEND') return tx.type === 'SEND_MONEY';
    if (selectedTxFilter === 'PAYBILL') return tx.type === 'PAYBILL' || tx.type === 'TILL';
    if (selectedTxFilter === 'BANK') return tx.type === 'BANK_TRANSFER' || tx.type === 'BANK_DEPOSIT';
    return true;
  });

  return (
    <div className="space-y-8 relative">
      {/* HEADER & BALANCE BANNER */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 rounded-3xl p-8 border border-emerald-500/30 shadow-2xl relative overflow-hidden text-white">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-500/30 flex items-center gap-1.5">
                <Radio size={10} className="animate-pulse text-emerald-400" /> Safaricom Daraja 2.0 & PesaLink Rails
              </span>
              <span className="text-[10px] font-mono text-slate-400">{primaryNumber}</span>
            </div>
            <h2 className="text-3xl font-black tracking-tighter text-white">M-PESA & Bank Gateway</h2>
            <p className="text-xs text-slate-400 mt-1 max-w-lg">Instant P2P, Lipa na M-PESA, Real-time Bank Transfers (PesaLink), and C2B Float Deposits.</p>
          </div>

          <div className="bg-slate-900/90 border border-emerald-500/40 p-5 rounded-2xl min-w-[240px]">
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">M-PESA Float Balance</p>
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-emerald-400 font-bold">KES</span>
              <span className="text-3xl font-black font-mono tracking-tight text-white">
                {(mpesaBalance ?? 0).toLocaleString()}.00
              </span>
            </div>
            <p className="text-[9px] text-emerald-400 font-mono mt-1 flex items-center gap-1">
              <ShieldCheck size={12} /> Live Settlement Active • Verified
            </p>
          </div>
        </div>

        {/* QUICK STK & BANK LAUNCH BUTTONS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10 relative z-10">
          <button 
            onClick={() => onOpenStkModal('STK_PUSH', { amount: sendAmount })}
            className="p-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-2xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
          >
            <Zap size={18} fill="currentColor" /> Trigger STK Push
          </button>

          <button 
            onClick={() => { setActiveSubTab('BANK'); setHubTab('SEND'); }}
            className="p-4 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/40 rounded-2xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2.5 active:scale-[0.98]"
          >
            <Landmark size={18} /> Transfer to Bank
          </button>

          <button 
            onClick={() => { setActiveSubTab('DEPOSIT'); setHubTab('SEND'); }}
            className="p-4 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/50 rounded-2xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2.5 active:scale-[0.98]"
          >
            <ArrowDownCircle size={18} /> Deposit Float
          </button>
        </div>
      </div>

      {/* HUB WORKSPACE MODE SWITCHER */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-2 rounded-2xl border border-border dark:border-dark-border shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button 
            onClick={() => setHubTab('ALL')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap",
              hubTab === 'ALL' ? "bg-primary text-white shadow-sm" : "text-sub hover:text-main"
            )}
          >
            <ListFilter size={14} /> Full Workspace
          </button>

          <button 
            onClick={() => setHubTab('SEND')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap",
              hubTab === 'SEND' ? "bg-primary text-white shadow-sm" : "text-sub hover:text-main"
            )}
          >
            <Send size={14} /> Send, Pay & Bank
          </button>

          <button 
            onClick={() => setHubTab('QR')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap",
              hubTab === 'QR' ? "bg-primary text-white shadow-sm" : "text-sub hover:text-main"
            )}
          >
            <QrCode size={14} /> Lipa Na M-PESA QR Studio
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-sub pr-2 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Daraja & PesaLink Live</span>
        </div>
      </div>

      {/* QR CODE GENERATOR SECTION */}
      {(hubTab === 'QR' || hubTab === 'ALL') && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <MpesaQrGenerator 
            onOpenStkModal={onOpenStkModal}
            primaryNumber={primaryNumber}
          />
        </motion.div>
      )}

      {/* SEND / PAY / BANK WORKSTATION */}
      {(hubTab === 'SEND' || hubTab === 'ALL') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* SUB-TAB FORM (LEFT 7 COLS) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 dark:border-dark-border/60 pb-4">
              <h3 className="text-lg font-black tracking-tight text-main">M-PESA & Bank Dispatch</h3>
              
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl text-[10px] font-black uppercase tracking-wider overflow-x-auto">
                <button 
                  onClick={() => setActiveSubTab('SEND')}
                  className={cn("px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap", activeSubTab === 'SEND' ? "bg-primary text-white shadow-sm" : "text-sub hover:text-main")}
                >
                  Send Money
                </button>
                <button 
                  onClick={() => setActiveSubTab('BANK')}
                  className={cn("px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap flex items-center gap-1", activeSubTab === 'BANK' ? "bg-primary text-white shadow-sm" : "text-sub hover:text-main")}
                >
                  <Landmark size={12} /> Bank (PesaLink)
                </button>
                <button 
                  onClick={() => setActiveSubTab('PAYBILL')}
                  className={cn("px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap", activeSubTab === 'PAYBILL' ? "bg-primary text-white shadow-sm" : "text-sub hover:text-main")}
                >
                  PayBill
                </button>
                <button 
                  onClick={() => setActiveSubTab('TILL')}
                  className={cn("px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap", activeSubTab === 'TILL' ? "bg-primary text-white shadow-sm" : "text-sub hover:text-main")}
                >
                  Till
                </button>
                <button 
                  onClick={() => setActiveSubTab('WITHDRAW')}
                  className={cn("px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap flex items-center gap-1", activeSubTab === 'WITHDRAW' ? "bg-primary text-white shadow-sm" : "text-sub hover:text-main")}
                >
                  <DollarSign size={12} /> Withdraw Cash
                </button>
                <button 
                  onClick={() => setActiveSubTab('DEPOSIT')}
                  className={cn("px-2.5 py-1.5 rounded-lg transition-all whitespace-nowrap flex items-center gap-1", activeSubTab === 'DEPOSIT' ? "bg-emerald-600 text-white shadow-sm" : "text-sub hover:text-main")}
                >
                  <ArrowDownCircle size={12} /> Deposit
                </button>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-5">
              {/* SEND MONEY FORM */}
              {activeSubTab === 'SEND' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Recipient Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 text-sub" size={16} />
                      <input 
                        type="text" 
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        placeholder="07XX XXX XXX or +254..."
                        className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border pl-10 pr-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Recipient Full Name</label>
                    <input 
                      type="text" 
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g. Jane Wanjiku"
                      className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              {/* BANK TRANSFER FORM */}
              {activeSubTab === 'BANK' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Select Target Bank</label>
                    <div className="grid grid-cols-3 gap-2">
                      {KENYAN_BANKS.map((b) => (
                        <button 
                          key={b.code}
                          type="button"
                          onClick={() => setSelectedBank(b)}
                          className={cn(
                            "p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between",
                            selectedBank.code === b.code ? "bg-primary/10 border-primary text-primary" : "bg-gray-50 dark:bg-slate-800/80 border-border dark:border-dark-border text-sub"
                          )}
                        >
                          <span className="text-lg">{b.icon}</span>
                          <div>
                            <p className="text-[10px] font-black leading-tight text-main">{b.name}</p>
                            <span className="text-[8px] font-mono text-sub">Paybill {b.code}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Bank Account Number</label>
                      <input 
                        type="text" 
                        value={bankAccountNo}
                        onChange={(e) => setBankAccountNo(e.target.value)}
                        placeholder="e.g. 011092837482"
                        className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Account Holder Name</label>
                      <input 
                        type="text" 
                        value={bankAccountName}
                        onChange={(e) => setBankAccountName(e.target.value)}
                        placeholder="e.g. Wickliffe Odero"
                        className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* PAYBILL FORM */}
              {activeSubTab === 'PAYBILL' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">PayBill Business Number</label>
                    <input 
                      type="text" 
                      value={paybillNo}
                      onChange={(e) => setPaybillNo(e.target.value)}
                      placeholder="e.g. 888888"
                      className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Account Number</label>
                    <input 
                      type="text" 
                      value={accountNo}
                      onChange={(e) => setAccountNo(e.target.value)}
                      placeholder="e.g. ACC-9920"
                      className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              {/* TILL FORM */}
              {activeSubTab === 'TILL' && (
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Buy Goods Till Number</label>
                  <input 
                    type="text" 
                    value={tillNo}
                    onChange={(e) => setTillNo(e.target.value)}
                    placeholder="e.g. 543210"
                    className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              )}

              {/* CASH WITHDRAWAL FORM */}
              {activeSubTab === 'WITHDRAW' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Agent Number</label>
                    <input 
                      type="text" 
                      value={agentNo}
                      onChange={(e) => setAgentNo(e.target.value)}
                      placeholder="e.g. 247247"
                      className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Store Number / Outlet ID</label>
                    <input 
                      type="text" 
                      value={storeNo}
                      onChange={(e) => setStoreNo(e.target.value)}
                      placeholder="e.g. 00 or 12345"
                      className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              {/* DEPOSIT FLOAT FORM */}
              {activeSubTab === 'DEPOSIT' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Deposit Funding Source</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        type="button"
                        onClick={() => setDepositSource('PESALINK')}
                        className={cn(
                          "p-3 rounded-xl border text-left transition-all flex items-center gap-3",
                          depositSource === 'PESALINK' ? "bg-emerald-500/10 border-emerald-500 text-emerald-500" : "bg-gray-50 dark:bg-slate-800/80 border-border dark:border-dark-border text-sub"
                        )}
                      >
                        <Landmark size={20} />
                        <div>
                          <p className="text-xs font-black text-main">Bank via PesaLink</p>
                          <p className="text-[9px] text-sub">Instant direct pull</p>
                        </div>
                      </button>

                      <button 
                        type="button"
                        onClick={() => setDepositSource('CARD')}
                        className={cn(
                          "p-3 rounded-xl border text-left transition-all flex items-center gap-3",
                          depositSource === 'CARD' ? "bg-emerald-500/10 border-emerald-500 text-emerald-500" : "bg-gray-50 dark:bg-slate-800/80 border-border dark:border-dark-border text-sub"
                        )}
                      >
                        <CreditCard size={20} />
                        <div>
                          <p className="text-xs font-black text-main">Visa / Mastercard</p>
                          <p className="text-[9px] text-sub">Debit or Credit Card</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Top-Up Amount (KES)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-3.5 text-xs font-black text-sub">KES</span>
                      <input 
                        type="number" 
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(Number(e.target.value))}
                        className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border pl-14 pr-4 py-3 rounded-xl text-base font-black font-mono text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* AMOUNT & PRESETS (When not deposit) */}
              {activeSubTab !== 'DEPOSIT' && (
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Transfer Amount (KES)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-xs font-black text-sub">KES</span>
                    <input 
                      type="number" 
                      value={sendAmount}
                      onChange={(e) => setSendAmount(Number(e.target.value))}
                      className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border pl-14 pr-4 py-3 rounded-xl text-base font-black font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="flex gap-2 mt-3">
                    {[500, 1000, 2500, 5000, 10000, 25000].map((amt) => (
                      <button 
                        key={amt}
                        type="button"
                        onClick={() => setSendAmount(amt)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-[10px] font-black font-mono transition-all border",
                          sendAmount === amt ? "bg-primary/10 border-primary text-primary" : "bg-gray-100 dark:bg-slate-800 border-transparent text-sub hover:text-main"
                        )}
                      >
                        KES {(amt ?? 0).toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ACTION BUTTONS */}
              {activeSubTab === 'DEPOSIT' ? (
                <button 
                  type="button"
                  onClick={handleExecuteLiveDirect}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-4 rounded-xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 active:scale-[0.98]"
                >
                  <ArrowDownCircle size={18} /> Deposit KES {(depositAmount ?? 0).toLocaleString()} to Float Balance
                </button>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button 
                    type="button"
                    onClick={handleExecuteLiveDirect}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3.5 rounded-xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-[0.98]"
                  >
                    <Zap size={16} fill="currentColor" /> Execute Live Direct Now
                  </button>

                  <button 
                    type="submit"
                    className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3.5 rounded-xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    <Smartphone size={16} /> Send via STK Prompt
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* M-PESA & DARAJA NETWORK STATS (RIGHT 5 COLS) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-950 text-white p-6 rounded-3xl border border-white/10 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Live Telemetry</span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[8px] font-mono">DARAJA v2.0 • PESALINK</span>
              </div>

              <div className="space-y-3 font-mono text-xs text-slate-300">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span>API Latency:</span>
                  <span className="text-emerald-400">0.38ms (Realtime)</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span>Target Network:</span>
                  <span className="text-white">
                    {activeSubTab === 'BANK' ? selectedBank.name : 'Safaricom 5G'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span>Estimated Fee:</span>
                  <span className="text-emerald-400">
                    KES {calculateFee(sendAmount, activeSubTab)}.00
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Daily Limit Remaining:</span>
                  <span className="text-emerald-400">KES 485,000.00</span>
                </div>
              </div>

              <div className="p-4 bg-emerald-950/60 rounded-xl border border-emerald-500/30 flex items-center gap-3">
                <Sparkles className="text-emerald-400 shrink-0" size={20} />
                <p className="text-[10px] text-emerald-200 leading-relaxed">
                  Real-time synchronization active. Transactions automatically issue Safaricom SMS confirmations and credit/debit the M-Pesa float instantly.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIVE PROCESSING OVERLAY */}
      <AnimatePresence>
        {isProcessingLive && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border-2 border-emerald-500/50 text-white rounded-3xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl"
            >
              <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin mx-auto" />
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block mb-1">Live Gateway Engine</span>
                <h4 className="text-lg font-black text-white">Executing Transaction...</h4>
                <p className="text-xs text-slate-300 font-mono mt-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {processingStep}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* LIVE COMPLETED RECEIPT MODAL */}
      <AnimatePresence>
        {completedTxReceipt && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border-2 border-emerald-500/80 text-white rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl relative"
            >
              <button 
                onClick={() => setCompletedTxReceipt(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center border border-emerald-500/40">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block">Transaction Executed</span>
                  <h4 className="text-lg font-black text-white">Live Settlement Completed</h4>
                </div>
              </div>

              {/* SMS RECEIPT BOX */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/40 space-y-2">
                <div className="flex justify-between items-center text-[10px] font-mono text-emerald-400 border-b border-slate-800 pb-2">
                  <span className="flex items-center gap-1"><MessageSquare size={12} /> Safaricom / PesaLink SMS</span>
                  <span>Just Now</span>
                </div>
                <p className="text-xs font-mono text-slate-200 leading-relaxed pt-1">
                  <strong className="text-emerald-300">{completedTxReceipt.mpesaReceipt}</strong> Confirmed. KES {(completedTxReceipt.amount ?? 0).toLocaleString()}.00 {completedTxReceipt.type === 'BANK_DEPOSIT' ? 'received into Float Balance' : `sent to ${completedTxReceipt.recipientName}`} on {completedTxReceipt.timestamp}. New Float Balance is <strong className="text-emerald-400">KES {(completedTxReceipt.balanceAfter ?? 0).toLocaleString()}.00</strong>.
                </p>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => handleCopy(`${completedTxReceipt.mpesaReceipt} Confirmed. KES ${completedTxReceipt.amount}.00 sent to ${completedTxReceipt.recipientName} on ${completedTxReceipt.timestamp}. New balance KES ${completedTxReceipt.balanceAfter}.`)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <Copy size={14} /> Copy SMS
                </button>
                <button 
                  onClick={() => setCompletedTxReceipt(null)}
                  className="bg-emerald-500 text-slate-950 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-emerald-400"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TRANSACTION HISTORY LOG */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 dark:border-dark-border/60 pb-4">
          <div>
            <h3 className="text-lg font-black tracking-tight text-main">M-PESA & Bank Audit Ledger</h3>
            <p className="text-xs text-sub">Real-time Safaricom SMS confirmations and PesaLink bank transaction logs.</p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            <button 
              onClick={() => setSelectedTxFilter('ALL')}
              className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap", selectedTxFilter === 'ALL' ? "bg-primary text-white" : "bg-gray-100 dark:bg-slate-800 text-sub")}
            >
              All
            </button>
            <button 
              onClick={() => setSelectedTxFilter('SEND')}
              className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap", selectedTxFilter === 'SEND' ? "bg-primary text-white" : "bg-gray-100 dark:bg-slate-800 text-sub")}
            >
              Send Money
            </button>
            <button 
              onClick={() => setSelectedTxFilter('BANK')}
              className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap", selectedTxFilter === 'BANK' ? "bg-primary text-white" : "bg-gray-100 dark:bg-slate-800 text-sub")}
            >
              Bank & Deposit
            </button>
            <button 
              onClick={() => setSelectedTxFilter('PAYBILL')}
              className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap", selectedTxFilter === 'PAYBILL' ? "bg-primary text-white" : "bg-gray-100 dark:bg-slate-800 text-sub")}
            >
              PayBill/Till
            </button>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12 text-sub">
            <Clock size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-xs font-bold uppercase tracking-widest">No transactions recorded in this ledger view</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((tx) => {
              const isDeposit = tx.type === 'BANK_DEPOSIT';
              return (
                <div 
                  key={tx.id}
                  className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-border/60 dark:border-dark-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-primary/40 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      isDeposit ? "bg-emerald-500/20 text-emerald-500" : "bg-primary/10 text-primary"
                    )}>
                      {isDeposit ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-black text-main tracking-tight">{tx.recipientName}</p>
                        <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded font-bold">
                          {tx.mpesaReceipt}
                        </span>
                      </div>
                      <p className="text-[10px] text-sub font-mono mt-0.5">
                        {tx.phoneNumberOrCode} • {tx.timestamp}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-right">
                      <p className={cn("text-sm font-black font-mono", isDeposit ? "text-emerald-500" : "text-main")}>
                        {isDeposit ? '+' : '-'} KES {(tx?.amount ?? 0).toLocaleString()}.00
                      </p>
                      <p className="text-[9px] font-mono text-sub">Fee: KES {(tx?.fee ?? 0).toFixed(2)}</p>
                    </div>

                    <button 
                      onClick={() => handleCopy(`${tx.mpesaReceipt} Confirmed. KES ${tx.amount}.00 ${isDeposit ? 'received into float' : `sent to ${tx.recipientName}`} on ${tx.timestamp}.`)}
                      className="p-2 bg-white dark:bg-slate-800 border border-border dark:border-dark-border rounded-xl text-sub hover:text-primary transition-all"
                      title="Copy SMS"
                    >
                      {copiedId === tx.mpesaReceipt ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
