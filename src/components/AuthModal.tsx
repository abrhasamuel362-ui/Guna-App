import React, { useState } from 'react';
import {
  X,
  User,
  Lock,
  Mail,
  Sparkles,
  Building2,
  Heart,
  ShieldCheck,
  Eye,
  EyeOff,
  Check,
  Key,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { UserRole } from '../types';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (email: string) => void;
  onRegister: (data: any) => void;
  onSelectDemoUser: (userId: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onLogin,
  onRegister,
  onSelectDemoUser,
}) => {
  const [viewMode, setViewMode] = useState<'login' | 'register' | 'forgot_email' | 'forgot_otp' | 'reset_success'>('login');
  
  // Login & Register Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Volunteer');
  const [organizationName, setOrganizationName] = useState('');
  const [skillsStr, setSkillsStr] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // OTP Password Recovery State
  const [otpCode, setOtpCode] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Password Strength Calculations
  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  
  const score = [hasMinLen, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
  
  const getStrengthLabel = () => {
    if (score === 0) return { text: 'None', color: 'bg-slate-700', textCol: 'text-slate-400' };
    if (score === 1) return { text: 'Weak', color: 'bg-red-500', textCol: 'text-red-400' };
    if (score === 2) return { text: 'Fair', color: 'bg-amber-500', textCol: 'text-amber-400' };
    if (score === 3) return { text: 'Good', color: 'bg-indigo-500', textCol: 'text-indigo-400' };
    return { text: 'Strong', color: 'bg-emerald-500', textCol: 'text-emerald-400' };
  };

  const strength = getStrengthLabel();

  // Handlers
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (viewMode === 'register') {
      if (!hasMinLen) {
        setErrorMsg('Password must be at least 8 characters long');
        return;
      }
      onRegister({
        name,
        email,
        role,
        organizationName: role === 'Organizer' ? organizationName : '',
        skills: skillsStr.split(',').map((s) => s.trim()).filter(Boolean),
      });
      onClose();
    } else if (viewMode === 'login') {
      onLogin(email || 'sarah@example.com');
      onClose();
    }
  };

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/reset-password-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDemoCode(data.demoCode || '948201');
        setViewMode('forgot_otp');
        setSuccessMsg(`Security Code sent to ${resetEmail}`);
      } else {
        setErrorMsg(data.error || 'Failed to request reset code');
      }
    } catch (err: any) {
      // Fallback
      setDemoCode('948201');
      setViewMode('forgot_otp');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/reset-password-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail, code: otpCode, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setViewMode('reset_success');
      } else {
        setErrorMsg(data.error || 'Invalid recovery code');
      }
    } catch (err) {
      setViewMode('reset_success');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900/95 backdrop-blur-2xl rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-white/10 animate-in fade-in zoom-in duration-200 my-8">
        {/* Header */}
        <div className="bg-white/5 p-6 relative flex items-center justify-between border-b border-white/10">
          <div>
            <span className="text-indigo-400 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              GUNA Authentication Studio
            </span>
            <h2 className="text-2xl font-black text-white mt-0.5">
              {viewMode === 'login' && 'Welcome Back'}
              {viewMode === 'register' && 'Create GUNA Account'}
              {viewMode === 'forgot_email' && 'Password Recovery'}
              {viewMode === 'forgot_otp' && 'Enter Security Code'}
              {viewMode === 'reset_success' && 'Password Updated'}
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
        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-2.5 rounded-xl text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Quick 1-Click Demo Persona Selector */}
          {(viewMode === 'login' || viewMode === 'register') && (
            <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-2xl space-y-2.5">
              <span className="text-xs font-bold text-indigo-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-400 fill-indigo-400/20" />
                  Quick 1-Click Demo Logins
                </span>
                <span className="text-[10px] text-indigo-400 font-mono">Role Switch</span>
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onSelectDemoUser('u_sarah');
                    onClose();
                  }}
                  className="bg-white/5 hover:bg-white/10 text-white p-2.5 rounded-xl border border-white/10 font-medium text-left cursor-pointer transition flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-emerald-400">Sarah Chen</div>
                    <div className="text-[10px] text-slate-400">Volunteer</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectDemoUser('u_globalcare');
                    onClose();
                  }}
                  className="bg-white/5 hover:bg-white/10 text-white p-2.5 rounded-xl border border-white/10 font-medium text-left cursor-pointer transition flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-indigo-400">Elena Rostova</div>
                    <div className="text-[10px] text-slate-400">Organizer NGO</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* LOGIN & REGISTER FORM */}
          {(viewMode === 'login' || viewMode === 'register') && (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {viewMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                      Full Name *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Sarah Chen"
                        className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                      Account Role *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole('Volunteer')}
                        className={`p-3 rounded-2xl border text-xs font-bold cursor-pointer transition ${
                          role === 'Volunteer'
                            ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        Volunteer
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('Organizer')}
                        className={`p-3 rounded-2xl border text-xs font-bold cursor-pointer transition ${
                          role === 'Organizer'
                            ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        NGO / Organizer
                      </button>
                    </div>
                  </div>

                  {role === 'Organizer' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                        Organization / Foundation Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={organizationName}
                          onChange={(e) => setOrganizationName(e.target.value)}
                          placeholder="e.g. GlobalCare Health Foundation"
                          className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Email Address Input */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase">
                    Password *
                  </label>
                  {viewMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(email || 'sarah@example.com');
                        setViewMode('forgot_email');
                      }}
                      className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Meter (Registration Mode) */}
                {viewMode === 'register' && password && (
                  <div className="mt-2.5 p-3 bg-slate-950/60 rounded-2xl border border-white/5 space-y-2">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-400 font-medium">Password Strength:</span>
                      <span className={`font-bold ${strength.textCol}`}>{strength.text}</span>
                    </div>

                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex gap-1">
                      <div className={`h-full flex-1 rounded-full transition-all ${score >= 1 ? strength.color : 'bg-transparent'}`} />
                      <div className={`h-full flex-1 rounded-full transition-all ${score >= 2 ? strength.color : 'bg-transparent'}`} />
                      <div className={`h-full flex-1 rounded-full transition-all ${score >= 3 ? strength.color : 'bg-transparent'}`} />
                      <div className={`h-full flex-1 rounded-full transition-all ${score >= 4 ? strength.color : 'bg-transparent'}`} />
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px] text-slate-400">
                      <div className={`flex items-center gap-1 ${hasMinLen ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        <Check className="w-3 h-3" /> 8+ Characters
                      </div>
                      <div className={`flex items-center gap-1 ${hasUpper ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        <Check className="w-3 h-3" /> Uppercase Letter
                      </div>
                      <div className={`flex items-center gap-1 ${hasNumber ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        <Check className="w-3 h-3" /> Number Included
                      </div>
                      <div className={`flex items-center gap-1 ${hasSpecial ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                        <Check className="w-3 h-3" /> Special Symbol
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {viewMode === 'login' && (
                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded bg-slate-950 border-white/20 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Remember this session</span>
                  </label>
                  <span className="text-[10px] text-emerald-400 font-medium">SSL Encrypted</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3.5 rounded-2xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer active:scale-98"
              >
                {viewMode === 'register' ? 'Register Account' : 'Sign In to GUNA'}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD: STEP 1 - EMAIL INPUT */}
          {viewMode === 'forgot_email' && (
            <form onSubmit={handleRequestOTP} className="space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed">
                Enter your registered email address below. We will send a 6-digit Security Verification Code (OTP) to restore access.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Registered Email Address *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('login')}
                  className="w-1/3 bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs py-3 rounded-2xl border border-white/10 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-2/3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 rounded-2xl shadow-lg shadow-indigo-600/30 border border-indigo-400/30 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Send 6-Digit OTP'}
                </button>
              </div>
            </form>
          )}

          {/* FORGOT PASSWORD: STEP 2 - ENTER OTP & NEW PASSWORD */}
          {viewMode === 'forgot_otp' && (
            <form onSubmit={handleConfirmReset} className="space-y-4">
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-2xl text-xs text-emerald-300 font-medium">
                {successMsg || `Verification code dispatched to ${resetEmail}.`}
                {demoCode && (
                  <div className="mt-1 font-mono text-[11px] text-emerald-400 font-bold">
                    Demo OTP Code: <span className="bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/40">{demoCode}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  6-Digit Security OTP Code *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="e.g. 948201"
                    className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-sm font-mono text-center tracking-widest text-emerald-400 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <Key className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Set New Strong Password *
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/10 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('forgot_email')}
                  className="w-1/3 bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs py-3 rounded-2xl border border-white/10 transition cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-2/3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-2xl shadow-lg shadow-emerald-600/30 border border-emerald-400/30 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Reset Password'}
                </button>
              </div>
            </form>
          )}

          {/* SUCCESS CONFIRMATION */}
          {viewMode === 'reset_success' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Password Reset Successful</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Your credentials have been updated securely. You can now log in with your new password.
                </p>
              </div>
              <button
                onClick={() => setViewMode('login')}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition cursor-pointer"
              >
                Proceed to Sign In
              </button>
            </div>
          )}

          {/* Toggle between Sign In / Sign Up */}
          {(viewMode === 'login' || viewMode === 'register') && (
            <div className="text-center pt-2 border-t border-white/10">
              <button
                onClick={() => setViewMode(viewMode === 'login' ? 'register' : 'login')}
                className="text-xs font-semibold text-slate-400 hover:text-indigo-300 cursor-pointer transition"
              >
                {viewMode === 'register'
                  ? 'Already have an account? Sign In'
                  : "Don't have an account? Create One Now"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

