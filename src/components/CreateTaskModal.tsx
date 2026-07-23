import React, { useState } from 'react';
import { X, Sparkles, Wand2, Clock, MapPin, Globe, CheckCircle2, ShieldAlert } from 'lucide-react';
import { User, TaskCategory } from '../types';
import { Language, translations } from '../lib/i18n';

interface CreateTaskModalProps {
  currentUser: User | null;
  currentLang: Language;
  onClose: () => void;
  onCreateTask: (taskData: any) => void;
}

const CATEGORIES: TaskCategory[] = [
  'Tutoring & Education',
  'Translation & Languages',
  'Data Entry & Admin',
  'Tech & Web Dev',
  'Graphic Design & Media',
  'Environment & Sustainability',
  'Healthcare & Relief',
  'Community Outreach',
];

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  currentUser,
  currentLang,
  onClose,
  onCreateTask,
}) => {
  const t = translations[currentLang];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Tutoring & Education');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Remote');
  const [isRemote, setIsRemote] = useState(true);
  const [estimatedHours, setEstimatedHours] = useState(3);
  const [skillsInput, setSkillsInput] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Call server Gemini API route to auto-generate description & skills!
  const handleAIAssist = async () => {
    if (!title.trim()) {
      alert('Please enter a task title first so Gemini AI can generate relevant content.');
      return;
    }

    setIsGeneratingAI(true);
    try {
      const res = await fetch('/api/ai/enhance-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category }),
      });
      const data = await res.json();
      if (data.enhancedDescription) {
        setDescription(data.enhancedDescription);
      }
      if (data.suggestedSkills && Array.isArray(data.suggestedSkills)) {
        setSkillsInput(data.suggestedSkills.join(', '));
      }
    } catch (err) {
      console.error('Failed to generate with AI:', err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    onCreateTask({
      title: title.trim(),
      category,
      description: description.trim(),
      location: isRemote ? 'Remote' : location,
      isRemote,
      estimatedHours: Number(estimatedHours) || 3,
      requiredSkills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
      posterId: currentUser?.id || 'u_globalcare',
      posterName: currentUser?.name || 'Elena Rostova',
      posterOrg: currentUser?.organizationName || 'GlobalCare NGO',
      isFeatured,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900/90 backdrop-blur-2xl rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-white/10 animate-in fade-in zoom-in duration-200 my-8">
        {/* Modal Header */}
        <div className="bg-white/5 p-6 relative flex items-center justify-between border-b border-white/10">
          <div>
            <span className="text-indigo-400 text-xs font-bold uppercase tracking-wider">
              Task Organizer Studio
            </span>
            <h2 className="text-2xl font-extrabold text-white mt-0.5">
              Post a Micro-Task
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-2xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Translate Health Guidelines (English to Spanish)"
              className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Category & Estimated Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900 text-white">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Est. Hours *
              </label>
              <input
                type="number"
                min={1}
                max={40}
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Remote Checkbox & Location */}
          <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl space-y-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-200 select-none">
              <input
                type="checkbox"
                checked={isRemote}
                onChange={(e) => setIsRemote(e.target.checked)}
                className="w-4 h-4 text-indigo-500 rounded border-white/20 focus:ring-indigo-500"
              />
              <span>This task can be completed remotely</span>
            </label>

            {!isRemote && (
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                  Location / City *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Nairobi, Kenya or Toronto, Canada"
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
                />
              </div>
            )}
          </div>

          {/* Description with Gemini AI Generator Button */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Task Description *
              </label>
              <button
                type="button"
                onClick={handleAIAssist}
                disabled={isGeneratingAI}
                className="text-xs text-indigo-300 hover:text-white font-bold flex items-center gap-1.5 cursor-pointer bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 px-3 py-1 rounded-xl transition"
              >
                <Wand2 className={`w-3.5 h-3.5 text-indigo-300 ${isGeneratingAI ? 'animate-spin' : ''}`} />
                <span>{isGeneratingAI ? 'Gemini AI Writing...' : 'AI Auto-Generate'}</span>
              </button>
            </div>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail the deliverable, background, and instructions for volunteers..."
              className="w-full p-4 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Skills Input */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Required Skills (comma separated)
            </label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="e.g., Spanish, Translation, Medical"
              className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Featured Task Checkbox */}
          <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs select-none">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded border-amber-400/30 focus:ring-amber-500 mt-0.5"
              />
              <div>
                <span className="font-bold text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  Upgrade to Featured Task Listing ($15)
                </span>
                <p className="text-[11px] text-slate-300 font-medium mt-0.5">
                  Pin task to top of feed for 3x volunteer applications.
                </p>
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm py-3.5 rounded-2xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 fill-white" />
            <span>Publish Task to Feed</span>
          </button>
        </form>
      </div>
    </div>
  );
};
