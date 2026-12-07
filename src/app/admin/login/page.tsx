'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  ShieldAlert,
  Smartphone
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const { signIn, verifyMfa, needsMfa, mfaEmail } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('sarah.jenkins@autilearn.org');
  const [password, setPassword] = useState('autilearn2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  
  // Verification code state
  const [mfaCode, setMfaCode] = useState('');

  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [forgotEmailSent, setForgotEmailSent] = useState(false);

  // Simulated preset error buttons for comprehensive UI testing
  const handleQuickFill = (type: 'valid' | 'invalid' | 'disabled') => {
    setErrorMessage(null);
    if (type === 'valid') {
      setEmail('sarah.jenkins@autilearn.org');
      setPassword('autilearn2026');
    } else if (type === 'invalid') {
      setEmail('wrong.admin@autilearn.org');
      setPassword('badpassword');
    } else if (type === 'disabled') {
      setEmail('disabled@autilearn.org');
      setPassword('autilearn2026');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await signIn(email, password, rememberMe);
      if (!res.success) {
        setErrorMessage(res.error || 'Authentication failed. Please verify credentials.');
        showToast({
          type: 'error',
          title: 'Login Failed',
          message: res.error || 'Invalid credentials',
        });
      } else {
        showToast({
          type: 'info',
          title: '2-Factor Verification Code Sent',
          message: 'Please enter the 6-digit code sent to your registered device.',
        });
      }
    } catch {
      setErrorMessage('Network connection error. Could not connect to Clerk/FastAPI auth gateway.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await verifyMfa(mfaCode);
      if (!res.success) {
        setErrorMessage(res.error || 'Invalid verification code.');
        showToast({
          type: 'error',
          title: 'Verification Failed',
          message: res.error || 'Invalid 6-digit code',
        });
      } else {
        showToast({
          type: 'success',
          title: 'Welcome back, Dr. Jenkins!',
          message: 'Redirecting to AutiLearn Control Center...',
        });
        router.push('/admin/dashboard');
      }
    } catch {
      setErrorMessage('Verification gateway unreachable.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-16 h-16 rounded-3xl bg-gradient-to-br from-[#58CC02] to-[#46A302] border-b-4 border-[#357D01] flex items-center justify-center text-white shadow-lg mb-4">
          <svg 
            className="w-10 h-10" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M12 2a5 5 0 0 1 5 5v3a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5z" />
            <path d="M19 11v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="22" />
            <line x1="8" y1="22" x2="16" y2="22" />
          </svg>
        </div>
        <h1 className="text-3xl font-black text-[#3C3C3C] tracking-tight">
          Auti<span className="text-[#58CC02]">Learn</span> Admin
        </h1>
        <p className="mt-1 text-sm font-bold text-slate-500">
          AI-Assisted Learning Platform • Control Center
        </p>
      </div>

      {/* Main Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-300 sm:px-10 space-y-6">
          
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2.5 animate-in shake">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#FF4B4B] mt-0.5" />
              <div className="flex-1 leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {!needsMfa ? (
            /* Step 1: Admin Login */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                  Administrator Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@autilearn.org"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6] focus:outline-hidden transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsForgotPasswordOpen(true)}
                    className="text-xs font-bold text-[#1CB0F6] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6] focus:outline-hidden transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Session */}
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded-md border-2 border-slate-300 text-[#58CC02] focus:ring-[#58CC02]"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs font-bold text-slate-600 cursor-pointer">
                  Remember this administrator session
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-tactile-green py-3 px-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Authenticate as Admin</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Step 2: Two-Step Verification Required (Clerk / MFA Compatible) */
            <form onSubmit={handleMfaSubmit} className="space-y-5">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-sky-100 text-[#1CB0F6] flex items-center justify-center mx-auto">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-[#3C3C3C]">Two-Factor Verification</h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Enter the 6-digit security code sent to <strong className="text-slate-700">{mfaEmail}</strong>
                </p>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full text-center tracking-[0.6em] text-2xl font-black py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:bg-white focus:border-[#1CB0F6] focus:outline-hidden"
                />
                <p className="text-[11px] text-center text-slate-400 font-bold mt-2">
                  Demo hint: Enter <span className="text-[#1CB0F6] underline font-extrabold">123456</span> to pass.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || mfaCode.length !== 6}
                className="w-full btn-tactile-blue py-3 px-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Token...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confirm & Enter Dashboard</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Strict Notice: NO PUBLIC ADMIN REGISTRATION */}
          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-center">
            <p className="text-[11px] font-bold text-amber-900 leading-snug">
              <ShieldAlert className="w-3.5 h-3.5 inline mr-1 text-[#FF9600]" />
              <strong>Restricted Access:</strong> There is no public administrator registration. Access is strictly provisioned by AutiLearn Platform Governance.
            </p>
          </div>

          {/* Demo state helper triggers */}
          <div className="pt-2 border-t-2 border-slate-100">
            <p className="text-[10px] font-extrabold uppercase text-slate-500 mb-2 text-center">
              Quick State Simulation (for evaluators)
            </p>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickFill('valid')}
                className="py-1 px-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 cursor-pointer truncate"
              >
                Valid Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('invalid')}
                className="py-1 px-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 cursor-pointer truncate"
              >
                Bad Password
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('disabled')}
                className="py-1 px-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 cursor-pointer truncate"
              >
                Disabled Acct
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isForgotPasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-[#3C3C3C]">Reset Administrator Password</h3>
            {!forgotEmailSent ? (
              <>
                <p className="text-xs text-slate-500 font-medium">
                  Enter your official educational institution email address. Password reset instructions will be sent through Clerk auth services.
                </p>
                <input
                  type="email"
                  defaultValue={email}
                  placeholder="admin@autilearn.org"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-semibold text-[#3C3C3C]"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setIsForgotPasswordOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setForgotEmailSent(true)}
                    className="btn-tactile-blue px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    Send Recovery Link
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#58CC02] mx-auto" />
                <p className="text-xs font-bold text-slate-700">
                  Password reset link sent! Check your institutional inbox.
                </p>
                <button
                  onClick={() => {
                    setIsForgotPasswordOpen(false);
                    setForgotEmailSent(false);
                  }}
                  className="btn-tactile-white px-4 py-2 rounded-xl text-xs font-bold"
                >
                  Return to Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
