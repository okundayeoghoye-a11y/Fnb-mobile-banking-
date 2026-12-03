import React from 'react';
import {
  Send,
  ArrowLeftRight,
  Smartphone,
  Zap,
  QrCode,
  CreditCard,
  BarChart3,
  Award,
} from 'lucide-react';
import { NavTab, TransactMode } from '../types/banking';

interface QuickActionsGridProps {
  onOpenTransact: (mode: TransactMode) => void;
  onNavigateTab: (tab: NavTab) => void;
}

interface QuickActionItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  action: () => void;
}

export const QuickActionsGrid: React.FC<QuickActionsGridProps> = ({
  onOpenTransact,
  onNavigateTab,
}) => {
  const actions: QuickActionItem[] = [
    {
      id: 'pay',
      label: 'Pay',
      icon: Send,
      tone: 'bg-[#003B71]/10 text-[#003B71] dark:bg-[#00529B]/25 dark:text-[#7CC0FF]',
      action: () => onOpenTransact('pay'),
    },
    {
      id: 'transfer',
      label: 'Transfer',
      icon: ArrowLeftRight,
      tone: 'bg-[#003B71]/10 text-[#003B71] dark:bg-[#00529B]/25 dark:text-[#7CC0FF]',
      action: () => onOpenTransact('transfer'),
    },
    {
      id: 'ewallet',
      label: 'eWallet',
      icon: Smartphone,
      tone: 'bg-[#CE1126]/10 text-[#CE1126] dark:bg-[#CE1126]/20 dark:text-[#FF7A88]',
      action: () => onOpenTransact('ewallet'),
    },
    {
      id: 'buy',
      label: 'Buy',
      icon: Zap,
      tone: 'bg-[#003B71]/10 text-[#003B71] dark:bg-[#00529B]/25 dark:text-[#7CC0FF]',
      action: () => onOpenTransact('buy'),
    },
    {
      id: 'payshap',
      label: 'PayShap',
      icon: QrCode,
      tone: 'bg-slate-900/8 text-slate-800 dark:bg-white/10 dark:text-slate-100',
      action: () => onOpenTransact('payshap'),
    },
    {
      id: 'cards',
      label: 'Cards',
      icon: CreditCard,
      tone: 'bg-slate-900/8 text-slate-800 dark:bg-white/10 dark:text-slate-100',
      action: () => onNavigateTab('cards'),
    },
    {
      id: 'insights',
      label: 'Insights',
      icon: BarChart3,
      tone: 'bg-slate-900/8 text-slate-800 dark:bg-white/10 dark:text-slate-100',
      action: () => onNavigateTab('rewards'),
    },
    {
      id: 'rewards',
      label: 'Rewards',
      icon: Award,
      tone: 'bg-[#CE1126]/10 text-[#CE1126] dark:bg-[#CE1126]/20 dark:text-[#FF7A88]',
      action: () => onNavigateTab('rewards'),
    },
  ];

  return (
    <section aria-label="Quick banking actions">
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className="group flex flex-col items-center justify-center rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-3 min-h-[76px] hover:border-[#003B71]/50 hover:shadow-sm active:scale-[0.97] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B]"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${item.tone}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="mt-2 text-xs font-medium text-[#0B1B2E] dark:text-slate-200 whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
