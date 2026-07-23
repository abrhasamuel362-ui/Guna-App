import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Building2,
  User as UserIcon,
  Star,
  Trash2,
  Lock,
  Search,
  Filter,
  CreditCard,
  Settings,
  Flag,
  RotateCcw,
  Sliders,
  Check,
  RefreshCw,
  Users,
  Receipt,
  ToggleLeft,
  ToggleRight,
  Sparkles,
} from 'lucide-react';
import { User as UserType, Task, PaymentOrder, SystemConfig } from '../types';

interface AdminPanelProps {
  currentUser: UserType | null;
  users: UserType[];
  tasks: Task[];
  theme?: 'dark' | 'light';
  onVerifyUser: (userId: string) => void;
  onToggleFeatureTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onSelectDemoUser: (userId: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  users,
  tasks,
  theme = 'dark',
  onVerifyUser,
  onToggleFeatureTask,
  onDeleteTask,
  onSelectDemoUser,
}) => {
  const isDark = theme === 'dark';
  const isAdmin = currentUser?.role === 'Admin';

  const [activeTab, setActiveTab] = useState<'users' | 'orders' | 'moderation' | 'config'>('users');
  
  // User Search & Filter State
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Orders State
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);

  // System Configuration State
  const [config, setConfig] = useState<SystemConfig>({
    stripeMode: 'test',
    stripePublishableKey: 'pk_test_51GUNA_MockStripeKey9928374',
    platformFeePercent: 2.5,
    maintenanceMode: false,
    enableAiAutoMatch: true,
    sendEmailNotifications: true,
    supportEmail: 'support@guna.studio',
  });
  const [isConfigSaving, setIsConfigSaving] = useState(false);
  const [configSavedToast, setConfigSavedToast] = useState(false);

  // Moderation Reason Modal
  const [flaggingTaskId, setFlaggingTaskId] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState('Violates NGO community guidelines or suspicious activity.');

  useEffect(() => {
    if (isAdmin) {
      fetchOrders();
      fetchConfig();
    }
  }, [isAdmin]);

  const fetchOrders = async () => {
    setIsOrdersLoading(true);
    try {
      const res = await fetch('/api/payments/orders');
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/admin/config');
      const data = await res.json();
      if (data.config) {
        setConfig(data.config);
      }
    } catch (err) {
      console.error('Error fetching admin config:', err);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsConfigSaving(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (data.success) {
        setConfigSavedToast(true);
        setTimeout(() => setConfigSavedToast(false), 3000);
      }
    } catch (err) {
      console.error('Failed to save config:', err);
    } finally {
      setIsConfigSaving(false);
    }
  };

  const handleModerateTask = async (taskId: string, action: 'flag' | 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/admin/tasks/${taskId}/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reason: flagReason }),
      });
      const data = await res.json();
      if (data.success) {
        setFlaggingTaskId(null);
        // Trigger deletion if rejected
        if (action === 'reject') {
          onDeleteTask(taskId);
        }
      }
    } catch (err) {
      console.error('Moderation error:', err);
    }
  };

  const handleRefundOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to refund this transaction?')) return;
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/refund`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        fetchOrders();
      }
    } catch (err) {
      console.error('Refund error:', err);
    }
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    return o.id.toLowerCase().includes(orderSearch.toLowerCase()) || o.userEmail.toLowerCase().includes(orderSearch.toLowerCase()) || o.planName.toLowerCase().includes(orderSearch.toLowerCase());
  });

  // Calculate Total Revenue
  const totalRevenue = orders.reduce((sum, o) => (o.status === 'succeeded' ? sum + o.amount : sum), 0);

  // RBAC Access Guard Screen
  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto shadow-2xl">
          <Lock className="w-10 h-10" />
        </div>
        <div>
          <span className="text-rose-400 text-xs font-black uppercase tracking-widest bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
            Role-Based Access Control (RBAC)
          </span>
          <h2 className="text-3xl font-black text-white mt-3">Admin Panel Access Restricted</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-md mx-auto leading-relaxed">
            Your current account <span className="font-bold text-white">({currentUser ? `${currentUser.name} - ${currentUser.role}` : 'Guest'})</span> does not possess Administrator privileges.
          </p>
        </div>

        <div className="bg-slate-900/80 p-6 rounded-3xl border border-white/10 space-y-3 max-w-md mx-auto text-left">
          <div className="text-xs font-bold text-indigo-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            1-Click Admin Elevation for Testing
          </div>
          <p className="text-slate-400 text-xs">
            Switch your active persona to <span className="font-bold text-purple-300">Alex Rivera (System Administrator)</span> to explore moderation, system config, user management, and payment logs.
          </p>
          <button
            onClick={() => onSelectDemoUser('u_alex')}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-3 rounded-2xl shadow-lg shadow-purple-600/30 border border-purple-400/30 transition cursor-pointer"
          >
            Switch to Admin Persona (Alex Rivera)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 px-4 sm:px-6 lg:px-8">
      {/* Admin Header Banner */}
      <div className={`backdrop-blur-2xl rounded-3xl p-6 sm:p-8 border shadow-2xl relative overflow-hidden ${
        isDark ? 'bg-slate-900/90 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-6 h-6 text-purple-400" />
              <span className="text-purple-400 text-xs font-bold uppercase tracking-wider">
                GUNA Control Studio & RBAC Suite
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-tight">System Admin Dashboard</h1>
            <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Manage registered accounts, monitor Stripe revenues, moderate flagged tasks, and edit core platform settings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl border text-right ${
              isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Total Platform Revenue</div>
              <div className="text-xl font-black text-emerald-400">${totalRevenue.toLocaleString()} USD</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 rounded-2xl font-bold text-xs transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'users'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : isDark
              ? 'bg-white/5 hover:bg-white/10 text-slate-300'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          User Management ({users.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 rounded-2xl font-bold text-xs transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : isDark
              ? 'bg-white/5 hover:bg-white/10 text-slate-300'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Order Tracking & Revenue ({orders.length})
        </button>

        <button
          onClick={() => setActiveTab('moderation')}
          className={`px-4 py-2.5 rounded-2xl font-bold text-xs transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'moderation'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : isDark
              ? 'bg-white/5 hover:bg-white/10 text-slate-300'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Flag className="w-4 h-4 text-amber-400" />
          Content Moderation ({tasks.length})
        </button>

        <button
          onClick={() => setActiveTab('config')}
          className={`px-4 py-2.5 rounded-2xl font-bold text-xs transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'config'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : isDark
              ? 'bg-white/5 hover:bg-white/10 text-slate-300'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Settings className="w-4 h-4" />
          System Configuration
        </button>
      </div>

      {/* TAB 1: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className={`rounded-3xl border p-6 shadow-xl space-y-4 ${
          isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white border-slate-200'
        }`}>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-400" />
              <span>User & Organization Directory</span>
            </h3>

            {/* Search & Role Filter */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <input
                  type="text"
                  placeholder="Search user name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs border ${
                    isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className={`py-2 px-3 rounded-xl text-xs font-bold border ${
                  isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="all">All Roles</option>
                <option value="Volunteer">Volunteer</option>
                <option value="Organizer">Organizer</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={`uppercase text-[10px] font-bold border-b ${
                isDark ? 'bg-slate-950/80 text-slate-400 border-white/10' : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}>
                <tr>
                  <th className="py-3 px-4">User / Organization</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Verification Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className={isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                    <td className="py-3.5 px-4 font-bold flex items-center gap-2.5">
                      <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-white/20" />
                      <div>
                        <div className="font-bold">{u.name}</div>
                        <div className="text-[10px] opacity-60 font-mono">{u.email}</div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === 'Admin' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                        u.role === 'Organizer' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                        'bg-slate-500/20 text-slate-300'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 opacity-70">{u.location || 'Global'}</td>
                    <td className="py-3.5 px-4">
                      {u.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30 text-[10px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          Verified
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium text-[10px]">Unverified</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      {!u.isVerified && u.role === 'Organizer' && (
                        <button
                          onClick={() => onVerifyUser(u.id)}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-xl border border-indigo-400/30 transition cursor-pointer text-[11px]"
                        >
                          Verify NGO
                        </button>
                      )}
                      <button
                        onClick={() => alert(`Suspended user ${u.name}`)}
                        className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition"
                      >
                        Suspend
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDER TRACKING & REVENUE */}
      {activeTab === 'orders' && (
        <div className={`rounded-3xl border p-6 shadow-xl space-y-4 ${
          isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white border-slate-200'
        }`}>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              <span>Stripe Transactions & Order Tracking</span>
            </h3>

            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Search order ID or email..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs border ${
                  isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={`uppercase text-[10px] font-bold border-b ${
                isDark ? 'bg-slate-950/80 text-slate-400 border-white/10' : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}>
                <tr>
                  <th className="py-3 px-4">Order Reference</th>
                  <th className="py-3 px-4">Customer Email</th>
                  <th className="py-3 px-4">Service Plan</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className={isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-400">{ord.id}</td>
                    <td className="py-3.5 px-4 font-medium">{ord.userEmail}</td>
                    <td className="py-3.5 px-4 font-semibold">{ord.planName}</td>
                    <td className="py-3.5 px-4 font-black text-emerald-400">${ord.amount} {ord.currency}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${
                        ord.status === 'succeeded'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {ord.status === 'succeeded' && (
                        <button
                          onClick={() => handleRefundOrder(ord.id)}
                          className="bg-white/10 hover:bg-white/20 text-slate-200 font-bold px-3 py-1.5 rounded-xl border border-white/10 transition cursor-pointer text-[11px] flex items-center gap-1.5 ml-auto"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CONTENT MODERATION */}
      {activeTab === 'moderation' && (
        <div className={`rounded-3xl border p-6 shadow-xl space-y-4 ${
          isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white border-slate-200'
        }`}>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400/20" />
            <span>Task Listings Moderation & Featured Management</span>
          </h3>

          <div className="space-y-3">
            {tasks.map((t) => (
              <div
                key={t.id}
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${
                  isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <div className="font-bold text-sm flex items-center gap-2">
                    <span>{t.title}</span>
                    {t.isFeatured && (
                      <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="text-slate-400 mt-1">
                    Category: {t.category} • Posted by {t.posterName} ({t.posterOrg || 'Individual'})
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onToggleFeatureTask(t.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer border text-xs ${
                      t.isFeatured
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                        : 'bg-white/10 text-slate-300 border-white/10 hover:bg-white/20'
                    }`}
                  >
                    {t.isFeatured ? 'Unfeature' : 'Feature Task'}
                  </button>

                  <button
                    onClick={() => handleModerateTask(t.id, 'reject')}
                    className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 p-2 rounded-xl transition cursor-pointer"
                    title="Reject / Delete Post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM CONFIGURATION */}
      {activeTab === 'config' && (
        <div className={`rounded-3xl border p-6 sm:p-8 shadow-xl space-y-6 ${
          isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <h3 className="text-xl font-black flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-400" />
                <span>Global System Configuration</span>
              </h3>
              <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Configure environment variables, Stripe payment parameters, and AI engine toggles.
              </p>
            </div>

            {configSavedToast && (
              <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" /> Configuration Saved!
              </div>
            )}
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-6 max-w-3xl">
            {/* Stripe Gateway Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                  Stripe Gateway Environment
                </label>
                <select
                  value={config.stripeMode}
                  onChange={(e) => setConfig({ ...config, stripeMode: e.target.value as any })}
                  className={`w-full px-4 py-3 rounded-2xl text-xs font-bold border ${
                    isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <option value="test">Sandbox / Test Mode</option>
                  <option value="live">Live Production Gateway</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                  Platform Fee (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={config.platformFeePercent}
                  onChange={(e) => setConfig({ ...config, platformFeePercent: Number(e.target.value) })}
                  className={`w-full px-4 py-3 rounded-2xl text-xs font-bold border ${
                    isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>
            </div>

            {/* Stripe Key */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2">
                Stripe Publishable Key
              </label>
              <input
                type="text"
                value={config.stripePublishableKey}
                onChange={(e) => setConfig({ ...config, stripePublishableKey: e.target.value })}
                className={`w-full px-4 py-3 rounded-2xl text-xs font-mono border ${
                  isDark ? 'bg-slate-950 border-white/10 text-indigo-400' : 'bg-slate-50 border-slate-300 text-indigo-700'
                }`}
              />
            </div>

            {/* Feature Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div>
                  <div className="text-xs font-bold">AI Auto-Match Engine</div>
                  <div className="text-[10px] opacity-60">Auto match volunteer skills with Gemini</div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, enableAiAutoMatch: !config.enableAiAutoMatch })}
                  className="cursor-pointer"
                >
                  {config.enableAiAutoMatch ? (
                    <ToggleRight className="w-8 h-8 text-emerald-400" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-slate-600" />
                  )}
                </button>
              </div>

              <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div>
                  <div className="text-xs font-bold">System Maintenance Mode</div>
                  <div className="text-[10px] opacity-60">Restrict public access for updates</div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, maintenanceMode: !config.maintenanceMode })}
                  className="cursor-pointer"
                >
                  {config.maintenanceMode ? (
                    <ToggleRight className="w-8 h-8 text-rose-500" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-slate-600" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isConfigSaving}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3.5 px-8 rounded-2xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer flex items-center gap-2"
            >
              {isConfigSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>Save System Settings</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

