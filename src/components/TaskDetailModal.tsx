import React, { useState } from 'react';
import {
  X,
  Clock,
  MapPin,
  Globe,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  MessageSquare,
  Share2,
  Heart,
  Send,
  Building2,
  AlertCircle,
} from 'lucide-react';
import { Task, User, Application, Message } from '../types';
import { Language, translations } from '../lib/i18n';
import { ChatWindow } from './ChatWindow';

interface TaskDetailModalProps {
  task: Task | null;
  currentUser: User | null;
  currentLang: Language;
  applications: Application[];
  messages: Message[];
  onClose: () => void;
  onApply: (taskId: string, coverNote: string) => void;
  onSendMessage: (taskId: string, text: string) => void;
  onOpenDonate: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  currentUser,
  currentLang,
  applications,
  messages,
  onClose,
  onApply,
  onSendMessage,
  onOpenDonate,
}) => {
  if (!task) return null;

  const t = translations[currentLang];
  const [coverNote, setCoverNote] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'chat'>('details');

  // Check if current user has already applied
  const existingApp = applications.find(
    (a) => a.taskId === task.id && a.userId === currentUser?.id
  );

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    onApply(task.id, coverNote);
    setCoverNote('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900/90 backdrop-blur-2xl rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-white/10 animate-in fade-in zoom-in duration-200 my-8">
        {/* Modal Top Bar */}
        <div className="bg-white/5 p-6 relative border-b border-white/10">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-2xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-3">
            <span className="bg-indigo-500/20 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-500/30">
              {task.category}
            </span>
            {task.isFeatured && (
              <span className="bg-amber-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md uppercase">
                Featured
              </span>
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-2">
            {task.title}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
            <div className="flex items-center gap-1.5 font-medium text-emerald-400">
              <Clock className="w-4 h-4" />
              <span>{task.estimatedHours} Hours Estimated</span>
            </div>
            <div className="flex items-center gap-1.5">
              {task.isRemote ? (
                <>
                  <Globe className="w-4 h-4 text-indigo-400" />
                  <span>Remote / Worldwide</span>
                </>
              ) : (
                <>
                  <MapPin className="w-4 h-4 text-rose-400" />
                  <span>{task.location}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Tab Switcher: Details vs Coordination Chat */}
        <div className="border-b border-white/10 px-6 bg-white/5 flex gap-4">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-3 text-xs sm:text-sm font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'details'
                ? 'border-indigo-400 text-white'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {t.taskDetails}
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`py-3 text-xs sm:text-sm font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'chat'
                ? 'border-indigo-400 text-white'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Task Chat ({messages.filter((m) => m.taskId === task.id).length})</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
          {activeTab === 'details' ? (
            <>
              {/* Organizer Profile Card */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={task.posterAvatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
                    alt={task.posterName}
                    className="w-11 h-11 rounded-full object-cover border border-indigo-400"
                  />
                  <div>
                    <div className="font-bold text-white text-sm flex items-center gap-1.5">
                      <span>{task.posterName}</span>
                      <ShieldCheck className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      {task.posterOrg || 'Verified Nonprofit Organizer'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={onOpenDonate}
                  className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Support NGO
                </button>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">
                  Task Overview
                </h4>
                <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-line bg-transparent">
                  {task.description}
                </p>
              </div>

              {/* Required Skills */}
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">
                  {t.requiredSkills}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {task.requiredSkills.map((sk, idx) => (
                    <span
                      key={idx}
                      className="bg-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-xl font-semibold border border-indigo-500/30"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Join Task / Application Section */}
              <div className="border-t border-white/10 pt-6">
                {existingApp ? (
                  <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3 text-emerald-300 text-xs sm:text-sm font-semibold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <div className="font-bold">You have applied to this task!</div>
                      <div className="text-xs font-normal text-slate-300">
                        Status: <span className="uppercase font-bold text-emerald-400">{existingApp.status}</span>. Use the Task Chat tab to message the organizer.
                      </div>
                    </div>
                  </div>
                ) : currentUser?.role === 'Organizer' ? (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-slate-400 text-xs text-center">
                    You are logged in as an Organizer. Switch to a Volunteer persona to submit applications.
                  </div>
                ) : (
                  <form onSubmit={handleApplySubmit} className="space-y-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-indigo-400 fill-indigo-400/20" />
                      Apply to Join this Task
                    </h4>
                    <textarea
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Briefly introduce yourself and how your skills can assist with this task..."
                      rows={3}
                      className="w-full p-3.5 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                    <button
                      type="submit"
                      disabled={!currentUser}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm py-3.5 rounded-2xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>{t.applyNow}</span>
                    </button>
                  </form>
                )}
              </div>
            </>
          ) : (
            <ChatWindow
              taskId={task.id}
              taskTitle={task.title}
              currentUser={currentUser}
              messages={messages.filter((m) => m.taskId === task.id)}
              onSendMessage={onSendMessage}
            />
          )}
        </div>
      </div>
    </div>
  );
};
