import React, { useState } from 'react';
import {
  Search,
  Filter,
  Sparkles,
  Globe,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
  RefreshCw,
  Zap,
  HeartHandshake,
  BookOpen,
} from 'lucide-react';
import { Task, TaskCategory } from '../types';
import { Language, translations } from '../lib/i18n';
import { TaskCard } from './TaskCard';

interface TaskFeedProps {
  tasks: Task[];
  currentLang: Language;
  onSelectTask: (task: Task) => void;
  onOpenCreateTask: () => void;
  isOffline?: boolean;
}

const CATEGORIES: (TaskCategory | 'All')[] = [
  'All',
  'Tutoring & Education',
  'Translation & Languages',
  'Data Entry & Admin',
  'Tech & Web Dev',
  'Graphic Design & Media',
  'Environment & Sustainability',
  'Healthcare & Relief',
  'Community Outreach',
];

export const TaskFeed: React.FC<TaskFeedProps> = ({
  tasks,
  currentLang,
  onSelectTask,
  onOpenCreateTask,
  isOffline,
}) => {
  const t = translations[currentLang];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | 'All'>('All');
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'hours'>('featured');

  // All available unique skills from tasks
  const allSkills = Array.from(
    new Set(tasks.flatMap((t) => t.requiredSkills))
  ).sort();

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    // Search query match
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = task.description.toLowerCase().includes(q);
      const matchSkill = task.requiredSkills.some((s) => s.toLowerCase().includes(q));
      const matchOrg = (task.posterOrg || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchSkill && !matchOrg) return false;
    }

    // Category match
    if (selectedCategory !== 'All' && task.category !== selectedCategory) {
      return false;
    }

    // Remote match
    if (isRemoteOnly && !task.isRemote) {
      return false;
    }

    // Skill match
    if (selectedSkill && !task.requiredSkills.includes(selectedSkill)) {
      return false;
    }

    return true;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'featured') {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === 'newest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === 'hours') {
      return a.estimatedHours - b.estimatedHours;
    }
    return 0;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Header Section - Frosted Glass Glassmorphism */}
      <div className="relative overflow-hidden rounded-3xl bg-white/5 backdrop-blur-2xl text-white p-6 sm:p-10 shadow-2xl border border-white/10">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-500/30">
            <Zap className="w-3.5 h-3.5 fill-indigo-300" />
            <span>MERN Micro-Volunteering Network</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
            Matching Global Volunteers with <span className="text-indigo-400">Micro-Tasks</span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
            Give back 1 to 5 hours of your skills — tutoring, translation, data formatting, tech or design — supporting verified NGOs and causes worldwide.
          </p>

          {/* Impact Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl">
              <div className="text-xl font-extrabold text-emerald-400">862 Million</div>
              <div className="text-xs text-slate-400">Global Volunteers Monthly</div>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl">
              <div className="text-xl font-extrabold text-indigo-400">100% Free</div>
              <div className="text-xs text-slate-400">MERN Stack Architecture</div>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl col-span-2 sm:col-span-1">
              <div className="text-xl font-extrabold text-amber-400">PWA Offline</div>
              <div className="text-xs text-slate-400">Low Bandwidth Accessible</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Search & Category Navigation */}
      <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-white/10 shadow-2xl space-y-4">
        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-12 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
            />
          </div>

          <button
            onClick={onOpenCreateTask}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-6 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4 fill-white" />
            <span>{t.postTask}</span>
          </button>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer border ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
              }`}
            >
              {cat === 'All' ? t.allCategories : cat}
            </button>
          ))}
        </div>

        {/* Advanced Filters Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            {/* Remote Only Toggle */}
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-300 select-none">
              <input
                type="checkbox"
                checked={isRemoteOnly}
                onChange={(e) => setIsRemoteOnly(e.target.checked)}
                className="w-4 h-4 accent-indigo-500 rounded border-white/20 cursor-pointer"
              />
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                {t.remoteOnly}
              </span>
            </label>

            {/* Skill Selector */}
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="bg-slate-900/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">{t.filterBySkill}: All</option>
                {allSkills.map((sk) => (
                  <option key={sk} value={sk} className="bg-slate-900 text-slate-200">
                    {sk}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-900/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="featured" className="bg-slate-900 text-slate-200">Featured First</option>
              <option value="newest" className="bg-slate-900 text-slate-200">Newest First</option>
              <option value="hours" className="bg-slate-900 text-slate-200">Hours (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count Header */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-2">
        <div>
          Showing <span className="font-bold text-white">{sortedTasks.length}</span> micro-tasks
          {selectedCategory !== 'All' && <span> in "{selectedCategory}"</span>}
        </div>
        {(searchQuery || selectedCategory !== 'All' || isRemoteOnly || selectedSkill) && (
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setIsRemoteOnly(false);
              setSelectedSkill('');
            }}
            className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Task Cards Grid */}
      {sortedTasks.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-12 text-center space-y-3">
          <div className="w-12 h-12 bg-white/10 text-slate-400 rounded-2xl flex items-center justify-center mx-auto border border-white/10">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">No matching tasks found</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Try adjusting your search keywords, clearing category filters, or posting a new volunteer opportunity.
          </p>
          <button
            onClick={onOpenCreateTask}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold text-xs px-5 py-2.5 rounded-xl hover:bg-indigo-500 transition cursor-pointer shadow-lg shadow-indigo-600/30"
          >
            <Sparkles className="w-3.5 h-3.5 fill-white" />
            <span>Post a New Task</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              currentLang={currentLang}
              onSelectTask={onSelectTask}
            />
          ))}
        </div>
      )}
    </div>
  );
};
