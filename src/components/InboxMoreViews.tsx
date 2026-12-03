import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { CurrencyCode, InContactMessage, NavTab, TransactMode } from '../types/banking';
import { PROFILE_AVATAR_URL } from '../data/initialBankingData';
import { CustomerServiceView } from './CustomerServiceView';

export type MoreSection = 'support' | 'alerts';

interface InboxMoreViewsProps {
  userName: string;
  userEmail: string;
  userPhone: string;
  messages: InContactMessage[];
  currency: CurrencyCode;
  darkMode: boolean;
  hideBalances: boolean;
  activeSection: MoreSection;
  onChangeSection: (section: MoreSection) => void;
  onNavigateTab: (tab: NavTab, moreSection?: 'support' | 'alerts' | 'settings') => void;
  onOpenTransact: (mode: TransactMode) => void;
  onMarkAllRead: () => void;
  onMarkMessageRead: (id: string) => void;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onToggleDarkMode: () => void;
  onToggleHideBalances: () => void;
  onLockApp: () => void;
  onSignOut: () => void;
  onResetDemo: () => void;
}

export const InboxMoreViews: React.FC<InboxMoreViewsProps> = ({
  userName,
  userEmail,
  userPhone,
  messages,
  currency,
  darkMode,
  hideBalances,
  activeSection,
  onChangeSection,
  onNavigateTab,
  onOpenTransact,
  onMarkAllRead,
  onMarkMessageRead,
  onChangeCurrency,
  onToggleDarkMode,
  onToggleHideBalances,
  onLockApp,
  onSignOut,
  onResetDemo,
}) => {
  const [avatarError, setAvatarError] = useState(false);
  const unreadCount = messages.filter((m) => m.unread).length;

  return (
    <div className="space-y-5">
      {/* Top Sub-Navigation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-1">
          <button
            type="button"
            onClick={() => onChangeSection('support')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
              activeSection === 'support'
                ? 'bg-[#003B71] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1B2E] dark:hover:text-white'
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            <span>Customer Service &amp; FAQs</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSection('alerts')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
              activeSection === 'alerts'
                ? 'bg-[#003B71] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1B2E] dark:hover:text-white'
            }`}
          >
            <Bell className="h-4 w-4" />
            <span>
              Alerts &amp; Settings{unreadCount > 0 ? ` (${unreadCount})` : ''}
            </span>
          </button>
        </div>
      </div>

      {activeSection === 'support' ? (
        <CustomerServiceView
          userName={userName}
          onNavigateTab={onNavigateTab}
          onOpenTransact={onOpenTransact}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: inContact Messages */}
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Bell className="h-5 w-5 text-[#003B71] dark:text-[#7CC0FF]" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                    inContact Alerts
                  </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All alerts read'}
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-[#0B1B2E] dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 min-h-[38px]"
            >
              <CheckCheck className="h-3.5 w-3.5 text-[#003B71] dark:text-[#7CC0FF]" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {messages.map((msg) => (
            <button
              key={msg.id}
              type="button"
              onClick={() => onMarkMessageRead(msg.id)}
              className={`w-full text-left px-5 py-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
                msg.unread ? 'bg-[#003B71]/[0.04] dark:bg-[#00529B]/10' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                  {msg.title}
                </p>
                <span className="text-[11px] text-slate-400 shrink-0">{msg.timestamp}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {msg.body}
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
                <span>{msg.category}</span>
                {msg.unread && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#CE1126] dark:text-[#FF7A88]">Unread</span>
                  </>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Profile & Preferences */}
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center gap-3.5">
            {avatarError ? (
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#003B71] font-display text-lg font-bold text-white">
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
                className="h-13 w-13 shrink-0 rounded-2xl object-cover object-top ring-2 ring-[#003B71]/20 dark:ring-white/20 shadow-xs"
              />
            )}
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white truncate">
                {userName}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {userEmail} · {userPhone}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            {/* Currency Preference */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                  Display Currency
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch ZAR, USD, or GBP view
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                {(['ZAR', 'USD', 'GBP'] as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeCurrency(code)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[32px] ${
                      currency === code
                        ? 'bg-white dark:bg-[#1B2A3F] text-[#0B1B2E] dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            {/* Dark Mode */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {darkMode ? (
                  <Moon className="h-4 w-4 text-[#7CC0FF]" />
                ) : (
                  <Sun className="h-4 w-4 text-[#CE1126]" />
                )}
                <div>
                  <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                    Appearance
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {darkMode ? 'Dark banking mode' : 'Light banking mode'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-[#0B1B2E] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[40px]"
              >
                {darkMode ? 'Use Light' : 'Use Dark'}
              </button>
            </div>

            {/* Hide Balances */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {hideBalances ? (
                  <EyeOff className="h-4 w-4 text-slate-500" />
                ) : (
                  <Eye className="h-4 w-4 text-[#003B71] dark:text-[#7CC0FF]" />
                )}
                <div>
                  <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                    Balance Privacy
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mask account totals in public
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleHideBalances}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-[#0B1B2E] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[40px]"
              >
                {hideBalances ? 'Show' : 'Mask'}
              </button>
            </div>
          </div>
        </div>

        {/* Security & Reset */}
        <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-4 w-4 text-[#003B71] dark:text-[#7CC0FF]" />
            <span>Simulated Banking Session · Local Storage Active</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={onLockApp}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white py-3 px-3 text-xs font-semibold min-h-[44px]"
            >
              <Lock className="h-4 w-4" />
              <span>Lock App</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#CE1126] hover:bg-[#AE0E20] text-white py-3 px-3 text-xs font-semibold min-h-[44px]"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 py-3 px-3 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[44px]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Ledger</span>
            </button>
          </div>
        </div>
      </div>
    </div>
      )}
    </div>
  );
};
