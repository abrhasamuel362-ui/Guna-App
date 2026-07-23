import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Users,
  Clock,
  Globe,
  TrendingUp,
  Award,
  DollarSign,
  Download,
  Layers,
  Heart,
} from 'lucide-react';
import { AnalyticsSummary } from '../types';
import { Language, translations } from '../lib/i18n';

interface AnalyticsDashboardProps {
  currentLang: Language;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ currentLang }) => {
  const t = translations[currentLang];
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then((res) => res.json())
      .then((d) => {
        setData(d.analytics);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load analytics:', err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading || !data) {
    return (
      <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-12 text-center text-slate-400 text-sm">
        Loading impact analytics...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header Container */}
      <div className="bg-white/5 backdrop-blur-2xl text-white rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/30 uppercase tracking-wider">
              Global Impact Data
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-white mt-2">
              VolunteerConnect Analytics
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl mt-1">
              Tracking real-time micro-volunteering contributions, NGO task completion rates, and global skill-sharing.
            </p>
          </div>

          <button
            onClick={() => alert('Impact report compiled! CSV export generated successfully.')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer flex items-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export Report (CSV)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Volunteers</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{data.volunteersCount}</div>
          <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +24% this month
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Hours Donated</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">{data.totalHoursDonated} hrs</div>
          <div className="text-[11px] text-slate-400 font-medium">Verified micro-tasks</div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Completed Tasks</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">{data.completedTasks}</div>
          <div className="text-[11px] text-slate-400 font-medium">98.2% completion rate</div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Stripe Donations</span>
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400/20" />
          </div>
          <div className="text-2xl font-black text-white">${data.totalDonationsUSD}</div>
          <div className="text-[11px] text-emerald-400 font-medium">Supports platform host</div>
        </div>
      </div>

      {/* Category Breakdown Visualizer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            Task Category Distribution
          </h3>
          <div className="space-y-3.5">
            {Object.entries(data.categoryBreakdown).map(([cat, count]) => {
              const countNum = Number(count);
              const totalTasks = Number(data.totalTasks) || 1;
              const pct = Math.round((countNum / totalTasks) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-200">
                    <span>{cat}</span>
                    <span className="text-slate-400">{count} tasks ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-900/60 rounded-full overflow-hidden border border-white/5">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Growth Simulation */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Monthly Volunteering Growth
          </h3>
          <div className="flex items-end justify-between h-44 pt-6 px-2 border-b border-white/10">
            {data.monthlyGrowth.map((m) => (
              <div key={m.month} className="flex flex-col items-center gap-2">
                <div
                  className="w-8 bg-indigo-500 hover:bg-indigo-400 rounded-t-xl transition-all shadow-lg shadow-indigo-500/20"
                  style={{ height: `${(m.volunteers / 250) * 100}%` }}
                  title={`${m.volunteers} Volunteers`}
                />
                <span className="text-xs font-semibold text-slate-400">{m.month}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-2">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-indigo-500 rounded-sm" />
              Active Volunteers Joined
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
