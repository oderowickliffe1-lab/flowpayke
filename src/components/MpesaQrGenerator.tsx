import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'motion/react';
import { 
  QrCode, 
  Download, 
  Copy, 
  Check, 
  Building2, 
  Store, 
  Phone, 
  Sparkles, 
  Zap, 
  Share2, 
  RefreshCw,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { MpesaTransaction } from '../types';

interface MpesaQrGeneratorProps {
  onOpenStkModal: (mode: 'STK_PUSH' | 'STK_MENU', prefill?: Partial<MpesaTransaction>) => void;
  primaryNumber?: string;
}

export type QrType = 'PAYBILL' | 'TILL' | 'P2P';

export const MpesaQrGenerator: React.FC<MpesaQrGeneratorProps> = ({
  onOpenStkModal,
  primaryNumber = '+254 712 345 994'
}) => {
  const [qrType, setQrType] = useState<QrType>('PAYBILL');
  const [businessName, setBusinessName] = useState('FlowPay Enterprise UK');
  const [paybillNo, setPaybillNo] = useState('888888');
  const [accountNo, setAccountNo] = useState('ACC-FLOWPAY');
  const [tillNo, setTillNo] = useState('543210');
  const [phoneNumber, setPhoneNumber] = useState(primaryNumber.replace(/\s+/g, ''));
  const [amount, setAmount] = useState<number | ''>(2500);
  const [theme, setTheme] = useState<'SAFARICOM' | 'DARK' | 'MINIMAL'>('SAFARICOM');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const qrRef = useRef<HTMLDivElement>(null);

  // Formulate standard string for M-PESA QR scanning payload
  const generatePayloadString = (): string => {
    const amtStr = amount ? `|AMT:${amount}` : '';
    if (qrType === 'PAYBILL') {
      return `MPESA|PB:${paybillNo}|ACC:${accountNo}|NAME:${businessName}${amtStr}`;
    } else if (qrType === 'TILL') {
      return `MPESA|BG:${tillNo}|NAME:${businessName}${amtStr}`;
    } else {
      return `MPESA|P2P:${phoneNumber}|NAME:${businessName}${amtStr}`;
    }
  };

  const payloadString = generatePayloadString();

  const handleCopy = () => {
    navigator.clipboard.writeText(payloadString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    setDownloading(true);
    try {
      const svgElement = qrRef.current?.querySelector('svg');
      if (!svgElement) return;

      const svgData = new XMLSerializer().serializeToString(svgElement);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        canvas.width = 1000;
        canvas.height = 1000;
        if (ctx) {
          // White background
          ctx.fillStyle = theme === 'DARK' ? '#090d16' : '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 100, 100, 800, 800);

          const pngUrl = canvas.toDataURL('image/png');
          const downloadLink = document.createElement('a');
          downloadLink.href = pngUrl;
          downloadLink.download = `MPESA-QR-${qrType}-${Date.now()}.png`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
        }
        setDownloading(false);
      };

      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    } catch (err) {
      console.error('Failed to download QR image', err);
      setDownloading(false);
    }
  };

  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState<'SCANNING' | 'PARSED' | 'SUCCESS'>('SCANNING');

  const handleStartScanner = () => {
    setIsScanning(true);
    setScanStep('SCANNING');
    setTimeout(() => {
      setScanStep('PARSED');
    }, 1800);
  };

  const handleExecuteScanPayment = () => {
    setScanStep('SUCCESS');
    setTimeout(() => {
      setIsScanning(false);
      let prefillData: Partial<MpesaTransaction> = {
        amount: Number(amount) || 1000
      };

      if (qrType === 'PAYBILL') {
        prefillData = {
          type: 'PAYBILL',
          phoneNumberOrCode: paybillNo,
          accountNumber: accountNo,
          recipientName: businessName,
          amount: Number(amount) || 1000
        };
      } else if (qrType === 'TILL') {
        prefillData = {
          type: 'TILL',
          phoneNumberOrCode: tillNo,
          recipientName: businessName,
          amount: Number(amount) || 1000
        };
      } else {
        prefillData = {
          type: 'SEND_MONEY',
          phoneNumberOrCode: phoneNumber,
          recipientName: businessName,
          amount: Number(amount) || 1000
        };
      }

      onOpenStkModal('STK_PUSH', prefillData);
    }, 1200);
  };

  // Preset Template Quick Selections
  const applyPreset = (preset: 'KCB' | 'JAVA' | 'FREELANCE') => {
    if (preset === 'KCB') {
      setQrType('PAYBILL');
      setPaybillNo('522522');
      setAccountNo('1102938491');
      setBusinessName('KCB Bank Kenya');
      setAmount(15000);
    } else if (preset === 'JAVA') {
      setQrType('TILL');
      setTillNo('543210');
      setBusinessName('Java House Kimathi');
      setAmount(1850);
    } else if (preset === 'FREELANCE') {
      setQrType('P2P');
      setPhoneNumber(primaryNumber.replace(/\s+/g, ''));
      setBusinessName('Wickliffe Odero (Developer)');
      setAmount(25000);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-border dark:border-dark-border shadow-md space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 dark:border-dark-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-500/20 flex items-center gap-1">
              <QrCode size={12} /> Lipa Na M-PESA QR Studio
            </span>
          </div>
          <h3 className="text-2xl font-black tracking-tight text-main">M-PESA Instant QR Code Generator</h3>
          <p className="text-xs text-sub mt-1">Generate dynamic branded QR codes for PayBill, Till Numbers, or P2P mobile transfers.</p>
        </div>

        {/* PRESET BUTTONS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <span className="text-[10px] font-black uppercase tracking-widest text-sub whitespace-nowrap">Presets:</span>
          <button 
            type="button" 
            onClick={() => applyPreset('KCB')}
            className="px-3 py-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-emerald-500/10 hover:text-emerald-500 text-sub rounded-xl text-[10px] font-black transition-all border border-transparent hover:border-emerald-500/30 whitespace-nowrap"
          >
            Bank PayBill
          </button>
          <button 
            type="button" 
            onClick={() => applyPreset('JAVA')}
            className="px-3 py-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-emerald-500/10 hover:text-emerald-500 text-sub rounded-xl text-[10px] font-black transition-all border border-transparent hover:border-emerald-500/30 whitespace-nowrap"
          >
            Buy Goods Till
          </button>
          <button 
            type="button" 
            onClick={() => applyPreset('FREELANCE')}
            className="px-3 py-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-emerald-500/10 hover:text-emerald-500 text-sub rounded-xl text-[10px] font-black transition-all border border-transparent hover:border-emerald-500/30 whitespace-nowrap"
          >
            Freelance P2P
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* FORM CONTROLS (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          {/* TYPE SELECTOR */}
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Select Payment Rail Type</label>
            <div className="grid grid-cols-3 gap-2 p-1.5 bg-gray-100 dark:bg-slate-800/80 rounded-2xl border border-border/50 dark:border-dark-border/50">
              <button 
                type="button"
                onClick={() => setQrType('PAYBILL')}
                className={cn(
                  "py-3 px-3 rounded-xl text-xs font-black transition-all flex flex-col items-center justify-center gap-1.5",
                  qrType === 'PAYBILL' ? "bg-primary text-white shadow-md" : "text-sub hover:text-main"
                )}
              >
                <Building2 size={16} />
                <span>PayBill</span>
              </button>

              <button 
                type="button"
                onClick={() => setQrType('TILL')}
                className={cn(
                  "py-3 px-3 rounded-xl text-xs font-black transition-all flex flex-col items-center justify-center gap-1.5",
                  qrType === 'TILL' ? "bg-primary text-white shadow-md" : "text-sub hover:text-main"
                )}
              >
                <Store size={16} />
                <span>Buy Goods Till</span>
              </button>

              <button 
                type="button"
                onClick={() => setQrType('P2P')}
                className={cn(
                  "py-3 px-3 rounded-xl text-xs font-black transition-all flex flex-col items-center justify-center gap-1.5",
                  qrType === 'P2P' ? "bg-primary text-white shadow-md" : "text-sub hover:text-main"
                )}
              >
                <Phone size={16} />
                <span>Send Money</span>
              </button>
            </div>
          </div>

          {/* DYNAMIC FORM FIELDS */}
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Display Business / Recipient Name</label>
              <input 
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. FlowPay Enterprise"
                className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-bold text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {qrType === 'PAYBILL' && (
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
                    placeholder="e.g. ACC-10042"
                    className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
            )}

            {qrType === 'TILL' && (
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">Till Number (Buy Goods)</label>
                <input 
                  type="text"
                  value={tillNo}
                  onChange={(e) => setTillNo(e.target.value)}
                  placeholder="e.g. 543210"
                  className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            )}

            {qrType === 'P2P' && (
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">M-PESA Phone Number</label>
                <input 
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 0712345678"
                  className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border px-4 py-3 rounded-xl text-sm font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-sub">Fixed Amount (Optional KES)</label>
                <button 
                  type="button" 
                  onClick={() => setAmount('')}
                  className="text-[9px] font-bold text-sub hover:text-primary uppercase"
                >
                  Clear Amount
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-xs font-black text-sub">KES</span>
                <input 
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Leave empty for open amount"
                  className="w-full bg-gray-50 dark:bg-slate-800/80 border border-border dark:border-dark-border pl-14 pr-4 py-3 rounded-xl text-sm font-black font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {/* THEME STYLE SELECTOR */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-2">QR Visual Styling</label>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setTheme('SAFARICOM')}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                    theme === 'SAFARICOM' ? "bg-emerald-500 text-white border-emerald-500" : "bg-gray-100 dark:bg-slate-800 text-sub border-transparent"
                  )}
                >
                  Safaricom Green
                </button>
                <button 
                  type="button"
                  onClick={() => setTheme('DARK')}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                    theme === 'DARK' ? "bg-slate-900 text-white border-slate-700" : "bg-gray-100 dark:bg-slate-800 text-sub border-transparent"
                  )}
                >
                  Dark Slate
                </button>
                <button 
                  type="button"
                  onClick={() => setTheme('MINIMAL')}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                    theme === 'MINIMAL' ? "bg-primary text-white border-primary" : "bg-gray-100 dark:bg-slate-800 text-sub border-transparent"
                  )}
                >
                  Classic Black
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* QR PREVIEW CARD (5 COLS) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gray-50 dark:bg-slate-950 p-6 rounded-3xl border border-border dark:border-dark-border text-center space-y-5 shadow-inner">
            <div className="flex items-center justify-between border-b border-border/40 dark:border-dark-border/40 pb-3">
              <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500 flex items-center gap-1">
                <CheckCircle2 size={12} /> Live Safaricom Spec
              </span>
              <span className="text-[9px] font-mono text-sub uppercase">
                {qrType}
              </span>
            </div>

            {/* QR CONTAINER WITH FRAME */}
            <div ref={qrRef} className="flex justify-center my-2">
              <motion.div 
                key={`${qrType}-${payloadString}-${theme}`}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={cn(
                  "p-6 rounded-2xl border-2 shadow-xl inline-block relative transition-all",
                  theme === 'SAFARICOM' && "bg-white border-emerald-500 shadow-emerald-500/10",
                  theme === 'DARK' && "bg-slate-950 border-emerald-400 shadow-emerald-400/20",
                  theme === 'MINIMAL' && "bg-white border-slate-900"
                )}
              >
                <div className="p-2 bg-white rounded-xl">
                  <QRCodeSVG 
                    value={payloadString}
                    size={210}
                    level="H"
                    includeMargin={true}
                    fgColor={theme === 'SAFARICOM' ? '#059669' : '#000000'}
                    bgColor="#ffffff"
                    imageSettings={{
                      src: "https://upload.wikimedia.org/wikipedia/commons/1/15/M-PESA_LOGO-01.svg",
                      x: undefined,
                      y: undefined,
                      height: 38,
                      width: 38,
                      excavate: true,
                    }}
                  />
                </div>

                <div className="mt-3 pt-2 border-t border-gray-200 dark:border-slate-800">
                  <p className="text-xs font-black text-slate-900 dark:text-white truncate max-w-[210px] mx-auto">
                    {businessName || 'M-PESA Merchant'}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                    {qrType === 'PAYBILL' && `PayBill: ${paybillNo} • Acc: ${accountNo}`}
                    {qrType === 'TILL' && `Till No: ${tillNo}`}
                    {qrType === 'P2P' && `Phone: ${phoneNumber}`}
                  </p>
                  {amount !== '' && (
                    <p className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                      KES {(Number(amount) || 0).toLocaleString()}
                    </p>
                  )}
                </div>
              </motion.div>
            </div>

            {/* RAW PAYLOAD STRING */}
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-border dark:border-dark-border text-left">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-sub">Payload String</span>
                <button 
                  onClick={handleCopy}
                  className="text-[9px] font-bold text-primary hover:underline flex items-center gap-1"
                >
                  {copied ? <Check size={10} className="text-green-500" /> : <Copy size={10} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-[10px] font-mono text-sub truncate select-all">{payloadString}</p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="space-y-2">
              <button 
                onClick={handleDownload}
                disabled={downloading}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-[0.98]"
              >
                <Download size={15} /> {downloading ? 'Exporting...' : 'Download High-Res QR (PNG)'}
              </button>

              <button 
                onClick={handleStartScanner}
                className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-emerald-400 border border-emerald-500/30 py-3 rounded-xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <QrCode size={15} className="text-emerald-400" /> Scan QR to Auto-Pay
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* AUTOMATIC QR SCANNER SIMULATOR MODAL */}
      {isScanning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-5 text-center relative overflow-hidden text-white">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                <QrCode size={14} /> M-PESA QR Camera Scanner
              </span>
              <button onClick={() => setIsScanning(false)} className="text-slate-400 hover:text-white text-xs font-bold">Cancel</button>
            </div>

            {/* SCANNER RETICLE / CAMERA VIEW */}
            <div className="relative w-48 h-48 mx-auto bg-slate-950 rounded-2xl border-2 border-emerald-500/50 flex items-center justify-center overflow-hidden shadow-inner">
              <div className="absolute inset-0 bg-emerald-500/10 animate-pulse" />
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />

              {scanStep === 'SCANNING' && (
                <div className="space-y-2 text-center z-10 px-4">
                  <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-300">Scanning Camera Feed...</p>
                </div>
              )}

              {scanStep !== 'SCANNING' && (
                <div className="z-10 text-center space-y-1">
                  <CheckCircle2 size={36} className="text-emerald-400 mx-auto" />
                  <p className="text-xs font-black text-white">QR Decoded!</p>
                </div>
              )}
            </div>

            {scanStep === 'PARSED' && (
              <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700 text-left space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-mono">Recipient:</span>
                  <span className="font-bold text-white">{businessName}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-mono">Payment Type:</span>
                  <span className="font-bold text-emerald-400">{qrType}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-mono">Amount:</span>
                  <span className="font-mono font-black text-emerald-300">KES {(Number(amount) || 1000).toLocaleString()}</span>
                </div>

                <button 
                  onClick={handleExecuteScanPayment}
                  className="w-full mt-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-3 rounded-xl font-black uppercase text-xs tracking-wider transition-all shadow-lg shadow-emerald-500/20"
                >
                  Confirm & Auto-Pay
                </button>
              </div>
            )}

            {scanStep === 'SUCCESS' && (
              <div className="p-4 bg-emerald-500/20 rounded-2xl border border-emerald-500/30 text-center space-y-2">
                <p className="text-xs font-black text-emerald-300 uppercase tracking-wider">Payment Dispatched!</p>
                <p className="text-[10px] text-slate-300">Opening M-PESA STK Prompt...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
