import React, { useState } from 'react';
import { User as UserIcon, Award, Clock, MapPin, Globe, ShieldCheck, Plus, CheckCircle2, Edit2, Save } from 'lucide-react';
import { User } from '../types';
import { Language, translations } from '../lib/i18n';

interface ProfileViewProps {
  currentUser: User | null;
  currentLang: Language;
  onUpdateUser: (updated: Partial<User>) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  currentLang,
  onUpdateUser,
}) => {
  const t = translations[currentLang];

  if (!currentUser) {
    return (
      <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-12 text-center text-slate-400">
        Please sign in to view your profile.
      </div>
    );
  }

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser.name);
  const [location, setLocation] = useState(currentUser.location || 'Toronto, Canada');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [skillsStr, setSkillsStr] = useState((currentUser.skills || []).join(', '));
  const [languagesStr, setLanguagesStr] = useState((currentUser.languages || ['English']).join(', '));

  const handleSave = () => {
    onUpdateUser({
      name,
      location,
      bio,
      skills: skillsStr.split(',').map((s) => s.trim()).filter(Boolean),
      languages: languagesStr.split(',').map((l) => l.trim()).filter(Boolean),
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Profile Header Card */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-400 shadow-xl"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-white">{currentUser.name}</h1>
                {currentUser.isVerified && (
                  <ShieldCheck className="w-5 h-5 text-emerald-400 fill-emerald-400/20" />
                )}
              </div>
              <div className="text-xs text-indigo-300 font-semibold mt-0.5">
                {currentUser.role} • {currentUser.organizationName || 'Global Community Member'}
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-300 mt-2.5">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  {currentUser.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  {(currentUser.languages || ['English']).join(', ')}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (isEditing) handleSave();
              else setIsEditing(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-3 rounded-2xl border border-indigo-400/30 shadow-lg shadow-indigo-600/30 transition cursor-pointer flex items-center gap-2 shrink-0"
          >
            {isEditing ? (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            ) : (
              <>
                <Edit2 className="w-4 h-4" />
                <span>Edit Profile</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Impact Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl text-center space-y-1">
          <Clock className="w-6 h-6 text-indigo-400 mx-auto" />
          <div className="text-2xl font-black text-white">{currentUser.totalHours || 28} hrs</div>
          <div className="text-xs text-slate-400 font-medium">Total Volunteering Time</div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl text-center space-y-1">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
          <div className="text-2xl font-black text-white">{currentUser.completedTasksCount || 6}</div>
          <div className="text-xs text-slate-400 font-medium">Tasks Completed</div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl text-center space-y-1 col-span-2 sm:col-span-1">
          <Award className="w-6 h-6 text-amber-400 mx-auto" />
          <div className="text-2xl font-black text-white">{(currentUser.badges || []).length}</div>
          <div className="text-xs text-slate-400 font-medium">Impact Badges Earned</div>
        </div>
      </div>

      {/* Edit Form or Bio & Skills */}
      <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-6 sm:p-8 shadow-xl space-y-6">
        {isEditing ? (
          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 uppercase mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase mb-1.5">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase mb-1.5">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase mb-1.5">Skills (comma separated)</label>
              <input
                type="text"
                value={skillsStr}
                onChange={(e) => setSkillsStr(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase mb-1.5">Languages (comma separated)</label>
              <input
                type="text"
                value={languagesStr}
                onChange={(e) => setLanguagesStr(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white"
              />
            </div>
          </div>
        ) : (
          <>
            {/* Bio */}
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">About Me</h3>
              <p className="text-slate-200 text-sm leading-relaxed">
                {currentUser.bio || 'Passionate volunteer dedicated to supporting global social causes.'}
              </p>
            </div>

            {/* Skills */}
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">My Skills & Expertise</h3>
              <div className="flex flex-wrap gap-2">
                {(currentUser.skills || []).map((sk, idx) => (
                  <span key={idx} className="bg-indigo-500/20 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-xl border border-indigo-500/30">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {/* Badges */}
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Impact Badges</h3>
              <div className="flex flex-wrap gap-3">
                {(currentUser.badges || ['Top Contributor', 'Polyglot Helper', 'Early Adopter']).map((badge, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-amber-500/20 border border-amber-500/30 text-amber-300 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
