import React, { useState, useEffect } from 'react';
import {
  Sliders,
  X,
  Sun,
  Moon,
  Globe,
  Bell,
  ShieldCheck,
  Zap,
  Lock,
  Download,
  RotateCcw,
  Check,
  Monitor,
  Volume2,
  VolumeX,
  Eye,
  Mail,
  User,
  Sparkles,
  CreditCard,
  HardDrive,
  FileCode,
} from 'lucide-react';
import { Language, LANGUAGE_LABELS } from '../lib/i18n';

export interface AppSettings {
  theme: 'dark' | 'light';
  language: Language;
  fontSize: 'sm' | 'md' | 'lg';
  density: 'comfortable' | 'compact';
  reducedMotion: boolean;
  soundEffects: boolean;
  pushNotifications: boolean;
  emailNotifications: boolean;
  digestFrequency: 'realtime' | 'daily' | 'weekly';
  profileVisibility: 'public' | 'verified_only' | 'private';
  showBadges: boolean;
  twoFactorAuth: boolean;
  aiAutoMatch: boolean;
  defaultCurrency: string;
  offlineSync: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  language: 'en',
  fontSize: 'md',
  density: 'comfortable',
  reducedMotion: false,
  soundEffects: true,
  pushNotifications: true,
  emailNotifications: true,
  digestFrequency: 'realtime',
  profileVisibility: 'public',
  showBadges: true,
  twoFactorAuth: false,
  aiAutoMatch: true,
  defaultCurrency: 'USD',
  offlineSync: true,
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: 'dark' | 'light';
  onToggleTheme: () => void;
  currentLang: Language;
  setLanguage: (lang: Language) => void;
  onSaveSettings?: (settings: AppSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  onToggleTheme,
  currentLang,
  setLanguage,
  onSaveSettings,
}) => {
  const isDark = currentTheme === 'dark';

  const [activeTab, setActiveTab] = useState<'appearance' | 'notifications' | 'privacy' | 'system'>('appearance');

  // Local settings state initialized from localStorage or defaults
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('guna_app_settings');
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to parse saved settings', e);
    }
    return {
      ...DEFAULT_SETTINGS,
      theme: currentTheme,
      language: currentLang,
    };
  });

  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      theme: currentTheme,
      language: currentLang,
    }));
  }, [currentTheme, currentLang]);

  if (!isOpen) return null;

  const handleSettingChange = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);

    // Sync theme / language if changed directly
    if (key === 'theme' && value !== currentTheme) {
      onToggleTheme();
    }
    if (key === 'language' && value !== currentLang) {
      setLanguage(value as Language);
    }
  };

  const handleSave = () => {
    try {
      localStorage.setItem('guna_app_settings', JSON.stringify(settings));
      if (onSaveSettings) {
        onSaveSettings(settings);
      }
      setSavedToast(true);
      setTimeout(() => {
        setSavedToast(false);
        onClose();
      }, 1200);
    } catch (e) {
      console.error('Failed to persist settings:', e);
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset all app settings to default parameters?')) {
      setSettings(DEFAULT_SETTINGS);
      localStorage.removeItem('guna_app_settings');
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `guna_settings_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className={`rounded-3xl max-w-2xl w-full border shadow-2xl transition-all overflow-hidden my-8 ${
        isDark ? 'bg-slate-900 border-white/15 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        {/* Header */}
        <div className={`p-6 border-b flex items-center justify-between ${
          isDark ? 'border-white/10 bg-slate-950/50' : 'border-slate-100 bg-slate-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight">Platform Settings & Configuration</h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Adjust visual theme, notifications, security controls, and local app preferences.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition cursor-pointer ${
              isDark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className={`flex border-b overflow-x-auto px-6 pt-3 gap-2 text-xs font-bold ${
          isDark ? 'border-white/10 bg-slate-900/50' : 'border-slate-100 bg-slate-50'
        }`}>
          <button
            onClick={() => setActiveTab('appearance')}
            className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'appearance'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <Sun className="w-4 h-4" />
            Appearance & Visuals
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'notifications'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <Bell className="w-4 h-4" />
            Alerts & Notifications
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'privacy'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Privacy & Account
          </button>

          <button
            onClick={() => setActiveTab('system')}
            className={`pb-3 px-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'system'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <Zap className="w-4 h-4" />
            System & Storage
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          {/* TAB 1: APPEARANCE */}
          {activeTab === 'appearance' && (
            <div className="space-y-5">
              {/* Theme Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                  Canvas Theme Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleSettingChange('theme', 'dark')}
                    className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition cursor-pointer ${
                      settings.theme === 'dark'
                        ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30'
                        : isDark
                        ? 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <Moon className="w-5 h-5 text-amber-300 shrink-0" />
                    <div>
                      <div className="font-bold text-xs">Dark Canvas Mode</div>
                      <div className="text-[10px] opacity-70">Deep slate theme for reduced eye strain</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSettingChange('theme', 'light')}
                    className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition cursor-pointer ${
                      settings.theme === 'light'
                        ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30'
                        : isDark
                        ? 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <Sun className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <div className="font-bold text-xs">Light Sunlight Mode</div>
                      <div className="text-[10px] opacity-70">High contrast white layout</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Language Preference */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                  System Display Language
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(LANGUAGE_LABELS) as Language[]).map((langKey) => (
                    <button
                      key={langKey}
                      type="button"
                      onClick={() => handleSettingChange('language', langKey)}
                      className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                        settings.language === langKey
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                          : isDark
                          ? 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-base">{LANGUAGE_LABELS[langKey].flag}</span>
                      <span>{LANGUAGE_LABELS[langKey].name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size & Layout Density */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                    Interface Font Scale
                  </label>
                  <select
                    value={settings.fontSize}
                    onChange={(e) => handleSettingChange('fontSize', e.target.value as any)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border ${
                      isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <option value="sm">Small (90%)</option>
                    <option value="md">Standard (100%)</option>
                    <option value="lg">Large (110%)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                    Interface Layout Density
                  </label>
                  <select
                    value={settings.density}
                    onChange={(e) => handleSettingChange('density', e.target.value as any)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border ${
                      isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <option value="comfortable">Comfortable Spacing</option>
                    <option value="compact">Compact Grid</option>
                  </select>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2">
                <label className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer ${
                  isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div>
                    <div className="text-xs font-bold">Reduced Motion Animations</div>
                    <div className="text-[10px] opacity-60">Disable spring transitions for motion sensitivity</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.reducedMotion}
                    onChange={(e) => handleSettingChange('reducedMotion', e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                </label>

                <label className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer ${
                  isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div>
                    <div className="text-xs font-bold">UI Sound Feedback</div>
                    <div className="text-[10px] opacity-60">Play subtle audio cues when performing tasks or payments</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.soundEffects}
                    onChange={(e) => handleSettingChange('soundEffects', e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-indigo-400" />
                  <div>
                    <div className="text-xs font-bold">Push Browser Notifications</div>
                    <div className="text-[10px] opacity-60">Get instant desktop popups when non-profits message you</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.pushNotifications}
                  onChange={(e) => handleSettingChange('pushNotifications', e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>

              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold">Email Digest & Task Alerts</div>
                    <div className="text-[10px] opacity-60">Receive email notifications for task matches and application progress</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                  Email Summary Frequency
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'realtime', label: 'Real-Time' },
                    { id: 'daily', label: 'Daily Digest' },
                    { id: 'weekly', label: 'Weekly Summary' },
                  ].map((freq) => (
                    <button
                      key={freq.id}
                      type="button"
                      onClick={() => handleSettingChange('digestFrequency', freq.id as any)}
                      className={`p-3 rounded-2xl border text-xs font-bold transition cursor-pointer ${
                        settings.digestFrequency === freq.id
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                          : isDark
                          ? 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {freq.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PRIVACY & ACCOUNT */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                  Volunteer Profile Visibility
                </label>
                <div className="space-y-2">
                  {[
                    { id: 'public', title: 'Public Directory', desc: 'Visible to all verified NGOs, sponsors, and community members' },
                    { id: 'verified_only', title: 'Verified Non-Profits Only', desc: 'Restricted to authenticated NGO organizations' },
                    { id: 'private', title: 'Private / Stealth Mode', desc: 'Hidden from search directories; apply to tasks manually' },
                  ].map((vis) => (
                    <button
                      key={vis.id}
                      type="button"
                      onClick={() => handleSettingChange('profileVisibility', vis.id as any)}
                      className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                        settings.profileVisibility === vis.id
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                          : isDark
                          ? 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-xs">{vis.title}</div>
                        <div className="text-[10px] opacity-70">{vis.desc}</div>
                      </div>
                      {settings.profileVisibility === vis.id && <Check className="w-4 h-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div>
                  <div className="text-xs font-bold">Display Verification Badges</div>
                  <div className="text-[10px] opacity-60">Show completed task hours & official NGO verification seals</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showBadges}
                  onChange={(e) => handleSettingChange('showBadges', e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>

              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div>
                  <div className="text-xs font-bold">Two-Factor Authentication (2FA)</div>
                  <div className="text-[10px] opacity-60">Require authenticator passcode on login</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.twoFactorAuth}
                  onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>
            </div>
          )}

          {/* TAB 4: SYSTEM & STORAGE */}
          {activeTab === 'system' && (
            <div className="space-y-4">
              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <div>
                    <div className="text-xs font-bold">Gemini AI Auto-Match Engine</div>
                    <div className="text-[10px] opacity-60">Automatically calculate candidate scores for non-profit postings</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.aiAutoMatch}
                  onChange={(e) => handleSettingChange('aiAutoMatch', e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>

              <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${
                isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-3">
                  <HardDrive className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold">PWA Offline Caching & Sync</div>
                    <div className="text-[10px] opacity-60">Cache active tasks locally for offline field work</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.offlineSync}
                  onChange={(e) => handleSettingChange('offlineSync', e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleExportData}
                  className="w-full sm:w-1/2 py-3 bg-white/10 hover:bg-white/15 text-xs font-bold rounded-2xl border border-white/10 flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Download className="w-4 h-4 text-indigo-400" /> Export Backup JSON
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-1/2 py-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-2xl border border-rose-500/30 flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <RotateCcw className="w-4 h-4" /> Reset Settings to Default
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className={`p-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isDark ? 'border-white/10 bg-slate-950/80' : 'border-slate-100 bg-slate-50'
        }`}>
          {savedToast ? (
            <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <Check className="w-4 h-4" /> Settings Updated Successfully!
            </div>
          ) : (
            <span className="text-[11px] opacity-60">Changes are automatically prepared for instant saving</span>
          )}

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                isDark ? 'bg-white/10 text-slate-300 hover:bg-white/15' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-2xl text-xs font-black shadow-lg shadow-indigo-600/30 border border-indigo-400/30 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Check className="w-4 h-4" /> Save Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
