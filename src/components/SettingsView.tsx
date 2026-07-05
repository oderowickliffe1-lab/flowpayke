import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Key, 
  Globe, 
  ShieldCheck, 
  Bell, 
  Moon, 
  Sun, 
  Check, 
  Lock, 
  Smartphone, 
  RefreshCw,
  LogOut,
  Save,
  CheckCircle2,
  Sparkles,
  Camera,
  Upload,
  Image as ImageIcon,
  Edit3
} from 'lucide-react';
import { UserProfile } from './GoogleAuthModal';
import { cn } from '../lib/utils';

interface SettingsViewProps {
  currentUser: UserProfile | null;
  onOpenGoogleAuth: () => void;
  onUpdateUser?: (updatedUser: UserProfile) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  primaryMpesaNumber: string;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&auto=format&fit=crop&q=80',
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  onOpenGoogleAuth,
  onUpdateUser,
  isDark,
  onToggleTheme,
  primaryMpesaNumber
}) => {
  const [darajaEnv, setDarajaEnv] = useState<'SANDBOX' | 'PRODUCTION'>('SANDBOX');
  const [consumerKey, setConsumerKey] = useState('d3x_882910_flowpay_prod_key');
  const [consumerSecret, setConsumerSecret] = useState('sec_991823091283910283');
  const [shortcode, setShortcode] = useState('174379');
  const [passkey, setPasskey] = useState('bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919');
  
  const [defaultCurrency, setDefaultCurrency] = useState('GBP');
  const [autoSettle, setAutoSettle] = useState(true);
  
  // Profile editing state
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatar || currentUser?.picture || PRESET_AVATARS[0]);
  const [profileName, setProfileName] = useState(currentUser?.name || 'Wickliffe Odero');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || 'oderowickliffe1@gmail.com');
  const [isCustomUrlOpen, setIsCustomUrlOpen] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [photoSavedSuccess, setPhotoSavedSuccess] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit. Please choose a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarUrl(result);
        saveProfileChanges(result, profileName, profileEmail);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveProfileChanges = (newAvatarUrl: string, name: string, email: string) => {
    if (currentUser && onUpdateUser) {
      const updated: UserProfile = {
        ...currentUser,
        avatar: newAvatarUrl,
        picture: newAvatarUrl,
        name: name,
        email: email
      };
      onUpdateUser(updated);
      setPhotoSavedSuccess(true);
      setTimeout(() => setPhotoSavedSuccess(false), 2500);
    }
  };

  const handleSelectPreset = (url: string) => {
    setAvatarUrl(url);
    saveProfileChanges(url, profileName, profileEmail);
  };

  const handleApplyCustomUrl = () => {
    if (customUrlInput.trim()) {
      setAvatarUrl(customUrlInput.trim());
      saveProfileChanges(customUrlInput.trim(), profileName, profileEmail);
      setCustomUrlInput('');
      setIsCustomUrlOpen(false);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveProfileChanges(avatarUrl, profileName, profileEmail);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-5xl mx-auto"
    >
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-border dark:border-dark-border shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-[9px] font-black uppercase tracking-widest border border-primary/20">
              Control Panel
            </span>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-main">System & Account Settings</h2>
          <p className="text-xs text-sub mt-1">Manage profile picture, Google authentication, Safaricom Daraja API credentials, and settlement preferences.</p>
        </div>

        <button 
          onClick={handleSaveSettings}
          type="button"
          className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-2xl font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98]"
        >
          {savedSuccess ? <CheckCircle2 size={16} /> : <Save size={16} />}
          <span>{savedSuccess ? 'Settings Saved!' : 'Save Configurations'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: PROFILE & GOOGLE AUTH */}
        <div className="lg:col-span-5 space-y-6">
          {/* IDENTITY PROFILE CARD WITH AVATAR UPLOAD */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-border dark:border-dark-border shadow-md space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 dark:border-dark-border/60 pb-4">
              <div className="flex items-center gap-2">
                <User size={18} className="text-primary" />
                <h3 className="text-sm font-black text-main uppercase tracking-tight">Identity & Profile Picture</h3>
              </div>
              {currentUser?.googleLinked && (
                <span className="text-[9px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Google Verified
                </span>
              )}
            </div>

            {/* AVATAR UPLOADER SECTION */}
            <div className="flex flex-col items-center text-center p-5 bg-gradient-to-b from-gray-50 to-gray-100/50 dark:from-slate-800/80 dark:to-slate-900/80 rounded-2xl border border-border/60 dark:border-dark-border/60 space-y-4 relative overflow-hidden">
              <input 
                type="file" 
                ref={fileInputRef} 
                accept="image/*" 
                onChange={handleFileUpload} 
                className="hidden" 
              />

              <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/30 shadow-xl group-hover:border-primary transition-all relative">
                  <img src={avatarUrl} alt={profileName} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <Camera size={24} />
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark transition-transform active:scale-95 border-2 border-white dark:border-slate-900"
                  title="Upload profile picture"
                >
                  <Camera size={14} />
                </button>
              </div>

              <div>
                <p className="text-sm font-black text-main">{profileName}</p>
                <p className="text-xs text-sub font-mono">{profileEmail}</p>
              </div>

              {photoSavedSuccess && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1"
                >
                  <CheckCircle2 size={12} /> Profile Picture Updated!
                </motion.div>
              )}

              {/* ACTION BUTTONS FOR PROFILE PHOTO */}
              <div className="w-full space-y-2 pt-2">
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-primary hover:bg-primary-dark text-white py-2.5 rounded-xl font-black uppercase text-xs tracking-wider transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Upload size={14} /> Upload Photo from Device
                </button>

                {/* PRESET AVATARS ROW */}
                <div className="pt-2">
                  <span className="text-[9px] font-black text-sub uppercase tracking-widest block mb-2">Or Select Preset Avatar</span>
                  <div className="flex items-center justify-center gap-2">
                    {PRESET_AVATARS.map((url, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectPreset(url)}
                        className={cn(
                          "w-9 h-9 rounded-full overflow-hidden border-2 transition-all hover:scale-110",
                          avatarUrl === url ? "border-primary ring-2 ring-primary/30 scale-105" : "border-transparent opacity-80 hover:opacity-100"
                        )}
                      >
                        <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* CUSTOM URL TOGGLE */}
                <div className="pt-2">
                  {!isCustomUrlOpen ? (
                    <button 
                      type="button"
                      onClick={() => setIsCustomUrlOpen(true)}
                      className="text-[10px] font-bold text-sub hover:text-primary underline transition-colors"
                    >
                      Paste Image URL
                    </button>
                  ) : (
                    <div className="flex gap-2 pt-1">
                      <input 
                        type="text" 
                        value={customUrlInput}
                        onChange={(e) => setCustomUrlInput(e.target.value)}
                        placeholder="https://example.com/photo.jpg"
                        className="flex-1 bg-white dark:bg-slate-800 border border-border dark:border-dark-border px-3 py-1.5 rounded-lg text-xs font-mono text-main focus:outline-none"
                      />
                      <button 
                        type="button" 
                        onClick={handleApplyCustomUrl}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-black uppercase"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* EDITABLE NAME & EMAIL */}
            <div className="space-y-3 pt-2">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Account Name</label>
                <input 
                  type="text" 
                  value={profileName}
                  onChange={(e) => {
                    setProfileName(e.target.value);
                    saveProfileChanges(avatarUrl, e.target.value, profileEmail);
                  }}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border px-3.5 py-2 rounded-xl text-xs font-bold text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Google Email</label>
                <input 
                  type="email" 
                  value={profileEmail}
                  onChange={(e) => {
                    setProfileEmail(e.target.value);
                    saveProfileChanges(avatarUrl, profileName, e.target.value);
                  }}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border px-3.5 py-2 rounded-xl text-xs font-mono text-main focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div className="p-3 bg-gray-50 dark:bg-slate-800/60 rounded-xl">
                <span className="text-[9px] font-black text-sub uppercase block">KYC Level</span>
                <span className="font-bold text-main">{currentUser?.kycTier || 'Tier 2 Enterprise'}</span>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-slate-800/60 rounded-xl">
                <span className="text-[9px] font-black text-sub uppercase block">Linked M-Pesa</span>
                <span className="font-mono font-bold text-emerald-500">{primaryMpesaNumber}</span>
              </div>
            </div>

            <button 
              onClick={onOpenGoogleAuth}
              className="w-full py-2.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-main rounded-xl font-black uppercase text-xs tracking-wider transition-all"
            >
              Google Auth Status & Logout
            </button>
          </div>

          {/* THEME & APPEARANCE */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-border dark:border-dark-border shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isDark ? <Moon size={18} className="text-primary" /> : <Sun size={18} className="text-amber-500" />}
                <h3 className="text-sm font-black text-main uppercase tracking-tight">Interface Theme</h3>
              </div>
              <button 
                onClick={onToggleTheme}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 border",
                  isDark ? "bg-slate-800 text-white border-slate-700" : "bg-gray-100 text-slate-900 border-gray-200"
                )}
              >
                {isDark ? 'Dark Mode Active' : 'Light Mode Active'}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DARAJA API & PREFERENCES */}
        <div className="lg:col-span-7 space-y-6">
          {/* SAFARICOM DARAJA CREDENTIALS */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-border dark:border-dark-border shadow-md space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 dark:border-dark-border/60 pb-4">
              <div className="flex items-center gap-2">
                <Key size={18} className="text-emerald-500" />
                <div>
                  <h3 className="text-sm font-black text-main uppercase tracking-tight">Safaricom Daraja 2.0 Integration</h3>
                  <p className="text-[10px] text-sub">Direct API keys for live M-PESA STK Push and C2B/B2C Webhooks</p>
                </div>
              </div>

              <div className="flex gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl border border-border/50 dark:border-dark-border/50">
                <button 
                  type="button" 
                  onClick={() => setDarajaEnv('SANDBOX')}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition-all",
                    darajaEnv === 'SANDBOX' ? "bg-emerald-500 text-white" : "text-sub"
                  )}
                >
                  Sandbox
                </button>
                <button 
                  type="button" 
                  onClick={() => setDarajaEnv('PRODUCTION')}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition-all",
                    darajaEnv === 'PRODUCTION' ? "bg-emerald-500 text-white" : "text-sub"
                  )}
                >
                  Production
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Consumer Key</label>
                  <input 
                    type="text" 
                    value={consumerKey}
                    onChange={(e) => setConsumerKey(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border px-3 py-2.5 rounded-xl text-xs font-mono text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Consumer Secret</label>
                  <input 
                    type="password" 
                    value={consumerSecret}
                    onChange={(e) => setConsumerSecret(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border px-3 py-2.5 rounded-xl text-xs font-mono text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Business Shortcode</label>
                  <input 
                    type="text" 
                    value={shortcode}
                    onChange={(e) => setShortcode(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border px-3 py-2.5 rounded-xl text-xs font-mono text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Online Passkey</label>
                  <input 
                    type="password" 
                    value={passkey}
                    onChange={(e) => setPasskey(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border px-3 py-2.5 rounded-xl text-xs font-mono text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CURRENCY & SETTLEMENT PREFERENCES */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-border dark:border-dark-border shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 dark:border-dark-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Globe size={18} className="text-primary" />
                <h3 className="text-sm font-black text-main uppercase tracking-tight">Settlement & FX Preferences</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-sub block mb-1">Source Currency Base</label>
                <select 
                  value={defaultCurrency}
                  onChange={(e) => setDefaultCurrency(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-border dark:border-dark-border px-3 py-2.5 rounded-xl text-xs font-bold text-main focus:outline-none"
                >
                  <option value="GBP">GBP - British Pound Sterling (£)</option>
                  <option value="USD">USD - US Dollar ($)</option>
                  <option value="EUR">EUR - Euro (€)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800/60 rounded-xl border border-border/50 dark:border-dark-border/50">
                <div>
                  <p className="text-xs font-bold text-main">Auto-Lock FX Rate</p>
                  <p className="text-[10px] text-sub">Lock top route rate automatically</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={autoSettle}
                  onChange={(e) => setAutoSettle(e.target.checked)}
                  className="w-4 h-4 text-primary accent-primary rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

