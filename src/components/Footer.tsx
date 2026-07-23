import React, { useState } from 'react';
import {
  Heart,
  Globe,
  Mail,
  ShieldCheck,
  Code2,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  Layers,
  Briefcase,
  CreditCard,
  BarChart3,
  Sliders,
  UserCheck,
  Terminal,
  HardDrive,
} from 'lucide-react';

interface FooterProps {
  theme?: 'dark' | 'light';
  setActiveTab: (tab: string) => void;
  onOpenSettings: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  theme = 'dark',
  setActiveTab,
  onOpenSettings,
}) => {
  const isDark = theme === 'dark';
  const [copiedEmail, setCopiedEmail] = useState(false);

  const developerEmail = 'abrhasamuel362@gmail.co';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(developerEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <footer className={`border-t relative z-10 transition-colors ${
      isDark ? 'bg-slate-950/90 text-slate-300 border-white/10' : 'bg-white/90 text-slate-700 border-slate-200'
    }`}>
      {/* Top Banner Accent */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Column 1: Platform Overview & Mission */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-indigo-600/30">
                G
              </div>
              <span className={`text-xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                GUNA<span className="text-indigo-500 font-bold text-xs ml-1 px-1.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20">STUDIO</span>
              </span>
            </div>

            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              A next-generation civic technology platform connecting non-profit organizations, community organizers, and global volunteers through intelligent micro-tasking, Stripe payment gateways, and AI-driven candidate matching.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> PCI-DSS Level 1
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Gemini AI Engine
              </span>
              <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" /> Global NGO Suite
              </span>
            </div>
          </div>

          {/* Column 2: Platform Navigation Links */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className={`text-xs font-black uppercase tracking-wider ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Platform Navigation
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <button
                  onClick={() => setActiveTab('feed')}
                  className="hover:text-indigo-400 transition flex items-center gap-2 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 opacity-60" /> Tasks & Opportunity Feed
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('applications')}
                  className="hover:text-indigo-400 transition flex items-center gap-2 cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 opacity-60" /> Volunteer Applications
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('payments')}
                  className="hover:text-indigo-400 transition flex items-center gap-2 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5 opacity-60" /> Stripe Payment Gateway
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className="hover:text-indigo-400 transition flex items-center gap-2 cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5 opacity-60" /> Analytics & Impact Metrics
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('drive')}
                  className="hover:text-emerald-400 transition flex items-center gap-2 cursor-pointer text-emerald-400"
                >
                  <HardDrive className="w-3.5 h-3.5" /> Google Drive Storage Vault
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('admin')}
                  className="hover:text-purple-400 transition flex items-center gap-2 cursor-pointer text-purple-400"
                >
                  <UserCheck className="w-3.5 h-3.5" /> Admin Moderation Studio
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenSettings}
                  className="hover:text-indigo-400 transition flex items-center gap-2 cursor-pointer text-indigo-400"
                >
                  <Sliders className="w-3.5 h-3.5" /> Platform Settings
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3 & 4: About Developer - Samuel Abrha */}
          <div className="lg:col-span-5">
            <div className={`p-6 rounded-3xl border relative overflow-hidden space-y-4 ${
              isDark
                ? 'bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border-indigo-500/30'
                : 'bg-gradient-to-br from-indigo-50 via-white to-slate-50 border-indigo-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-black uppercase tracking-wider">
                  <Code2 className="w-4 h-4" />
                  <span>Lead Developer & Creator</span>
                </div>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                  Full-Stack Architect
                </span>
              </div>

              <div>
                <h3 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Samuel Abrha
                </h3>
                <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  Passionate full-stack software engineer dedicated to building scalable civic technologies, real-time community engagement engines, and elegant web platforms.
                </p>
              </div>

              {/* Developer Contact Email & Copy Action */}
              <div className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs ${
                isDark ? 'bg-slate-950/80 border-white/10' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Direct Email Contact</div>
                    <a
                      href={`mailto:${developerEmail}`}
                      className="font-mono font-bold text-indigo-400 hover:underline text-xs"
                    >
                      {developerEmail}
                    </a>
                  </div>
                </div>

                <button
                  onClick={handleCopyEmail}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 border ${
                    copiedEmail
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      : isDark
                      ? 'bg-white/10 hover:bg-white/15 text-slate-200 border-white/10'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  }`}
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? 'Copied!' : 'Copy Email'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between text-[11px] opacity-70 pt-1">
                <span>© {new Date().getFullYear()} Samuel Abrha. All rights reserved.</span>
                <a
                  href={`mailto:${developerEmail}`}
                  className="text-indigo-400 font-semibold hover:underline flex items-center gap-1"
                >
                  <span>Send Inquiries</span> <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Rights & Policy Bar */}
        <div className={`pt-8 mt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-70 ${
          isDark ? 'border-white/10' : 'border-slate-200'
        }`}>
          <div>
            GUNA Civic Volunteer Platform • Engineered by <span className="font-bold text-indigo-400">Samuel Abrha</span> ({developerEmail})
          </div>

          <div className="flex items-center gap-4">
            <a href="#terms" className="hover:text-indigo-400 transition">Terms of Service</a>
            <a href="#privacy" className="hover:text-indigo-400 transition">Privacy Policy</a>
            <button onClick={onOpenSettings} className="hover:text-indigo-400 transition cursor-pointer">
              Settings & Preferences
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
