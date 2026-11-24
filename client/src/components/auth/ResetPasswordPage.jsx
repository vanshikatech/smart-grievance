import React, { useState } from 'react';
import { Lock, Eye, EyeOff, CheckCircle2, ArrowRight, ShieldCheck, KeyRound, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../common/Toast.jsx';

export default function ResetPasswordPage({ onNavigate }) {
  const { resetPassword, isLoading } = useAuth();
  const { addToast } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [token, setToken] = useState('demo-token-verified');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const calculateStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = calculateStrength(password);
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const res = await resetPassword(token, password);
      if (res.success) {
        setIsSuccess(true);
        addToast({
          type: 'success',
          title: 'Password Updated',
          message: 'Your password has been reset successfully. You can now log in.'
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to reset password. Link may have expired.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800">
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            onClick={() => onNavigate('/')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B2545] to-[#134074] flex items-center justify-center text-white font-bold text-xl shadow-md group-hover:scale-105 transition-transform">
              SG
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-[#0B2545] tracking-tight">Smart Grievance</span>
                <span className="bg-blue-100 text-[#134074] text-[10px] font-semibold px-2 py-0.5 rounded-full border border-blue-200">
                  GovPortal
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-none">Citizen Redressal & SLA Escalation System</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('/login')}
            className="text-sm font-medium text-slate-600 hover:text-[#0B2545] transition-colors"
          >
            Back to Sign In
          </button>
        </div>
      </header>

      {/* Main Form */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-8">
            {isSuccess ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-[#0B2545] mb-2">Password Reset Successful!</h2>
                <p className="text-sm text-slate-600 mb-6">
                  Your credentials have been updated securely. You can now access your account using your new password.
                </p>
                <button
                  onClick={() => onNavigate('/login')}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium text-white bg-[#0B2545] hover:bg-[#134074] transition-all shadow-md shadow-blue-900/10"
                >
                  <span>Go to Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-blue-50 text-[#134074] rounded-xl flex items-center justify-center mx-auto mb-3 border border-blue-100">
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <h1 className="text-2xl font-bold text-[#0B2545] tracking-tight">Set New Password</h1>
                  <p className="text-sm text-slate-500 mt-1">
                    Create a strong, unique password to secure your Smart Grievance account.
                  </p>
                </div>

                {error && (
                  <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#134074] focus:bg-white transition-all text-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Strength Indicator */}
                    {password && (
                      <div className="mt-2 space-y-1">
                        <div className="flex gap-1 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          {[0, 1, 2, 3].map((idx) => (
                            <div
                              key={idx}
                              className={`flex-1 h-full transition-all duration-300 ${
                                idx < strength ? strengthColors[strength - 1] : 'bg-transparent'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>Strength:</span>
                          <span className="font-semibold text-slate-700">
                            {strength > 0 ? strengthLabels[strength - 1] : 'Too weak'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#134074] focus:bg-white transition-all text-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-500 space-y-1">
                    <p className="font-semibold text-slate-700">Password requirements:</p>
                    <ul className="list-disc list-inside space-y-0.5">
                      <li>Minimum 8 characters</li>
                      <li>At least one number or special symbol</li>
                      <li>Avoid easily guessable civic terms</li>
                    </ul>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium text-white bg-[#0B2545] hover:bg-[#134074] transition-all shadow-md shadow-blue-900/10 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Reset Password</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="mt-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>End-to-End Encrypted GovTech Security Protocol</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
        © 2026 Smart Grievance Portal. Official Citizen Redressal & Right to Service System.
      </footer>
    </div>
  );
}
