import React, { useState } from 'react';
import { ShieldCheck, Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ForgotPasswordPage({ onNavigate }) {
  const { forgotPassword, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim()) {
      setErrorMessage('Please enter your registered email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      await forgotPassword(email);
      setIsSubmitted(true);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to submit recovery request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-between font-sans selection:bg-blue-600 selection:text-white">
      <header className="bg-[#0B2545] border-b border-blue-900 px-4 sm:px-8 py-3.5 text-white flex items-center justify-between shadow-sm">
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3 text-left hover:opacity-90 transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-500 border border-blue-400/30 flex items-center justify-center shadow-inner group-hover:scale-105 transition duration-200">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-wide uppercase">
              Smart Grievance
            </div>
            <div className="text-[11px] text-blue-200/80 font-medium">
              Password Recovery & Verification
            </div>
          </div>
        </button>

        <button
          onClick={() => onNavigate('/login')}
          className="flex items-center gap-1.5 text-xs font-semibold text-blue-200 hover:text-white bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-lg border border-white/10 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden animate-fade-in">
          
          <div className="bg-gradient-to-r from-[#0B2545] to-[#134074] p-6 text-white text-center">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Reset Your Password
            </h1>
            <p className="text-xs text-blue-100/90 mt-1 max-w-xs mx-auto">
              Enter your registered email address to receive secure recovery instructions
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {isSubmitted ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">Recovery Instructions Dispatched</h3>
                <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                  If an account exists for <strong>{email}</strong>, you will receive an official password reset link.
                </p>
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={() => onNavigate('/reset-password')}
                    className="w-full bg-[#0B2545] hover:bg-[#134074] text-white py-2.5 px-4 rounded-xl text-xs font-bold transition shadow-sm"
                  >
                    Enter New Password (Demo Reset)
                  </button>
                  <button
                    onClick={() => onNavigate('/login')}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-800 py-1.5"
                  >
                    Return to Login
                  </button>
                </div>
              </div>
            ) : (
              <>
                {errorMessage && (
                  <div className="bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-xl text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>{errorMessage}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Registered Email Address <span className="text-red-500">*</span>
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

                  <button
                    type="submit"
                    disabled={isSubmitting || isLoading}
                    className="w-full bg-[#0B2545] hover:bg-[#134074] text-white py-2.5 px-4 rounded-xl text-xs font-bold transition shadow-sm hover:shadow flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Sending Link...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Recovery Email</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="pt-2 text-center text-xs text-slate-600 border-t border-slate-100">
                  Remember your password?{' '}
                  <button
                    onClick={() => onNavigate('/login')}
                    className="font-bold text-blue-700 hover:text-blue-900 transition hover:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        Official Grievance Redressal Portal • Protected by the Delhi Right to Citizen Services Act 2011
      </footer>
    </div>
  );
}
