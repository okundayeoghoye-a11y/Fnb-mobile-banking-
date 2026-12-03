import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { FnbCrestIcon } from './FnbBrandMark';
import { PROFILE_AVATAR_URL } from '../data/initialBankingData';

interface LoginPageProps {
  userName: string;
  userEmail: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  userName,
  userEmail,
  darkMode,
  onToggleDarkMode,
  onLoginSuccess,
}) => {
  const [loginMethod, setLoginMethod] = useState<'credentials' | 'pin'>('credentials');
  const [identifier, setIdentifier] = useState(userEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState('');
  const [pinEntry, setPinEntry] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  const handleCredentialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Enter your registered email or banking username.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Enter your 4+ character passcode or demo PIN 1234.');
      return;
    }
    onLoginSuccess();
  };

  const handlePinDigit = (digit: string) => {
    if (pinEntry.length >= 4) return;
    const next = pinEntry + digit;
    setPinEntry(next);
    setError('');
    if (next.length === 4) {
      if (next === '1234') {
        setTimeout(() => {
          setPinEntry('');
          onLoginSuccess();
        }, 120);
      } else {
        setTimeout(() => {
          setError('Incorrect demo PIN. Use 1234 or tap Biometric Sign In.');
          setPinEntry('');
        }, 150);
      }
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F5F7FA] dark:bg-[#0A111A] text-[#0B1B2E] dark:text-[#EEF3F9]">
      {/* Left Brand Panel */}
      <section className="relative overflow-hidden lg:col-span-6 bg-gradient-to-br from-[#003B71] via-[#002B54] to-[#001933] text-white p-6 sm:p-10 lg:p-14 flex flex-col justify-between">
        {/* Crisp white & crimson red lower wave matching the FNB emblem */}
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-20 opacity-95"
          viewBox="0 0 800 80"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 54C240 24 540 28 800 50V80H0V54Z" fill="#FFFFFF" fillOpacity="0.14" />
          <path d="M0 64C250 38 550 42 800 62V80H0V64Z" fill="#CE1126" fillOpacity="0.92" />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FnbCrestIcon size={46} />
            <div>
              <p className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
                First National Bank
              </p>
              <p className="text-xs text-blue-100/80">Digital Banking Platform</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-white hover:bg-white/20 transition-colors"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>

        <div className="relative z-10 my-8 lg:my-0 max-w-lg space-y-5">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight text-balance">
            Trusted everyday banking for {userName}.
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-blue-100/85">
            Manage Premier Cheque, Money Maximiser savings, instant merchant &amp; subscription
            payments, dynamic Virtual Cards, and real-time transaction history from one workspace.
          </p>

          <div className="pt-2 grid grid-cols-2 gap-4 border-t border-white/15 text-xs text-blue-100/85">
            <div>
              <p className="font-display text-sm font-bold text-white">Instant Clearing</p>
              <p className="mt-0.5">PayShap, eWallet &amp; RTC EFT</p>
            </div>
            <div>
              <p className="font-display text-sm font-bold text-white">Rewards &amp; Insights</p>
              <p className="mt-0.5">Earn cash back on groceries &amp; bills</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 hidden lg:flex items-center gap-2 text-xs text-blue-100/75">
          <ShieldCheck className="h-4 w-4 text-white" />
          <span>256-bit Encrypted Session · Customer Service Centre &amp; inContact Active</span>
        </div>
      </section>

      {/* Right Sign-In Form Area */}
      <section className="lg:col-span-6 flex flex-col justify-center p-5 sm:p-10 relative">
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="hidden lg:flex absolute top-6 right-6 h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-[#111B29] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        <div className="w-full max-w-md mx-auto rounded-3xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          {/* Profile Identity Header */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              {avatarError ? (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#003B71] font-display text-sm font-bold text-white">
                  {userName
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)}
                </div>
              ) : (
                <img
                  src={PROFILE_AVATAR_URL}
                  alt={`${userName} profile portrait`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="h-12 w-12 shrink-0 rounded-2xl object-cover object-top ring-2 ring-[#003B71]/20 dark:ring-white/20 shadow-xs"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Welcome back
                </p>
                <h2 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white truncate">
                  {userName}
                </h2>
              </div>
            </div>
            <Lock className="h-5 w-5 text-[#003B71] dark:text-[#7CC0FF] shrink-0" />
          </div>

          {/* Login Method Switcher */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
            <button
              type="button"
              onClick={() => {
                setLoginMethod('credentials');
                setError('');
              }}
              className={`rounded-lg py-2 px-3 text-xs font-semibold transition-colors min-h-[40px] ${
                loginMethod === 'credentials'
                  ? 'bg-white dark:bg-[#1B2A3F] text-[#003B71] dark:text-[#7CC0FF] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1B2E] dark:hover:text-white'
              }`}
            >
              Email &amp; Passcode
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod('pin');
                setError('');
              }}
              className={`rounded-lg py-2 px-3 text-xs font-semibold transition-colors min-h-[40px] ${
                loginMethod === 'pin'
                  ? 'bg-white dark:bg-[#1B2A3F] text-[#003B71] dark:text-[#7CC0FF] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1B2E] dark:hover:text-white'
              }`}
            >
              Quick PIN &amp; Biometric
            </button>
          </div>

          {loginMethod === 'credentials' ? (
            <form onSubmit={handleCredentialSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="fnb-login-id"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Username or Email
                </label>
                <input
                  id="fnb-login-id"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your banking email"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[46px]"
                />
              </div>

              <div>
                <label
                  htmlFor="fnb-login-pass"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Password or Banking PIN
                </label>
                <div className="relative">
                  <input
                    id="fnb-login-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter passcode or demo PIN 1234"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] pl-3.5 pr-11 py-2.5 text-sm text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[46px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
                    aria-label={showPassword ? 'Hide passcode' : 'Show passcode'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="h-4 w-4 accent-[#003B71] rounded"
                  />
                  <span>Remember trusted device</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">Demo PIN: 1234</span>
              </label>

              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white py-3 px-4 text-sm font-semibold shadow-sm active:scale-[0.99] transition-all min-h-[48px]"
                >
                  <span>Sign In to Online Banking</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onLoginSuccess}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#0B1B2E] dark:text-white py-2.5 px-4 text-xs font-semibold transition-colors min-h-[44px]"
                >
                  <Fingerprint className="h-4 w-4 text-[#CE1126]" />
                  <span>Quick Sign In as {userName}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5 text-center">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Enter 4-digit banking PIN (Demo: <span className="font-mono font-semibold">1234</span>)
                </p>
                <div className="mt-3 flex justify-center gap-4">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className={`h-3.5 w-3.5 rounded-full border transition-colors ${
                        idx < pinEntry.length
                          ? 'bg-[#CE1126] border-[#CE1126]'
                          : 'border-slate-300 dark:border-slate-600 bg-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handlePinDigit(d)}
                    className="h-13 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 font-display text-lg font-semibold text-[#0B1B2E] dark:text-white transition-all"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onLoginSuccess}
                  className="h-13 rounded-2xl bg-[#003B71]/10 dark:bg-[#00529B]/25 hover:bg-[#003B71]/18 flex items-center justify-center"
                  aria-label="Sign in with biometrics"
                  title="Quick Biometric Sign In"
                >
                  <Fingerprint className="h-6 w-6 text-[#003B71] dark:text-[#7CC0FF]" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePinDigit('0')}
                  className="h-13 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 font-display text-lg font-semibold text-[#0B1B2E] dark:text-white transition-all"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPinEntry((p) => p.slice(0, -1))}
                  className="h-13 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
