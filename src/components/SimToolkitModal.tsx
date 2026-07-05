import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, 
  X, 
  CheckCircle2, 
  Send, 
  DollarSign, 
  CreditCard, 
  Building2, 
  Lock, 
  PhoneCall, 
  Copy, 
  Check, 
  RefreshCw,
  ShieldCheck,
  Zap,
  Radio,
  MessageSquare
} from 'lucide-react';
import { MpesaTransaction, MpesaTxType } from '../types';
import { cn } from '../lib/utils';

interface SimToolkitModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  onTransactionComplete: (tx: MpesaTransaction) => void;
  initialMode?: 'STK_PUSH' | 'STK_MENU';
  prefilledTx?: {
    type?: MpesaTxType;
    recipientName?: string;
    phoneNumberOrCode?: string;
    accountNumber?: string;
    amount?: number;
  };
}

export const SimToolkitModal: React.FC<SimToolkitModalProps> = ({
  isOpen,
  onClose,
  currentBalance,
  onTransactionComplete,
  initialMode = 'STK_MENU',
  prefilledTx
}) => {
  const [stkView, setStkView] = useState<'MENU' | 'SEND' | 'PAYBILL' | 'TILL' | 'WITHDRAW' | 'BALANCE' | 'STK_PUSH_PROMPT' | 'PROCESSING' | 'SMS_RECEIPT'>(
    initialMode === 'STK_PUSH' ? 'STK_PUSH_PROMPT' : 'MENU'
  );

  // Form states
  const [phone, setPhone] = useState(prefilledTx?.phoneNumberOrCode || '0712345678');
  const [recipient, setRecipient] = useState(prefilledTx?.recipientName || 'John Kamau');
  const [paybillNo, setPaybillNo] = useState(prefilledTx?.phoneNumberOrCode || '888888');
  const [accountNo, setAccountNo] = useState(prefilledTx?.accountNumber || 'ACC-99201');
  const [tillNo, setTillNo] = useState(prefilledTx?.phoneNumberOrCode || '654321');
  const [agentNo, setAgentNo] = useState(prefilledTx?.phoneNumberOrCode || '247247');
  const [storeNo, setStoreNo] = useState(prefilledTx?.accountNumber || '00');
  const [amount, setAmount] = useState<number>(prefilledTx?.amount || 2500);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [copied, setCopied] = useState(false);
  const [lastTx, setLastTx] = useState<MpesaTransaction | null>(null);

  if (!isOpen) return null;

  const handleSimulatePinSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pin || pin.length < 4) {
      setPinError('Please enter a 4-digit M-PESA PIN');
      return;
    }
    setPinError('');
    setStkView('PROCESSING');

    // Calculate fee based on M-Pesa standard tariff tiers
    let calculatedFee = 0;
    if (amount <= 100) calculatedFee = 0;
    else if (amount <= 500) calculatedFee = 7;
    else if (amount <= 1000) calculatedFee = 13;
    else if (amount <= 2500) calculatedFee = 25;
    else if (amount <= 5000) calculatedFee = 35;
    else calculatedFee = 57;

    const receiptCode = 'S' + Math.floor(100000000 + Math.random() * 900000000).toString();
    const newBal = Math.max(0, currentBalance - (amount + calculatedFee));

    let txType: MpesaTxType = prefilledTx?.type || 'SEND_MONEY';
    let targetDisplay = prefilledTx?.phoneNumberOrCode || phone;
    let targetName = prefilledTx?.recipientName || recipient;

    if (stkView === 'PAYBILL') {
      txType = 'PAYBILL';
      targetDisplay = paybillNo;
      targetName = `PayBill: ${paybillNo} (${accountNo})`;
    } else if (stkView === 'TILL') {
      txType = 'TILL';
      targetDisplay = tillNo;
      targetName = `Buy Goods Till: ${tillNo}`;
    } else if (stkView === 'WITHDRAW') {
      txType = 'WITHDRAW';
      targetDisplay = agentNo;
      targetName = `Agent ${agentNo} (Store ${storeNo})`;
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB') + ' at ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newTx: MpesaTransaction = {
      id: receiptCode,
      type: txType,
      recipientName: targetName,
      phoneNumberOrCode: targetDisplay,
      accountNumber: stkView === 'PAYBILL' ? accountNo : (stkView === 'WITHDRAW' ? storeNo : undefined),
      amount,
      fee: calculatedFee,
      timestamp: formattedDate,
      status: 'COMPLETED',
      balanceAfter: newBal,
      mpesaReceipt: receiptCode
    };

    setTimeout(() => {
      setLastTx(newTx);
      onTransactionComplete(newTx);
      setStkView('SMS_RECEIPT');
    }, 2200);
  };

  const handleCopyReceipt = () => {
    if (lastTx) {
      const smsText = `${lastTx.mpesaReceipt ?? ''} Confirmed. KES ${(lastTx.amount ?? 0).toLocaleString()}.00 sent to ${lastTx.recipientName ?? ''} ${lastTx.phoneNumberOrCode ?? ''} on ${lastTx.timestamp ?? ''}. New M-PESA balance is KES ${(lastTx.balanceAfter ?? 0).toLocaleString()}.00. Transaction cost KES ${(lastTx.fee ?? 0).toFixed(2)}.`;
      navigator.clipboard.writeText(smsText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-sm bg-slate-900 border-2 border-slate-700/80 rounded-[40px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] p-6 overflow-hidden text-white"
      >
        {/* Phone Speaker & Camera Notch */}
        <div className="flex justify-center items-center gap-2 mb-6">
          <div className="w-12 h-1 bg-slate-700 rounded-full" />
          <div className="w-2 h-2 bg-slate-800 rounded-full border border-slate-700" />
        </div>

        {/* Status Bar */}
        <div className="flex justify-between items-center text-[10px] font-mono text-emerald-400 font-bold mb-4 px-2 border-b border-white/10 pb-2">
          <span className="flex items-center gap-1">
            <Radio size={12} className="animate-pulse text-emerald-400" /> SAFARICOM 5G
          </span>
          <span className="flex items-center gap-1 text-slate-300">
            <ShieldCheck size={12} className="text-emerald-400" /> SIM Toolkit 3.0
          </span>
        </div>

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800 p-1.5 rounded-full transition-colors"
        >
          <X size={16} />
        </button>

        {/* SCREEN CONTENT */}
        <div className="bg-slate-950 rounded-2xl p-4 border border-emerald-500/30 min-h-[380px] flex flex-col justify-between shadow-inner relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          {stkView === 'MENU' && (
            <div className="space-y-4">
              <div className="bg-emerald-900/40 border border-emerald-500/40 p-3 rounded-xl flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-500 text-slate-950 rounded-lg flex items-center justify-center font-black">
                  M
                </div>
                <div>
                  <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider">M-PESA SIM TOOLKIT</h4>
                  <p className="text-[9px] text-slate-300">Safaricom PLC Mobile Banking</p>
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <button 
                  onClick={() => setStkView('SEND')} 
                  className="w-full text-left px-3 py-2.5 bg-slate-900 hover:bg-emerald-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs font-bold text-slate-200 hover:text-emerald-300 transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2">
                    <Send size={14} className="text-emerald-400" /> 1. Send Money
                  </span>
                  <span className="text-[10px] text-slate-500 group-hover:text-emerald-400">&gt;</span>
                </button>

                <button 
                  onClick={() => setStkView('PAYBILL')} 
                  className="w-full text-left px-3 py-2.5 bg-slate-900 hover:bg-emerald-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs font-bold text-slate-200 hover:text-emerald-300 transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2">
                    <Building2 size={14} className="text-emerald-400" /> 2. Pay Bill
                  </span>
                  <span className="text-[10px] text-slate-500 group-hover:text-emerald-400">&gt;</span>
                </button>

                <button 
                  onClick={() => setStkView('TILL')} 
                  className="w-full text-left px-3 py-2.5 bg-slate-900 hover:bg-emerald-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs font-bold text-slate-200 hover:text-emerald-300 transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2">
                    <CreditCard size={14} className="text-emerald-400" /> 3. Buy Goods (Till)
                  </span>
                  <span className="text-[10px] text-slate-500 group-hover:text-emerald-400">&gt;</span>
                </button>

                <button 
                  onClick={() => setStkView('WITHDRAW')} 
                  className="w-full text-left px-3 py-2.5 bg-slate-900 hover:bg-emerald-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs font-bold text-slate-200 hover:text-emerald-300 transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2">
                    <DollarSign size={14} className="text-emerald-400" /> 4. Withdraw Cash
                  </span>
                  <span className="text-[10px] text-slate-500 group-hover:text-emerald-400">&gt;</span>
                </button>

                <button 
                  onClick={() => setStkView('BALANCE')} 
                  className="w-full text-left px-3 py-2.5 bg-slate-900 hover:bg-emerald-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs font-bold text-slate-200 hover:text-emerald-300 transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2">
                    <Smartphone size={14} className="text-emerald-400" /> 5. My Account / Balance
                  </span>
                  <span className="text-[10px] text-slate-500 group-hover:text-emerald-400">&gt;</span>
                </button>
              </div>
            </div>
          )}

          {/* SEND MONEY FORM */}
          {stkView === 'SEND' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-black text-emerald-400 uppercase">M-PESA &gt; Send Money</span>
                <button onClick={() => setStkView('MENU')} className="text-[10px] text-slate-400 hover:text-white">Back</button>
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Phone Number</label>
                <input 
                  type="text" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                  placeholder="07XX XXX XXX"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Recipient Name</label>
                <input 
                  type="text" 
                  value={recipient} 
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  placeholder="Recipient Name"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Amount (KES)</label>
                <input 
                  type="number" 
                  value={amount} 
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Enter 4-Digit M-PESA PIN</label>
                <input 
                  type="password" 
                  maxLength={4}
                  value={pin} 
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-center font-mono tracking-widest text-emerald-400 text-base focus:outline-none focus:border-emerald-500"
                  placeholder="••••"
                />
                {pinError && <p className="text-[9px] text-red-400 mt-1">{pinError}</p>}
              </div>

              <button 
                onClick={() => handleSimulatePinSubmit()}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2.5 rounded-xl font-black uppercase text-xs tracking-wider transition-all mt-2 shadow-lg shadow-emerald-500/20"
              >
                Send KES {(amount ?? 0).toLocaleString()}
              </button>
            </div>
          )}

          {/* PAYBILL FORM */}
          {stkView === 'PAYBILL' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-black text-emerald-400 uppercase">M-PESA &gt; Pay Bill</span>
                <button onClick={() => setStkView('MENU')} className="text-[10px] text-slate-400 hover:text-white">Back</button>
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Business No (PayBill)</label>
                <input 
                  type="text" 
                  value={paybillNo} 
                  onChange={(e) => setPaybillNo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Account No</label>
                <input 
                  type="text" 
                  value={accountNo} 
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Amount (KES)</label>
                <input 
                  type="number" 
                  value={amount} 
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Enter 4-Digit PIN</label>
                <input 
                  type="password" 
                  maxLength={4}
                  value={pin} 
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-center font-mono tracking-widest text-emerald-400 text-base focus:outline-none focus:border-emerald-500"
                  placeholder="••••"
                />
                {pinError && <p className="text-[9px] text-red-400 mt-1">{pinError}</p>}
              </div>

              <button 
                onClick={() => handleSimulatePinSubmit()}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2.5 rounded-xl font-black uppercase text-xs tracking-wider transition-all mt-2"
              >
                Pay Bill
              </button>
            </div>
          )}

          {/* BUY GOODS TILL FORM */}
          {stkView === 'TILL' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-black text-emerald-400 uppercase">M-PESA &gt; Buy Goods</span>
                <button onClick={() => setStkView('MENU')} className="text-[10px] text-slate-400 hover:text-white">Back</button>
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Till Number</label>
                <input 
                  type="text" 
                  value={tillNo} 
                  onChange={(e) => setTillNo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Amount (KES)</label>
                <input 
                  type="number" 
                  value={amount} 
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Enter 4-Digit PIN</label>
                <input 
                  type="password" 
                  maxLength={4}
                  value={pin} 
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-center font-mono tracking-widest text-emerald-400 text-base focus:outline-none focus:border-emerald-500"
                  placeholder="••••"
                />
                {pinError && <p className="text-[9px] text-red-400 mt-1">{pinError}</p>}
              </div>

              <button 
                onClick={() => handleSimulatePinSubmit()}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2.5 rounded-xl font-black uppercase text-xs tracking-wider transition-all mt-2"
              >
                Pay Till
              </button>
            </div>
          )}

          {/* WITHDRAW CASH FORM */}
          {stkView === 'WITHDRAW' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-black text-emerald-400 uppercase">M-PESA &gt; Withdraw Cash</span>
                <button onClick={() => setStkView('MENU')} className="text-[10px] text-slate-400 hover:text-white">Back</button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Agent Number</label>
                  <input 
                    type="text" 
                    value={agentNo} 
                    onChange={(e) => setAgentNo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                    placeholder="e.g. 247247"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Store Number</label>
                  <input 
                    type="text" 
                    value={storeNo} 
                    onChange={(e) => setStoreNo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                    placeholder="e.g. 00 or 12345"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Amount (KES)</label>
                <input 
                  type="number" 
                  value={amount} 
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-sm font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Enter 4-Digit PIN</label>
                <input 
                  type="password" 
                  maxLength={4}
                  value={pin} 
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 p-2 rounded-lg text-center font-mono tracking-widest text-emerald-400 text-base focus:outline-none focus:border-emerald-500"
                  placeholder="••••"
                />
                {pinError && <p className="text-[9px] text-red-400 mt-1">{pinError}</p>}
              </div>

              <button 
                onClick={() => handleSimulatePinSubmit()}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2.5 rounded-xl font-black uppercase text-xs tracking-wider transition-all mt-2"
              >
                Withdraw KES {(amount ?? 0).toLocaleString()}
              </button>
            </div>
          )}

          {/* CHECK BALANCE */}
          {stkView === 'BALANCE' && (
            <div className="space-y-4 text-center py-4">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-400 border border-emerald-500/30">
                <ShieldCheck size={28} />
              </div>

              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">M-PESA Balance Query</p>
                <h3 className="text-2xl font-black text-emerald-400 font-mono tracking-tight mt-2">
                  KES {(currentBalance ?? 0).toLocaleString()}.00
                </h3>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-left space-y-1 text-[10px] font-mono text-slate-300">
                <div className="flex justify-between"><span>Status:</span><span className="text-emerald-400 font-bold">Active</span></div>
                <div className="flex justify-between"><span>Safaricom Network:</span><span>5G Operational</span></div>
                <div className="flex justify-between"><span>Query Cost:</span><span>KES 0.00</span></div>
              </div>

              <button 
                onClick={() => setStkView('MENU')}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-xl text-xs font-bold"
              >
                Return to Menu
              </button>
            </div>
          )}

          {/* STK PUSH PROMPT (REALISTIC POPUP) */}
          {stkView === 'STK_PUSH_PROMPT' && (
            <div className="space-y-4 my-auto">
              <div className="bg-emerald-950/80 border-2 border-emerald-500/60 rounded-2xl p-4 space-y-3 text-center shadow-xl">
                <div className="flex items-center justify-center gap-2">
                  <Zap className="text-emerald-400 fill-emerald-400" size={16} />
                  <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">M-PESA STK PUSH</span>
                </div>

                <p className="text-xs font-bold text-slate-100">
                  Do you want to pay <span className="text-emerald-300 font-mono font-black">KES {(amount ?? 0).toLocaleString()}</span> to <span className="text-white font-bold">{recipient}</span>?
                </p>

                <div>
                  <label className="text-[9px] font-mono text-slate-400 uppercase block mb-1">Enter M-PESA PIN</label>
                  <input 
                    type="password" 
                    maxLength={4}
                    value={pin} 
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full bg-slate-950 border border-emerald-500/50 p-2 rounded-lg text-center font-mono tracking-widest text-emerald-400 text-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    placeholder="••••"
                    autoFocus
                  />
                  {pinError && <p className="text-[9px] text-red-400 mt-1">{pinError}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button 
                    onClick={onClose}
                    className="bg-slate-800 text-slate-300 py-2 rounded-xl text-xs font-bold hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => handleSimulatePinSubmit()}
                    className="bg-emerald-500 text-slate-950 font-black py-2 rounded-xl text-xs uppercase tracking-wider hover:bg-emerald-400 shadow-md shadow-emerald-500/30"
                  >
                    Send OK
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PROCESSING VIEW */}
          {stkView === 'PROCESSING' && (
            <div className="flex flex-col items-center justify-center my-auto space-y-4 text-center py-8">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-emerald-400 font-black text-xs">
                  STK
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-1">Safaricom Daraja Gateway</h4>
                <p className="text-[10px] text-slate-400 font-mono">Authenticating M-PESA PIN & Executing Settlement...</p>
              </div>
            </div>
          )}

          {/* SMS RECEIPT VIEW */}
          {stkView === 'SMS_RECEIPT' && lastTx && (
            <div className="space-y-4 my-auto">
              <div className="bg-emerald-950/90 border border-emerald-500/60 rounded-2xl p-4 space-y-3 relative overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2">
                  <span className="flex items-center gap-1.5 text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                    <MessageSquare size={12} /> Safaricom M-PESA
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">Just now</span>
                </div>

                <p className="text-xs font-mono text-slate-100 leading-relaxed">
                  <strong className="text-emerald-300">{lastTx.mpesaReceipt}</strong> Confirmed. KES {(lastTx.amount ?? 0).toLocaleString()}.00 sent to <strong className="text-white">{lastTx.recipientName}</strong> ({lastTx.phoneNumberOrCode}) on {lastTx.timestamp}. New M-PESA balance is <strong className="text-emerald-400">KES {(lastTx.balanceAfter ?? 0).toLocaleString()}.00</strong>. Transaction cost KES {(lastTx.fee ?? 0).toFixed(2)}.
                </p>

                <div className="pt-2 flex gap-2">
                  <button 
                    onClick={handleCopyReceipt}
                    className="flex-1 bg-slate-900 border border-emerald-500/40 text-emerald-300 py-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 hover:bg-emerald-900/40"
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? 'Copied Receipt' : 'Copy M-PESA Receipt'}
                  </button>

                  <button 
                    onClick={onClose}
                    className="bg-emerald-500 text-slate-950 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-emerald-400"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN FOOTER */}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[8px] font-mono text-slate-500">
            <span>FlowPay Neural Link</span>
            <span>SIM Toolkit v3.1</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
