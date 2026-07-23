import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  Briefcase,
  UserCheck,
  ChevronRight,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { Application, User, Task } from '../types';
import { Language, translations } from '../lib/i18n';

interface MyApplicationsViewProps {
  currentUser: User | null;
  currentLang: Language;
  applications: Application[];
  tasks: Task[];
  onUpdateAppStatus: (appId: string, status: 'accepted' | 'declined') => void;
  onSelectTask: (task: Task) => void;
}

export const MyApplicationsView: React.FC<MyApplicationsViewProps> = ({
  currentUser,
  currentLang,
  applications,
  tasks,
  onUpdateAppStatus,
  onSelectTask,
}) => {
  const t = translations[currentLang];

  const isOrganizer = currentUser?.role === 'Organizer';

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header Container */}
      <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/30 mb-2">
            <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
            <span>{isOrganizer ? 'Organizer Dashboard' : 'Volunteer Applications'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {isOrganizer ? 'Volunteer Applicants Received' : 'My Applied Micro-Tasks'}
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            {isOrganizer
              ? 'Review and accept skilled global volunteers who applied for your tasks.'
              : 'Track status and coordinate with organizers for tasks you joined.'}
          </p>
        </div>

        <div className="bg-slate-900/60 px-5 py-3 rounded-2xl border border-white/10 text-right shrink-0">
          <div className="text-xs text-slate-400 font-medium">Total Applications</div>
          <div className="text-2xl font-black text-indigo-400">{applications.length}</div>
        </div>
      </div>

      {/* Applications List */}
      {applications.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-12 text-center space-y-3">
          <Briefcase className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No applications found</h3>
          <p className="text-slate-400 text-xs max-w-md mx-auto">
            {isOrganizer
              ? 'No volunteers have applied to your tasks yet. Try making your task descriptions clearer or featuring them.'
              : 'You have not applied to any micro-tasks yet. Explore the task feed to start giving back!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const task = tasks.find((t) => t.id === app.taskId);

            return (
              <div
                key={app.id}
                className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6 shadow-xl hover:bg-white/10 hover:border-indigo-500/40 transition-all flex flex-col md:flex-row justify-between gap-5"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-indigo-300 bg-indigo-500/20 border border-indigo-500/30 px-3 py-1 rounded-xl">
                      {app.taskTitle}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full uppercase ${
                        app.status === 'accepted'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : app.status === 'declined'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {app.status === 'accepted' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      {app.status === 'declined' && <XCircle className="w-3.5 h-3.5 text-rose-400" />}
                      {app.status === 'pending' && <Clock className="w-3.5 h-3.5 text-amber-400" />}
                      <span>{app.status}</span>
                    </span>
                  </div>

                  {/* Applicant Details */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="font-bold text-white text-base">{app.applicantName}</span>
                    <span className="text-xs text-slate-400">• {app.applicantEmail}</span>
                  </div>

                  {/* Cover Note */}
                  <p className="text-slate-300 text-xs bg-slate-900/60 p-3.5 rounded-2xl border border-white/10 italic leading-relaxed">
                    "{app.coverNote}"
                  </p>

                  {/* Skills tags */}
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="text-slate-400 font-medium">Skills:</span>
                    {app.applicantSkills.map((sk, i) => (
                      <span key={i} className="bg-white/5 text-slate-300 px-2.5 py-0.5 rounded-lg border border-white/10">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions Bar */}
                <div className="flex md:flex-col items-end justify-between md:justify-center gap-3 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 shrink-0">
                  {task && (
                    <button
                      onClick={() => onSelectTask(task)}
                      className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-white/10 transition cursor-pointer flex items-center gap-1.5"
                    >
                      <span>Task Details & Chat</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Organizer Accept / Decline buttons */}
                  {isOrganizer && app.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateAppStatus(app.id, 'accepted')}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => onUpdateAppStatus(app.id, 'declined')}
                        className="bg-white/10 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 text-slate-300 text-xs font-bold px-4 py-2.5 rounded-xl border border-white/10 transition cursor-pointer flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
