import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Building2, 
  UserCheck, 
  AlertCircle, 
  ArrowLeft,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { DEMO_ACCOUNTS } from '../../services/auth.js';

export default function LoginPage({ onNavigate, onLoginSuccess }) {
  const { login, quickDemoLogin, isLoading } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(email, password);
      if (onLoginSuccess) {
        onLoginSuccess(res.user);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickLogin = async (roleKey) => {
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const res = await quickDemoLogin(roleKey);
      if (onLoginSuccess) {
        onLoginSuccess(res.user);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Demo login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-between font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Civic Navigation Bar */}
      <header className="bg-[#0B2545] border-b border-blue-900 px-4 sm:px-8 py-3.5 text-white flex items-center justify-between shadow-sm">
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3 text-left hover:opacity-90 transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-500 border border-blue-400/30 flex items-center justify-center shadow-inner group-hover:scale-105 transition duration-200">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-wide uppercase flex items-center gap-2">
              <span>Smart Grievance</span>
              <span className="text-[10px] font-semibold bg-blue-500/30 text-blue-200 px-2 py-0.5 rounded-full border border-blue-400/20">
                GovTech Portal
              </span>
            </div>
            <div className="text-[11px] text-blue-200/80 font-medium">
              Government of NCT of Delhi • Unified Redressal Grid
            </div>
          </div>
        </button>

        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-1.5 text-xs font-semibold text-blue-200 hover:text-white bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-lg border border-white/10 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Back to Home</span>
          <span className="sm:hidden">Home</span>
        </button>
      </header>

      {/* Main Form Center Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden animate-fade-in">
          
          {/* Card Top Banner */}
          <div className="bg-gradient-to-r from-[#0B2545] to-[#134074] p-6 text-white text-center relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-blue-500/10 rounded-full blur-2xl"></div>
            <div className="inline-flex items-center gap-1.5 bg-blue-500/20 border border-blue-300/30 px-3 py-1 rounded-full text-[11px] font-semibold text-blue-200 mb-2.5">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Official Citizen & Officer Access</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Sign In to Your Account
            </h1>
            <p className="text-xs text-blue-100/90 mt-1 max-w-xs mx-auto">
              Access grievance filings, track statutory SLAs, and monitor redressal actions
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {/* Error Alert Box */}
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-xl text-xs flex items-start gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">{errorMessage}</div>
              </div>
            )}

            {/* Standard Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. rajesh.k@gmail.com"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition placeholder:text-slate-400 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onNavigate('/forgot-password')}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-900 transition hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition placeholder:text-slate-400 text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                  />
                  <span className="text-xs text-slate-600 font-medium">Keep me signed in</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isLoading}
                className="w-full bg-[#0B2545] hover:bg-[#134074] text-white py-2.5 px-4 rounded-xl text-xs font-bold transition shadow-sm hover:shadow flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo 1-Click Login Section */}
            <div className="pt-4 border-t border-slate-100">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center flex items-center justify-center gap-1.5">
                <span>Instant 1-Click Demo Evaluation</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('citizen')}
                  disabled={isSubmitting}
                  className="p-2.5 rounded-xl border border-blue-200 bg-blue-50/60 hover:bg-blue-100 hover:border-blue-300 text-left transition text-blue-950 group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span className="text-[9px] font-mono font-bold text-blue-700 bg-blue-100 px-1 py-0.2 rounded">User</span>
                  </div>
                  <div className="text-[11px] font-bold leading-tight group-hover:text-blue-700">Citizen</div>
                  <div className="text-[10px] text-slate-500 truncate">Rajesh Kumar</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('officer')}
                  disabled={isSubmitting}
                  className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100 hover:border-indigo-300 text-left transition text-indigo-950 group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="text-[9px] font-mono font-bold text-indigo-700 bg-indigo-100 px-1 py-0.2 rounded">Desk</span>
                  </div>
                  <div className="text-[11px] font-bold leading-tight group-hover:text-indigo-700">Officer</div>
                  <div className="text-[10px] text-slate-500 truncate">Sunil Sharma (DJB)</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin')}
                  disabled={isSubmitting}
                  className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100 hover:border-amber-300 text-left transition text-amber-950 group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                    <span className="text-[9px] font-mono font-bold text-amber-700 bg-amber-100 px-1 py-0.2 rounded">Apex</span>
                  </div>
                  <div className="text-[11px] font-bold leading-tight group-hover:text-amber-700">Admin</div>
                  <div className="text-[10px] text-slate-500 truncate">Nodal Authority</div>
                </button>
              </div>
            </div>

            {/* Registration Footer */}
            <div className="pt-2 text-center text-xs text-slate-600 border-t border-slate-100">
              New citizen user?{' '}
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="font-bold text-blue-700 hover:text-blue-900 transition hover:underline"
              >
                Register Citizen Profile
              </button>
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        Official Grievance Redressal Portal • Protected by the Delhi Right to Citizen Services Act 2011
      </footer>
    </div>
  );
}
