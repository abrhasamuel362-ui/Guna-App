import React from 'react';
import { Clock, MapPin, Sparkles, Users, Globe, ArrowRight, ShieldCheck } from 'lucide-react';
import { Task } from '../types';
import { Language, translations } from '../lib/i18n';

interface TaskCardProps {
  task: Task;
  currentLang: Language;
  onSelectTask: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, currentLang, onSelectTask }) => {
  const t = translations[currentLang];

  return (
    <div
      onClick={() => onSelectTask(task)}
      className={`group relative bg-white/5 backdrop-blur-xl rounded-3xl border transition-all duration-300 hover:bg-white/10 hover:-translate-y-1 cursor-pointer flex flex-col justify-between overflow-hidden shadow-xl shadow-slate-950/30 ${
        task.isFeatured
          ? 'border-amber-500/40 ring-1 ring-amber-500/20 bg-amber-500/5'
          : 'border-white/10 hover:border-indigo-500/50'
      }`}
    >
      {/* Top Header Row */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-500/30">
            {task.category}
          </span>
          {task.isFeatured && (
            <span className="inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 text-[11px] font-bold px-2.5 py-0.5 rounded-lg border border-amber-500/40 uppercase tracking-wider">
              <Sparkles className="w-3 h-3 fill-amber-300" />
              {t.featured}
            </span>
          )}
        </div>

        {/* Task Title */}
        <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-2 leading-snug mb-2">
          {task.title}
        </h3>

        {/* Description Snippet */}
        <p className="text-slate-300 text-sm line-clamp-2 mb-4 leading-relaxed font-normal">
          {task.description}
        </p>

        {/* Skills Tags */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {task.requiredSkills.slice(0, 3).map((skill, idx) => (
            <span
              key={idx}
              className="bg-white/5 text-slate-300 text-xs px-2.5 py-1 rounded-lg font-medium border border-white/10"
            >
              {skill}
            </span>
          ))}
          {task.requiredSkills.length > 3 && (
            <span className="bg-white/5 text-slate-400 text-xs px-2 py-1 rounded-lg font-medium border border-white/10">
              +{task.requiredSkills.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Card Footer Meta Info */}
      <div className="px-6 py-4 bg-slate-950/40 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-medium text-slate-300">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>{task.estimatedHours}h</span>
          </div>

          <div className="flex items-center gap-1.5">
            {task.isRemote ? (
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>Remote</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span className="truncate max-w-[100px]">{task.location}</span>
              </span>
            )}
          </div>
        </div>

        {/* Apply Link */}
        <div className="flex items-center gap-1.5 font-semibold text-indigo-400 group-hover:text-indigo-300 group-hover:translate-x-1 transition-all">
          <span>{t.applyNow}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
};
