import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Globe,
  Bell,
  Heart,
  User as UserIcon,
  PlusCircle,
  BarChart3,
  ShieldCheck,
  Briefcase,
  CreditCard,
  MessageSquare,
  LogOut,
  ChevronDown,
  Sparkles,
  Layers,
  CheckCircle2,
  Sliders,
  HardDrive,
} from 'lucide-react';
import { User, AppNotification } from '../types';
import { Language, LANGUAGE_LABELS, translations } from '../lib/i18n';

interface NavbarProps {
  currentUser: User | null;
  currentLang: Language;
  notifications: AppNotification[];
  activeTab: string;
  theme: 'dark' | 'light';
  setActiveTab: (tab: string) => void;
  setLanguage: (lang: Language) => void;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onOpenCreateTask: () => void;
  onOpenDonate: () => void;
  onOpenSettings?: () => void;
  onSelectDemoUser: (userId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentLang,
  notifications,
  activeTab,
  theme,
  setActiveTab,
  setLanguage,
  onToggleTheme,
  onOpenAuth,
  onOpenCreateTask,
  onOpenDonate,
  onOpenSettings,
  onSelectDemoUser,
}) => {
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showDemoDropdown, setShowDemoDropdown] = useState(false);

  const t = translations[currentLang];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const isDark = theme === 'dark';

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors ${
      isDark ? 'bg-slate-950/70 text-slate-100 border-white/10 shadow-xl shadow-slate-950/50' : 'bg-white/80 text-slate-900 border-slate-200 shadow-md shadow-slate-200/50'
    }`}>
      {/* Top Announcement & Demo Presets Bar */}
      <div className={`text-xs py-1.5 px-4 flex flex-wrap justify-between items-center gap-2 border-b ${
        isDark ? 'bg-slate-950/90 text-slate-300 border-white/5' : 'bg-slate-100/90 text-slate-700 border-slate-200'
      }`}>
        <div className="flex items-center gap-2 font-medium">
          <span className="bg-indigo-500/20 text-indigo-400 font-bold px-2 py-0.5 rounded-full border border-indigo-500/30 text-[10px]">
            GUNA Platform v2.0
          </span>
          <span className="hidden sm:inline opacity-80">
            Secure Micro-Tasking, Automated Payment Processing & Admin Control Studio
          </span>
        </div>

        {/* Quick Demo Role Switcher */}
        <div className="relative flex items-center gap-3">
          <span className="opacity-70 text-[11px] font-medium hidden md:inline">
            Quick Persona:
          </span>
          <div className="relative">
            <button
              onClick={() => setShowDemoDropdown(!showDemoDropdown)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition cursor-pointer border ${
                isDark ? 'bg-white/10 hover:bg-white/15 text-slate-200 border-white/10' : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
              }`}
            >
              <span className="font-semibold text-indigo-400">
                {currentUser ? `${currentUser.name} (${currentUser.role})` : 'Select Persona'}
              </span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {showDemoDropdown && (
              <div className={`absolute right-0 mt-1.5 w-64 rounded-2xl shadow-2xl border py-1.5 z-50 text-xs backdrop-blur-2xl ${
                isDark ? 'bg-slate-900/95 border-white/15 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
              }`}>
                <div className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold border-b ${
                  isDark ? 'text-slate-400 border-white/10' : 'text-slate-500 border-slate-100'
                }`}>
                  Switch Demo User Persona
                </div>
                <button
                  onClick={() => {
                    onSelectDemoUser('u_sarah');
                    setShowDemoDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center justify-between cursor-pointer transition-colors ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <div className="font-medium text-indigo-400">Sarah Chen</div>
                    <div className="text-[10px] opacity-70">Volunteer • Language & Tech</div>
                  </div>
                  {currentUser?.id === 'u_sarah' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
                <button
                  onClick={() => {
                    onSelectDemoUser('u_globalcare');
                    setShowDemoDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center justify-between cursor-pointer transition-colors ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <div className="font-medium text-emerald-400">Elena Rostova</div>
                    <div className="text-[10px] opacity-70">Organizer • GlobalCare NGO</div>
                  </div>
                  {currentUser?.id === 'u_globalcare' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
                <button
                  onClick={() => {
                    onSelectDemoUser('u_alex');
                    setShowDemoDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center justify-between cursor-pointer transition-colors ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <div className="font-medium text-purple-400">Alex Rivera (Admin)</div>
                    <div className="text-[10px] opacity-70">Administrator • Full Control</div>
                  </div>
                  {currentUser?.id === 'u_alex' && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('feed')}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-all border border-indigo-400/40">
                G
              </div>
              <div>
                <span className={`text-2xl font-black tracking-tight flex items-center gap-1 ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  GUNA<span className="text-indigo-500 font-bold text-sm ml-1 px-1.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20">STUDIO</span>
                </span>
                <span className={`hidden lg:block text-[10px] font-bold uppercase tracking-widest ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}>
                  Tasking & Payment Processing
                </span>
              </div>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'feed'
                  ? 'bg-indigo-600 text-white shadow-md font-semibold'
                  : isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-4 h-4" />
              Tasks & Services
            </button>

            <button
              onClick={() => setActiveTab('applications')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'applications'
                  ? 'bg-indigo-600 text-white shadow-md font-semibold'
                  : isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Applications
            </button>

            <button
              onClick={() => setActiveTab('payments')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'payments'
                  ? 'bg-indigo-600 text-white shadow-md font-semibold'
                  : isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Payment Gateway
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'analytics'
                  ? 'bg-indigo-600 text-white shadow-md font-semibold'
                  : isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Analytics
            </button>

            <button
              onClick={() => setActiveTab('drive')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'drive'
                  ? 'bg-indigo-600 text-white shadow-md font-semibold'
                  : isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <HardDrive className="w-4 h-4 text-emerald-400" />
              Google Drive
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-purple-600 text-white shadow-md font-semibold'
                  : isDark
                  ? 'text-purple-300 hover:text-white hover:bg-purple-500/10'
                  : 'text-purple-700 hover:text-purple-900 hover:bg-purple-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Dashboard
            </button>
          </nav>

          {/* Actions & Utilities */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Switcher Toggle (Dark / Light) */}
            <button
              onClick={onToggleTheme}
              className={`p-2 rounded-xl border transition cursor-pointer flex items-center justify-center ${
                isDark
                  ? 'bg-white/10 text-amber-300 border-white/10 hover:bg-white/20'
                  : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
              }`}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Platform Settings Button */}
            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className={`p-2 rounded-xl border transition cursor-pointer flex items-center justify-center ${
                  isDark
                    ? 'bg-white/10 text-indigo-300 border-white/10 hover:bg-white/20'
                    : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                }`}
                title="Platform Settings & Preferences"
              >
                <Sliders className="w-4 h-4" />
              </button>
            )}

            {/* Post Task Button */}
            <button
              onClick={onOpenCreateTask}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/30 border border-indigo-400/30 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Post Task</span>
            </button>

            {/* Payment / Upgrade Button */}
            <button
              onClick={onOpenDonate}
              className={`px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition cursor-pointer border ${
                isDark
                  ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
              }`}
            >
              <CreditCard className="w-4 h-4 text-amber-500" />
              <span className="hidden sm:inline">Checkout / Donate</span>
            </button>

            {/* Language Picker */}
            <div className="relative">
              <button
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className={`p-2 rounded-xl transition cursor-pointer flex items-center gap-1 border ${
                  isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/10 border-transparent'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100 border-transparent'
                }`}
                title="Select Language"
              >
                <span className="text-base">{LANGUAGE_LABELS[currentLang].flag}</span>
                <span className="text-xs font-semibold uppercase">{currentLang}</span>
              </button>

              {showLangDropdown && (
                <div className={`absolute right-0 mt-2 w-40 rounded-2xl shadow-2xl border py-1.5 z-50 text-sm backdrop-blur-2xl ${
                  isDark ? 'bg-slate-900/95 border-white/15 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
                }`}>
                  {(Object.keys(LANGUAGE_LABELS) as Language[]).map((langKey) => (
                    <button
                      key={langKey}
                      onClick={() => {
                        setLanguage(langKey);
                        setShowLangDropdown(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 flex items-center justify-between transition-colors ${
                        currentLang === langKey
                          ? 'font-bold text-indigo-500 bg-indigo-500/10'
                          : isDark
                          ? 'hover:bg-white/10 text-slate-300'
                          : 'hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{LANGUAGE_LABELS[langKey].flag}</span>
                        <span>{LANGUAGE_LABELS[langKey].name}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className={`p-2 rounded-xl transition cursor-pointer relative border ${
                  isDark
                    ? 'text-slate-300 hover:text-white hover:bg-white/10 border-transparent'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100 border-transparent'
                }`}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div className={`absolute right-0 mt-2 w-80 rounded-2xl shadow-2xl border p-3 z-50 backdrop-blur-2xl ${
                  isDark ? 'bg-slate-900/95 border-white/15 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
                }`}>
                  <div className={`flex items-center justify-between pb-2 border-b mb-2 ${
                    isDark ? 'border-white/10' : 'border-slate-100'
                  }`}>
                    <span className="font-bold text-sm">Notifications</span>
                    <span className="text-xs opacity-60">{notifications.length} Total</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs opacity-60 py-3 text-center">No new notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs border ${
                            n.isRead
                              ? isDark
                                ? 'bg-white/5 border-white/5 text-slate-400'
                                : 'bg-slate-50 border-slate-100 text-slate-500'
                              : 'bg-indigo-500/10 border-indigo-500/30 font-medium'
                          }`}
                        >
                          <div className="font-bold mb-0.5">{n.title}</div>
                          <div>{n.message}</div>
                          <div className="text-[10px] opacity-60 mt-1">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Avatar / Sign In */}
            {currentUser ? (
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-2 p-1 rounded-full border transition cursor-pointer ${
                  activeTab === 'profile'
                    ? 'border-indigo-500 ring-2 ring-indigo-500/30'
                    : isDark
                    ? 'border-white/15 hover:border-white/30'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="text-xs font-semibold text-indigo-500 hover:text-indigo-600 bg-indigo-500/10 hover:bg-indigo-500/20 px-3.5 py-2 rounded-xl border border-indigo-500/30 transition cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

