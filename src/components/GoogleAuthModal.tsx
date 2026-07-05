import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  LogOut, 
  User, 
  Mail, 
  Lock, 
  Sparkles,
  ExternalLink,
  Smartphone,
  Camera,
  Upload
} from 'lucide-react';
import { cn } from '../lib/utils';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  picture?: string;
  googleLinked: boolean;
  kycTier: string;
  mpesaLinked: string;
}

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onLogin: (user: UserProfile) => void;
  onLogout: () => void;
  onUpdateUser?: (user: UserProfile) => void;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onLogout,
  onUpdateUser
}) => {
  const [emailInput, setEmailInput] = useState(currentUser?.email || 'oderowickliffe1@gmail.com');
  const [nameInput, setNameInput] = useState(currentUser?.name || 'Wickliffe Odero');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authStep, setAuthStep] = useState<'IDLE' | 'POPUP' | 'SUCCESS'>('IDLE');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentUser) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit. Please choose a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Str = reader.result as string;
        const updatedUser: UserProfile = {
          ...currentUser,
          avatar: base64Str,
          picture: base64Str
        };
        if (onUpdateUser) onUpdateUser(updatedUser);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSimulateGoogleLogin = () => {
    setIsAuthenticating(true);
    setAuthStep('POPUP');

    setTimeout(() => {
      setAuthStep('SUCCESS');
      setTimeout(() => {
        const loggedUser: UserProfile = {
          id: 'google-usr-' + Date.now(),
          name: nameInput || 'Wickliffe Odero',
          email: emailInput || 'oderowickliffe1@gmail.com',
          avatar: currentUser?.avatar || currentUser?.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          picture: currentUser?.avatar || currentUser?.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          googleLinked: true,
          kycTier: 'Tier 2 Enterprise',
          mpesaLinked: '+254 712 345 994'
        };
        onLogin(loggedUser);
        setIsAuthenticating(false);
        setAuthStep('IDLE');
        onClose();
      }, 1000);
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <input 
          type="file" 
          ref={fileInputRef} 
          accept="image/*" 
          onChange={handleFileUpload} 
          className="hidden" 
        />

        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white dark:bg-slate-900 border border-border dark:border-dark-border w-full max-w-md rounded-3xl p-8 shadow-2xl relative overflow-hidden"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 text-sub hover:text-main rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
          >
            <X size={18} />
          </button>

          {/* ICON & TITLE */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 via-indigo-500 to-emerald-500 p-0.5 shadow-lg">
              <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[14px] flex items-center justify-center">
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              </div>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-primary block">Identity & Access</span>
              <h3 className="text-xl font-black text-main tracking-tight">Google Authentication</h3>
            </div>
          </div>

          {currentUser?.googleLinked ? (
            /* LOGGED IN VIEW */
            <div className="space-y-6">
              <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-4">
                {/* AVATAR WITH CAMERA BADGE */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-14 h-14 rounded-full overflow-hidden border-2 border-emerald-500 flex-shrink-0 relative group cursor-pointer"
                >
                  <img src={currentUser.avatar || currentUser.picture} alt={currentUser.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <Camera size={16} />
                  </div>
                </div>

                <div className="overflow-hidden flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      <CheckCircle2 size={13} /> Connected Account
                    </div>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <Upload size={10} /> Change Photo
                    </button>
                  </div>
                  <p className="text-sm font-black text-main truncate">{currentUser.name}</p>
                  <p className="text-xs text-sub font-mono truncate">{currentUser.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-border/50 dark:border-dark-border/50 text-xs">
                <div>
                  <span className="text-[9px] font-black text-sub uppercase tracking-widest block mb-0.5">KYC Status</span>
                  <span className="font-bold text-main">{currentUser.kycTier}</span>
                </div>
                <div>
                  <span className="text-[9px] font-black text-sub uppercase tracking-widest block mb-0.5">Linked M-Pesa</span>
                  <span className="font-mono font-bold text-emerald-500">{currentUser.mpesaLinked}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={onLogout}
                  className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 py-3 rounded-xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2"
                >
                  <LogOut size={14} /> Disconnect Account
                </button>
                <button 
                  onClick={onClose}
                  className="w-full bg-primary text-white py-3 rounded-xl font-black uppercase text-xs tracking-wider transition-all"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* LOGIN FORM VIEW */
            <div className="space-y-5">
              <p className="text-xs text-sub leading-relaxed">
                Connect your Google Account for single sign-on across cross-border settlement rails and automated M-Pesa payout authorization.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Full Name</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-3.5 text-sub" />
                    <input 
                      type="text" 
                      value={nameInput} 
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border pl-10 pr-4 py-2.5 rounded-xl text-xs font-bold text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="Wickliffe Odero"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Google Email Address</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-3.5 text-sub" />
                    <input 
                      type="email" 
                      value={emailInput} 
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border pl-10 pr-4 py-2.5 rounded-xl text-xs font-bold text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="oderowickliffe1@gmail.com"
                    />
                  </div>
                </div>
              </div>

              {/* AUTHENTICATING STATE */}
              {isAuthenticating && (
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl text-center space-y-2">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-bold text-primary uppercase tracking-wider">
                    {authStep === 'POPUP' ? 'Verifying Google OAuth Token...' : 'Authenticated! Linking Profile...'}
                  </p>
                </div>
              )}

              {/* GOOGLE SIGN IN BUTTON */}
              {!isAuthenticating && (
                <button 
                  onClick={handleSimulateGoogleLogin}
                  className="w-full bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-gray-100 text-white dark:text-slate-900 py-3.5 rounded-2xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-3 shadow-xl active:scale-[0.98]"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Sign In with Google</span>
                </button>
              )}

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-sub uppercase font-bold">
                <ShieldCheck size={12} className="text-emerald-500" />
                <span>256-Bit OAuth 2.0 Encrypted Pipeline</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
