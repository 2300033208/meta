import { motion } from 'framer-motion';
import { User, Settings as SettingsIcon, Bell, Shield, Key } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { toast } from 'sonner';

export function Settings() {
  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  return (
    <div className="py-12 px-8 md:px-16 min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 flex items-center gap-4">
          <SettingsIcon className="w-8 h-8 text-[var(--color-brand-blue)]" />
          Settings & Profile
        </h1>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-2">
            <button className="w-full text-left px-4 py-3 bg-white/10 rounded-lg text-white font-medium flex items-center gap-3 border border-[var(--color-brand-blue)]/50">
              <User className="w-4 h-4 text-[var(--color-brand-blue)]" /> Profile
            </button>
            <button className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-lg text-white/70 font-medium flex items-center gap-3 transition-colors">
              <Key className="w-4 h-4" /> API Keys
            </button>
            <button className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-lg text-white/70 font-medium flex items-center gap-3 transition-colors">
              <Bell className="w-4 h-4" /> Notifications
            </button>
            <button className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-lg text-white/70 font-medium flex items-center gap-3 transition-colors">
              <Shield className="w-4 h-4" /> Security
            </button>
          </div>

          <div className="md:col-span-2 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <h2 className="text-xl font-bold mb-4">Personal Information</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-white/50">First Name</label>
                    <input type="text" defaultValue="Data" className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-[var(--color-brand-blue)]" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-white/50">Last Name</label>
                    <input type="text" defaultValue="Scientist" className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-[var(--color-brand-blue)]" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-white/50">Email Address</label>
                  <input type="email" defaultValue="data.scientist@company.com" className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-[var(--color-brand-blue)]" />
                </div>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <h2 className="text-xl font-bold mb-4">Theme Preferences</h2>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="theme" defaultChecked className="text-[var(--color-brand-blue)]" />
                  <span className="text-sm">Cyberpunk (Dark)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-white/50">
                  <input type="radio" name="theme" disabled />
                  <span className="text-sm">Focus (Light) - Coming Soon</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end">
              <button onClick={handleSave} className="px-6 py-3 bg-[var(--color-brand-blue)] text-black font-bold rounded-lg shadow-[0_0_15px_rgba(0,240,255,0.4)] hover:shadow-[0_0_25px_rgba(0,240,255,0.6)] transition-all">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
