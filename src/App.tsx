import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Award,
  Bell,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Fingerprint,
  HelpCircle,
  History,
  Home,
  LayoutGrid,
  Plus,
  QrCode,
  Send,
  Smartphone,
  Undo2,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  BankAccount,
  BankCard,
  BankingState,
  CurrencyCode,
  MerchantGroup,
  NavTab,
  Transaction,
  TransactMode,
} from './types/banking';
import {
  INITIAL_BANKING_STATE,
  PAY_MERCHANTS,
  PROFILE_AVATAR_URL,
  formatMoney,
  formatRewardsPoints,
} from './data/initialBankingData';
import { FnbCrestIcon, FnbWordmark } from './components/FnbBrandMark';
import { QuickActionsGrid } from './components/QuickActionsGrid';
import { AccountDetailView } from './components/AccountDetailView';
import { TransactModal, TransactPayload } from './components/TransactModal';
import { CardsView } from './components/CardsView';
import { RewardsInsightsView } from './components/RewardsInsightsView';
import { InboxMoreViews, MoreSection } from './components/InboxMoreViews';
import { LoginPage } from './components/LoginPage';
import { TransactionHistorySection } from './components/TransactionHistorySection';
import { MerchantLogo, resolveMerchantId } from './components/MerchantLogo';
import { SwipeableTransactionRow } from './components/SwipeableTransactionRow';
import { DeleteTransactionDialog } from './components/DeleteTransactionDialog';

const STORAGE_KEY = 'fnb_mobile_banking_state_v1';

function loadInitialState(): BankingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BANKING_STATE;
    const parsed = JSON.parse(raw) as BankingState & { ebucksBalance?: number };
    if (!parsed || !Array.isArray(parsed.accounts) || parsed.accounts.length === 0) {
      return INITIAL_BANKING_STATE;
    }
    const merged: BankingState = {
      ...INITIAL_BANKING_STATE,
      ...parsed,
      rewardsBalance: parsed.rewardsBalance ?? parsed.ebucksBalance ?? INITIAL_BANKING_STATE.rewardsBalance,
    };
    if (typeof parsed.isAuthenticated !== 'boolean') {
      merged.isAuthenticated = false;
    }
    if (merged.userName === 'Nelly Godwin') {
      merged.userName = 'Truvest Trading';
    }
    if (merged.userEmail === 'nellygodwin6@gmail.com') {
      merged.userEmail = 'truvesttrading47@gmail.com';
    }
    merged.accounts = merged.accounts.map((acc) =>
      acc.holderName === 'Nelly Godwin' ? { ...acc, holderName: 'Truvest Trading' } : acc
    );
    merged.cards = merged.cards.map((card) =>
      card.holderName === 'NELLY GODWIN' || card.holderName === 'Nelly Godwin'
        ? { ...card, holderName: 'TRUVEST TRADING' }
        : card
    );
    if (merged.balanceRevision !== 'usd_257000000_v2') {
      merged.currency = 'USD';
      merged.balanceRevision = 'usd_257000000_v2';
      merged.accounts = merged.accounts.map((acc) => {
        const template = INITIAL_BANKING_STATE.accounts.find((t) => t.id === acc.id);
        if (!template) return acc;
        return {
          ...acc,
          balance: template.balance,
          availableBalance: template.availableBalance,
          creditLimit: template.creditLimit,
        };
      });
    }
    return merged;
  } catch {
    return INITIAL_BANKING_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<BankingState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>('accounts');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    () => loadInitialState().accounts[0]?.id || 'acc-cheque'
  );
  const [mobileAccountsSubView, setMobileAccountsSubView] = useState<'list' | 'detail' | 'history'>('list');
  const [accountsRightPanel, setAccountsRightPanel] = useState<'detail' | 'history'>('detail');
  const [avatarError, setAvatarError] = useState(false);
  const [transactMerchantFilter, setTransactMerchantFilter] = useState<'All' | MerchantGroup>('All');
  const [moreSection, setMoreSection] = useState<MoreSection>('support');

  const [transactModal, setTransactModal] = useState<{
    open: boolean;
    mode: TransactMode;
    defaultAccountId?: string;
    defaultPaySubMode?: 'merchants' | 'beneficiary' | 'new';
    defaultMerchantId?: string;
    defaultBeneficiaryId?: string;
  }>({ open: false, mode: 'pay' });

  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');
  const [pendingDeleteTx, setPendingDeleteTx] = useState<Transaction | null>(null);
  const [deletedUndoTx, setDeletedUndoTx] = useState<Transaction | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  const unreadMessagesCount = useMemo(
    () => state.messages.filter((m) => m.unread).length,
    [state.messages]
  );

  const netPositionZar = useMemo(() => {
    return state.accounts.reduce((sum, acc) => sum + acc.balance, 0);
  }, [state.accounts]);

  const selectedAccount: BankAccount =
    state.accounts.find((a) => a.id === selectedAccountId) || state.accounts[0];

  const openTransact = (
    mode: TransactMode,
    defaultAccountId?: string,
    options?: {
      paySubMode?: 'merchants' | 'beneficiary' | 'new';
      merchantId?: string;
      beneficiaryId?: string;
    }
  ) => {
    setTransactModal({
      open: true,
      mode,
      defaultAccountId: defaultAccountId || selectedAccount.id,
      defaultPaySubMode: options?.paySubMode,
      defaultMerchantId: options?.merchantId,
      defaultBeneficiaryId: options?.beneficiaryId,
    });
  };

  const handleSubmitTransaction = (payload: TransactPayload) => {
    const now = new Date();
    const displayTime = now.toTimeString().slice(0, 5);
    const totalOutflow = payload.amount + payload.fee;

    setState((prev) => {
      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id === payload.fromAccountId) {
          return {
            ...acc,
            balance: Number((acc.balance - totalOutflow).toFixed(2)),
            availableBalance: Number((acc.availableBalance - totalOutflow).toFixed(2)),
          };
        }
        if (payload.toAccountId && acc.id === payload.toAccountId) {
          return {
            ...acc,
            balance: Number((acc.balance + payload.amount).toFixed(2)),
            availableBalance: Number((acc.availableBalance + payload.amount).toFixed(2)),
          };
        }
        return acc;
      });

      const debitTx = {
        id: `tx-${Date.now()}-out`,
        accountId: payload.fromAccountId,
        title: payload.title,
        subtitle: payload.subtitle,
        category: payload.category,
        amount: -Number(totalOutflow.toFixed(2)),
        dateISO: now.toISOString(),
        displayDate: 'Today',
        displayTime,
        reference: payload.reference,
        status: 'Settled' as const,
        merchantId: payload.merchantId,
        tokenCode: payload.tokenCode,
      };

      const newTransactions = [debitTx, ...prev.transactions];

      if (payload.toAccountId) {
        const fromAcc = prev.accounts.find((a) => a.id === payload.fromAccountId);
        newTransactions.unshift({
          id: `tx-${Date.now()}-in`,
          accountId: payload.toAccountId,
          title: `From ${fromAcc?.shortName || 'FNB Account'}`,
          subtitle: `Instant Transfer · Ref ${payload.reference}`,
          category: 'Transfers',
          amount: Number(payload.amount.toFixed(2)),
          dateISO: now.toISOString(),
          displayDate: 'Today',
          displayTime,
          reference: payload.reference,
          status: 'Settled',
          tokenCode: payload.tokenCode,
        });
      }

      const updatedBeneficiaries = payload.newBeneficiary
        ? [
            {
              ...payload.newBeneficiary,
              id: `ben-${Date.now()}`,
            },
            ...prev.beneficiaries,
          ]
        : prev.beneficiaries;

      const earnedPoints = payload.mode === 'pay' || payload.mode === 'buy' ? Math.round(payload.amount * 0.05) : 0;

      const newMessage = {
        id: `msg-${Date.now()}`,
        title: `inContact: ${payload.title}`,
        body: `${formatMoney(totalOutflow, prev.currency, false)} debited from ${
          prev.accounts.find((a) => a.id === payload.fromAccountId)?.shortName || 'Account'
        }. Ref ${payload.reference}.`,
        timestamp: `Today, ${displayTime}`,
        category: 'Payment' as const,
        unread: true,
      };

      return {
        ...prev,
        rewardsBalance: prev.rewardsBalance + earnedPoints,
        accounts: updatedAccounts,
        transactions: newTransactions,
        beneficiaries: updatedBeneficiaries,
        messages: [newMessage, ...prev.messages],
      };
    });
  };

  const handleDeleteTransaction = (txId: string) => {
    const target = state.transactions.find((tx) => tx.id === txId);
    if (target) {
      setPendingDeleteTx(target);
    }
  };

  const confirmDeleteTransaction = () => {
    if (!pendingDeleteTx) return;
    const removed = pendingDeleteTx;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== removed.id),
    }));
    setPendingDeleteTx(null);
    setDeletedUndoTx(removed);
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setDeletedUndoTx(null);
    }, 5500);
  };

  const handleUndoDelete = () => {
    if (!deletedUndoTx) return;
    const restored = deletedUndoTx;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setState((prev) => {
      if (prev.transactions.some((tx) => tx.id === restored.id)) {
        return prev;
      }
      return {
        ...prev,
        transactions: [restored, ...prev.transactions],
      };
    });
    setDeletedUndoTx(null);
  };

  const handleUpdateCard = (cardId: string, patch: Partial<BankCard>) => {
    setState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)),
    }));
  };

  const handleCreateVirtualCard = () => {
    const last4 = String(Math.floor(1000 + Math.random() * 9000));
    const newCard: BankCard = {
      id: `card-${Date.now()}`,
      accountId: 'acc-cheque',
      label: `Virtual Card ${state.cards.length + 1}`,
      cardType: 'Virtual Card',
      network: 'Mastercard',
      cardNumberMasked: `5291 •••• •••• ${last4}`,
      cardNumberFull: `5291 7420 8810 ${last4}`,
      last4,
      expiry: '12/30',
      cvv: String(Math.floor(100 + Math.random() * 900)),
      holderName: state.userName.toUpperCase(),
      frozen: false,
      onlineEnabled: true,
      internationalEnabled: true,
      contactlessEnabled: true,
      atmLimit: 0,
      maxAtmLimit: 0,
      posLimit: 10000,
      maxPosLimit: 50000,
      theme: 'virtual',
    };
    setState((prev) => ({
      ...prev,
      cards: [...prev.cards, newCard],
      messages: [
        {
          id: `msg-${Date.now()}`,
          title: 'Virtual Card Issued',
          body: `Your new FNB Virtual Card ending in ••${last4} is active and ready for online payments.`,
          timestamp: 'Just now',
          category: 'Security',
          unread: true,
        },
        ...prev.messages,
      ],
    }));
  };

  const handleRedeemRewards = (pointsCost: number, cashCreditZar: number, label: string) => {
    const now = new Date();
    const displayTime = now.toTimeString().slice(0, 5);
    setState((prev) => {
      if (prev.rewardsBalance < pointsCost) return prev;
      const updatedAccounts =
        cashCreditZar > 0
          ? prev.accounts.map((acc) =>
              acc.id === 'acc-savings'
                ? {
                    ...acc,
                    balance: Number((acc.balance + cashCreditZar).toFixed(2)),
                    availableBalance: Number((acc.availableBalance + cashCreditZar).toFixed(2)),
                  }
                : acc
            )
          : prev.accounts;

      const updatedTransactions =
        cashCreditZar > 0
          ? [
              {
                id: `tx-${Date.now()}-rw`,
                accountId: 'acc-savings',
                title: 'Rewards Cash Conversion',
                subtitle: `${pointsCost.toLocaleString()} pts redeemed`,
                category: 'Rewards' as const,
                amount: cashCreditZar,
                dateISO: now.toISOString(),
                displayDate: 'Today',
                displayTime,
                reference: `RWD-${Math.floor(100000 + Math.random() * 900000)}`,
                status: 'Settled' as const,
              },
              ...prev.transactions,
            ]
          : prev.transactions;

      return {
        ...prev,
        rewardsBalance: prev.rewardsBalance - pointsCost,
        accounts: updatedAccounts,
        transactions: updatedTransactions,
        messages: [
          {
            id: `msg-${Date.now()}`,
            title: `Rewards Redeemed: ${label}`,
            body: `Redeemed ${formatRewardsPoints(pointsCost, false)} successfully.`,
            timestamp: `Today, ${displayTime}`,
            category: 'Rewards',
            unread: true,
          },
          ...prev.messages,
        ],
      };
    });
  };

  const handleTopUpGoal = (goalId: string, amountZar: number) => {
    const cheque = state.accounts.find((a) => a.id === 'acc-cheque');
    if (!cheque || cheque.availableBalance < amountZar) return;

    const now = new Date();
    const displayTime = now.toTimeString().slice(0, 5);
    const goal = state.savingsGoals.find((g) => g.id === goalId);

    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === 'acc-cheque'
          ? {
              ...acc,
              balance: Number((acc.balance - amountZar).toFixed(2)),
              availableBalance: Number((acc.availableBalance - amountZar).toFixed(2)),
            }
          : acc
      ),
      savingsGoals: prev.savingsGoals.map((g) =>
        g.id === goalId
          ? { ...g, currentAmount: Number((g.currentAmount + amountZar).toFixed(2)) }
          : g
      ),
      transactions: [
        {
          id: `tx-${Date.now()}-goal`,
          accountId: 'acc-cheque',
          title: `Goal Top-Up · ${goal?.title || 'Savings Goal'}`,
          subtitle: 'Automated Savings Pocket',
          category: 'Transfers',
          amount: -amountZar,
          dateISO: now.toISOString(),
          displayDate: 'Today',
          displayTime,
          reference: `GOL-${Math.floor(100000 + Math.random() * 900000)}`,
          status: 'Settled',
        },
        ...prev.transactions,
      ],
    }));
  };

  const handleCreateGoal = (title: string, targetAmountZar: number) => {
    setState((prev) => ({
      ...prev,
      savingsGoals: [
        {
          id: `goal-${Date.now()}`,
          title,
          targetAmount: targetAmountZar,
          currentAmount: 0,
          targetDate: 'Dec 2027',
          monthlyAutoSave: 1000,
        },
        ...prev.savingsGoals,
      ],
    }));
  };

  const handlePinDigit = (digit: string) => {
    if (pinEntry.length >= 4) return;
    const next = pinEntry + digit;
    setPinEntry(next);
    setPinError('');
    if (next.length === 4) {
      if (next === '1234') {
        setTimeout(() => {
          setState((prev) => ({ ...prev, isLocked: false }));
          setPinEntry('');
        }, 120);
      } else {
        setTimeout(() => {
          setPinError('Incorrect demo PIN. Use 1234.');
          setPinEntry('');
        }, 150);
      }
    }
  };

  // Login Page (shown until user signs in)
  if (!state.isAuthenticated) {
    return (
      <LoginPage
        userName={state.userName}
        userEmail={state.userEmail}
        darkMode={state.darkMode}
        onToggleDarkMode={() =>
          setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))
        }
        onLoginSuccess={() =>
          setState((prev) => ({ ...prev, isAuthenticated: true, isLocked: false }))
        }
      />
    );
  }

  // Optional Simulated Lock Screen (only shown if user explicitly taps "Lock App" in More)
  if (state.isLocked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#003B71] text-white p-6">
        <div className="w-full max-w-xs text-center space-y-6">
          <div className="flex flex-col items-center">
            {avatarError ? (
              <FnbCrestIcon size={56} />
            ) : (
              <img
                src={PROFILE_AVATAR_URL}
                alt={`${state.userName} profile portrait`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="h-16 w-16 rounded-2xl object-cover object-top ring-2 ring-white/40 shadow-md"
              />
            )}
            <h1 className="mt-4 font-display text-2xl font-bold">Welcome back, {state.userName}</h1>
            <p className="mt-1 text-xs text-blue-100/85">
              Simulated Security Lock · Enter Demo PIN (1234)
            </p>
          </div>

          <div className="flex justify-center gap-4 py-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-3.5 w-3.5 rounded-full border border-white/60 transition-colors ${
                  idx < pinEntry.length ? 'bg-[#CE1126] border-[#CE1126]' : 'bg-transparent'
                }`}
              />
            ))}
          </div>

          {pinError && <p className="text-xs font-medium text-rose-300">{pinError}</p>}

          <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handlePinDigit(d)}
                className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 font-display text-xl font-semibold transition-all"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, isLocked: false }))}
              className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              aria-label="Unlock with biometrics"
            >
              <Fingerprint className="h-6 w-6 text-[#7CC0FF]" />
            </button>
            <button
              type="button"
              onClick={() => handlePinDigit('0')}
              className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 font-display text-xl font-semibold transition-all"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPinEntry((p) => p.slice(0, -1))}
              className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              Clear
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'accounts', label: 'Accounts', icon: Home },
    { id: 'transact', label: 'Transact', icon: ArrowLeftRight },
    { id: 'cards', label: 'Cards', icon: CreditCard },
    { id: 'rewards', label: 'Rewards', icon: Award },
    { id: 'more', label: 'More', icon: LayoutGrid },
  ];

  const accountIcon = (type: BankAccount['type']) => {
    switch (type) {
      case 'savings':
        return Wallet;
      case 'credit':
        return CreditCard;
      case 'ewallet':
        return Smartphone;
      default:
        return Home;
    }
  };

  const accountColor = (type: BankAccount['type']) => {
    switch (type) {
      case 'savings':
        return '#00529B';
      case 'credit':
        return '#1E293B';
      case 'ewallet':
        return '#CE1126';
      default:
        return '#003B71';
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#0A111A] text-[#0B1B2E] dark:text-[#EEF3F9] pb-20 lg:pb-10">
      {/* Top Navigation Bar: Follows 3-zone contract on desktop & compact 52px bar on mobile */}
      <header className="sticky top-0 z-30 h-[52px] lg:h-16 bg-white/95 dark:bg-[#0E1724]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 lg:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('accounts');
              setMobileAccountsSubView('list');
            }}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003B71] rounded-lg"
          >
            <FnbWordmark />
          </button>

          {/* Mobile Center Title */}
          <span className="lg:hidden font-display text-sm font-bold text-[#0B1B2E] dark:text-white truncate">
            {activeTab === 'accounts'
              ? mobileAccountsSubView === 'detail'
                ? selectedAccount.shortName
                : mobileAccountsSubView === 'history'
                ? 'Transaction History'
                : 'My Bank'
              : navItems.find((i) => i.id === activeTab)?.label}
          </span>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#003B71] dark:text-[#7CC0FF]'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1B2E] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.id === 'more' && unreadMessagesCount > 0 && (
                    <span className="ml-1.5 text-xs font-mono text-[#CE1126] dark:text-[#FF7A88]">
                      ({unreadMessagesCount})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-[#CE1126]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action on Desktop / Privacy & Alerts on Mobile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({ ...prev, hideBalances: !prev.hideBalances }))
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label={state.hideBalances ? 'Show balances' : 'Hide balances'}
              title={state.hideBalances ? 'Show balances' : 'Hide balances'}
            >
              {state.hideBalances ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setMoreSection('alerts');
                setActiveTab('more');
              }}
              className="lg:hidden relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open inContact notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadMessagesCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#CE1126]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => openTransact('pay')}
              className="hidden lg:inline-flex items-center gap-2 rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Send className="h-4 w-4" />
              <span>Pay &amp; Transfer</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        {activeTab === 'accounts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Hero Net Position + Quick Actions + My Accounts + Recent Transaction History */}
            <div
              className={`lg:col-span-5 space-y-5 ${
                mobileAccountsSubView !== 'list' ? 'hidden lg:block' : 'block'
              }`}
            >
              {/* FNB Greeting & Net Liquidity Hero Card (Blue, White & Red Brand Motif) */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#003B71] via-[#002E5C] to-[#001D3D] text-white p-5 sm:p-6 shadow-md">
                {/* Crisp white & crimson red lower wave matching the FNB logo */}
                <svg
                  className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-12 opacity-95"
                  viewBox="0 0 400 48"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M0 34C130 16 270 18 400 32V48H0V34Z" fill="#FFFFFF" fillOpacity="0.14" />
                  <path d="M0 40C135 24 275 26 400 39V48H0V40Z" fill="#CE1126" fillOpacity="0.9" />
                </svg>

                {/* Top Profile Row */}
                <div className="relative z-10 flex items-center justify-between gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMoreSection('alerts');
                      setActiveTab('more');
                    }}
                    className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0 flex-1 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-xl"
                  >
                    {avatarError ? (
                      <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 font-display text-sm font-bold text-white ring-2 ring-white/35">
                        {state.userName
                          .split(' ')
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                    ) : (
                      <img
                        src={PROFILE_AVATAR_URL}
                        alt={`${state.userName} profile portrait`}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-2xl object-cover object-top ring-2 ring-white/45 shadow-sm transition-transform duration-150 group-hover:scale-105"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-display text-[15px] sm:text-lg font-bold text-white leading-snug whitespace-nowrap">
                        {state.userName}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('rewards')}
                    className="shrink-0 rounded-xl bg-white/12 hover:bg-white/20 px-2.5 py-1.5 text-right transition-colors min-h-[40px]"
                  >
                    <p className="text-[9px] leading-tight text-blue-100">Cash Back</p>
                    <p className="font-mono text-[11px] font-bold leading-tight text-white tabular-nums mt-0.5">
                      {formatRewardsPoints(state.rewardsBalance, state.hideBalances)}
                    </p>
                  </button>
                </div>

                {/* Net Liquidity Total */}
                <div className="relative z-10 mt-4 pt-4 border-t border-white/15">
                  <p className="text-xs text-blue-100/80">
                    Net Liquidity across {state.accounts.length} FNB accounts
                  </p>
                  <h1 className="mt-1 font-display text-3xl sm:text-[34px] font-extrabold tracking-tight tabular-nums text-balance">
                    {formatMoney(netPositionZar, state.currency, state.hideBalances)}
                  </h1>
                </div>

                <div className="relative z-10 mt-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openTransact('pay')}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white text-[#003B71] py-2.5 px-3 text-xs sm:text-sm font-bold hover:bg-blue-50 transition-colors min-h-[44px] whitespace-nowrap"
                  >
                    <Send className="h-4 w-4" />
                    <span>Pay Someone</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openTransact('ewallet')}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#CE1126] hover:bg-[#AE0E20] text-white py-2.5 px-3 text-xs sm:text-sm font-bold transition-colors min-h-[44px] whitespace-nowrap"
                  >
                    <Smartphone className="h-4 w-4" />
                    <span>Send eWallet</span>
                  </button>
                </div>
              </div>

              {/* Signature FNB Quick Actions Grid */}
              <QuickActionsGrid
                onOpenTransact={(m) => openTransact(m)}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />

              {/* My Accounts List */}
              <section aria-label="My FNB Accounts" className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                    My Accounts
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Tap an account for ledger
                  </span>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                  {state.accounts.map((acc) => {
                    const Icon = accountIcon(acc.type);
                    const isSelected = acc.id === selectedAccount.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          setSelectedAccountId(acc.id);
                          setAccountsRightPanel('detail');
                          setMobileAccountsSubView('detail');
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-4 text-left transition-colors min-h-[72px] ${
                          isSelected && accountsRightPanel === 'detail'
                            ? 'lg:bg-[#003B71]/[0.06] dark:lg:bg-[#00529B]/18'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
                            style={{ backgroundColor: accountColor(acc.type) }}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold text-[#0B1B2E] dark:text-white truncate">
                              {acc.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                              {acc.maskedNumber}
                              {acc.interestRate ? ` · ${acc.interestRate}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <p className="font-display text-sm sm:text-base font-bold tabular-nums text-[#0B1B2E] dark:text-white">
                              {formatMoney(acc.availableBalance, state.currency, state.hideBalances)}
                            </p>
                            <p className="text-[11px] text-slate-400">Available</p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-slate-400" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Recent Transaction History Section */}
              <section aria-label="Recent Transaction History" className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <div>
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 text-[#003B71] dark:text-[#7CC0FF]" />
                      <h2 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                        Transaction History
                      </h2>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      Swipe left on any row to delete
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountsRightPanel('history');
                      setMobileAccountsSubView('history');
                    }}
                    className="text-xs font-semibold text-[#003B71] dark:text-[#7CC0FF] hover:underline py-1"
                  >
                    View All ({state.transactions.length})
                  </button>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                  {state.transactions.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      No transactions recorded yet.
                    </div>
                  ) : (
                    [...state.transactions]
                      .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime())
                      .slice(0, 4)
                      .map((tx) => {
                        const isCredit = tx.amount > 0;
                        const accName =
                          state.accounts.find((a) => a.id === tx.accountId)?.shortName || 'Account';
                        const merchantId = resolveMerchantId(tx);
                        return (
                          <SwipeableTransactionRow
                            key={tx.id}
                            onClick={() => {
                              setAccountsRightPanel('history');
                              setMobileAccountsSubView('history');
                            }}
                            onDelete={() => handleDeleteTransaction(tx.id)}
                            deleteAriaLabel={`Delete ${tx.title}`}
                            className="flex items-center justify-between gap-3 px-4 py-3 text-left min-h-[60px]"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {merchantId ? (
                                <MerchantLogo merchantId={merchantId} size="sm" />
                              ) : (
                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                    isCredit
                                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {isCredit ? (
                                    <ArrowDownLeft className="h-4 w-4" />
                                  ) : (
                                    <ArrowUpRight className="h-4 w-4" />
                                  )}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white truncate">
                                  {tx.title}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {accName} · {tx.displayDate} · {tx.displayTime}
                                </p>
                              </div>
                            </div>
                            <p
                              className={`font-mono text-xs sm:text-sm font-semibold tabular-nums shrink-0 ${
                                isCredit
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-[#0B1B2E] dark:text-white'
                              }`}
                            >
                              {formatMoney(tx.amount, state.currency, state.hideBalances, {
                                showSign: true,
                              })}
                            </p>
                          </SwipeableTransactionRow>
                        );
                      })
                  )}
                </div>
              </section>

              {/* Customer Service Centre & Navigation FAQs Launcher */}
              <button
                type="button"
                onClick={() => {
                  setMoreSection('support');
                  setActiveTab('more');
                }}
                className="w-full flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-4 text-left hover:border-[#003B71]/50 hover:shadow-xs transition-all min-h-[68px]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#003B71]/10 text-[#003B71] dark:bg-[#00529B]/25 dark:text-[#7CC0FF]">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#0B1B2E] dark:text-white truncate">
                      Customer Service Centre
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Live support chatbot · Navigation FAQs
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>
            </div>

            {/* Right Column: Account Ledger OR Full Transaction History */}
            <div
              className={`lg:col-span-7 space-y-4 ${
                mobileAccountsSubView !== 'list' ? 'block' : 'hidden lg:block'
              }`}
            >
              {/* Desktop View Switcher between Selected Account & All Transaction History */}
              <div className="hidden lg:inline-flex items-center gap-1 rounded-xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAccountsRightPanel('detail');
                    setMobileAccountsSubView('detail');
                  }}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                    accountsRightPanel === 'detail'
                      ? 'bg-[#003B71] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1B2E] dark:hover:text-white'
                  }`}
                >
                  Account Ledger ({selectedAccount.shortName})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountsRightPanel('history');
                    setMobileAccountsSubView('history');
                  }}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                    accountsRightPanel === 'history'
                      ? 'bg-[#003B71] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1B2E] dark:hover:text-white'
                  }`}
                >
                  All Transaction History ({state.transactions.length})
                </button>
              </div>

              {accountsRightPanel === 'history' ? (
                <TransactionHistorySection
                  accounts={state.accounts}
                  transactions={state.transactions}
                  currency={state.currency}
                  hideBalances={state.hideBalances}
                  onBack={() => {
                    setMobileAccountsSubView('list');
                    setAccountsRightPanel('detail');
                  }}
                  onDeleteTransaction={handleDeleteTransaction}
                />
              ) : (
                <AccountDetailView
                  account={selectedAccount}
                  transactions={state.transactions}
                  currency={state.currency}
                  hideBalances={state.hideBalances}
                  onBack={() => setMobileAccountsSubView('list')}
                  onOpenTransact={openTransact}
                  onDeleteTransaction={handleDeleteTransaction}
                />
              )}
            </div>
          </div>
        )}

        {activeTab === 'transact' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Payment Modes */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
                <h1 className="font-display text-xl font-bold text-[#0B1B2E] dark:text-white">
                  Transact &amp; Pay
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Choose an instant banking workflow to move funds, settle bills, or buy prepaid
                  services.
                </p>

                <div className="space-y-2.5">
                  {[
                    {
                      mode: 'pay' as TransactMode,
                      title: 'Pay Merchants, Bills & Beneficiaries',
                      desc: 'Groceries, Amazon, Prime Pay, Netflix, subscriptions & EFT',
                      icon: Send,
                    },
                    {
                      mode: 'transfer' as TransactMode,
                      title: 'Transfer Between Accounts',
                      desc: 'Move money across Cheque, Savings, Credit, or eWallet',
                      icon: ArrowLeftRight,
                    },
                    {
                      mode: 'ewallet' as TransactMode,
                      title: 'Send eWallet',
                      desc: 'Send cash instantly to any cellphone with ATM PIN',
                      icon: Smartphone,
                    },
                    {
                      mode: 'buy' as TransactMode,
                      title: 'Buy Prepaid',
                      desc: 'Airtime, data bundles, and municipal prepaid electricity',
                      icon: Zap,
                    },
                    {
                      mode: 'payshap' as TransactMode,
                      title: 'PayShap Instant',
                      desc: 'Real-time payments via ShapID or mobile number',
                      icon: QrCode,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.mode}
                        type="button"
                        onClick={() => openTransact(item.mode)}
                        className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 text-left hover:border-[#003B71]/60 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-all min-h-[68px]"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#003B71]/10 text-[#003B71] dark:bg-[#00529B]/25 dark:text-[#7CC0FF]">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#0B1B2E] dark:text-white">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMoreSection('support');
                  setActiveTab('more');
                }}
                className="w-full flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-4 text-left hover:border-[#003B71]/50 hover:shadow-xs transition-all min-h-[64px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CE1126]/10 text-[#CE1126] dark:bg-[#CE1126]/20 dark:text-[#FF7A88]">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B1B2E] dark:text-white truncate">
                      Need help navigating payments?
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Open Customer Service Chatbot &amp; FAQs
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>
            </div>

            {/* Right Column: Merchants, Subscriptions & Saved Beneficiaries */}
            <div className="lg:col-span-7 space-y-5">
              {/* Pay Merchants, Groceries & Subscriptions */}
              <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                        Pay Merchants &amp; Subscriptions
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Groceries, Amazon, Prime Pay, Netflix, utilities &amp; lifestyle partners
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openTransact('pay', undefined, { paySubMode: 'merchants' })}
                      className="shrink-0 rounded-xl bg-[#003B71] text-white px-3.5 py-2 text-xs font-semibold hover:bg-[#002D5A] min-h-[40px] whitespace-nowrap"
                    >
                      Pay All
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {(['All', 'Groceries', 'Shopping', 'Streaming', 'Bills'] as const).map((group) => {
                      const active = transactMerchantFilter === group;
                      return (
                        <button
                          key={group}
                          type="button"
                          onClick={() => setTransactMerchantFilter(group)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[34px] ${
                            active
                              ? 'bg-[#003B71] text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {group}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-100 dark:bg-slate-800">
                  {PAY_MERCHANTS.filter(
                    (m) => transactMerchantFilter === 'All' || m.group === transactMerchantFilter
                  ).map((merchant) => (
                    <div
                      key={merchant.id}
                      className="group flex items-center justify-between gap-3 bg-white dark:bg-[#111B29] px-4 py-4 hover:bg-slate-50/90 dark:hover:bg-slate-800/45 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <MerchantLogo merchantId={merchant.id} size="md" />
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[#0B1B2E] dark:text-white truncate">
                            {merchant.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {merchant.subtitle}
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-[#003B71] dark:text-[#7CC0FF] truncate">
                            {merchant.group}
                            {merchant.instantEbucksRate ? ` · ${merchant.instantEbucksRate}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                          {formatMoney(merchant.suggestedAmountZar, state.currency, state.hideBalances)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            openTransact('pay', undefined, {
                              paySubMode: 'merchants',
                              merchantId: merchant.id,
                            })
                          }
                          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1724] px-3.5 py-1.5 text-xs font-semibold text-[#003B71] dark:text-[#7CC0FF] hover:bg-[#003B71] hover:text-white hover:border-[#003B71] dark:hover:bg-[#00529B] dark:hover:text-white transition-colors min-h-[40px]"
                        >
                          Pay
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Saved Beneficiaries Directory */}
              <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                      Saved Beneficiaries ({state.beneficiaries.length})
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tap any recipient to initiate a quick EFT payment
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openTransact('pay', undefined, { paySubMode: 'new' })}
                    className="flex items-center gap-1.5 rounded-xl bg-[#003B71] text-white px-3.5 py-2 text-xs font-semibold hover:bg-[#002D5A] min-h-[40px]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>New Recipient</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.beneficiaries.map((ben) => (
                    <div
                      key={ben.id}
                      className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 font-display text-sm font-bold text-[#003B71] dark:text-[#7CC0FF]">
                          {ben.name
                            .split(' ')
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white truncate">
                            {ben.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {ben.bankName} · Acc ••{ben.accountNumber.slice(-4)}
                            {ben.lastPaidDate ? ` · Last paid ${ben.lastPaidDate}` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          openTransact('pay', undefined, {
                            paySubMode: 'beneficiary',
                            beneficiaryId: ben.id,
                          })
                        }
                        className="shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-[#0B1B2E] dark:text-white hover:border-[#003B71] hover:text-[#003B71] dark:hover:text-[#7CC0FF] min-h-[40px]"
                      >
                        Pay
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cards' && (
          <CardsView
            cards={state.cards}
            currency={state.currency}
            hideBalances={state.hideBalances}
            onUpdateCard={handleUpdateCard}
            onCreateVirtualCard={handleCreateVirtualCard}
          />
        )}

        {activeTab === 'rewards' && (
          <RewardsInsightsView
            rewardsBalance={state.rewardsBalance}
            rewardLevel={state.rewardLevel}
            transactions={state.transactions}
            savingsGoals={state.savingsGoals}
            currency={state.currency}
            hideBalances={state.hideBalances}
            onRedeemRewards={handleRedeemRewards}
            onTopUpGoal={handleTopUpGoal}
            onCreateGoal={handleCreateGoal}
          />
        )}

        {activeTab === 'more' && (
          <InboxMoreViews
            userName={state.userName}
            userEmail={state.userEmail}
            userPhone={state.userPhone}
            messages={state.messages}
            currency={state.currency}
            darkMode={state.darkMode}
            hideBalances={state.hideBalances}
            activeSection={moreSection}
            onChangeSection={setMoreSection}
            onNavigateTab={(tab, targetMore) => {
              if (tab === 'more') {
                setMoreSection(targetMore === 'alerts' || targetMore === 'settings' ? 'alerts' : 'support');
              }
              setActiveTab(tab);
              if (tab === 'accounts') {
                setMobileAccountsSubView('list');
              }
            }}
            onOpenTransact={(m) => openTransact(m)}
            onMarkAllRead={() =>
              setState((prev) => ({
                ...prev,
                messages: prev.messages.map((m) => ({ ...m, unread: false })),
              }))
            }
            onMarkMessageRead={(id) =>
              setState((prev) => ({
                ...prev,
                messages: prev.messages.map((m) =>
                  m.id === id ? { ...m, unread: false } : m
                ),
              }))
            }
            onChangeCurrency={(currency: CurrencyCode) =>
              setState((prev) => ({ ...prev, currency }))
            }
            onToggleDarkMode={() =>
              setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))
            }
            onToggleHideBalances={() =>
              setState((prev) => ({ ...prev, hideBalances: !prev.hideBalances }))
            }
            onLockApp={() => setState((prev) => ({ ...prev, isLocked: true }))}
            onSignOut={() =>
              setState((prev) => ({ ...prev, isAuthenticated: false, isLocked: false }))
            }
            onResetDemo={() => {
              localStorage.removeItem(STORAGE_KEY);
              setState({ ...INITIAL_BANKING_STATE, isAuthenticated: true });
              setSelectedAccountId(INITIAL_BANKING_STATE.accounts[0].id);
            }}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (60px high; combined with 52px top bar = 112px <= 15% of mobile viewport) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 dark:bg-[#0E1724]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800"
        aria-label="Mobile bottom navigation"
      >
        <div className="grid grid-cols-5 h-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'accounts') {
                    setMobileAccountsSubView('list');
                  }
                }}
                className={`relative flex flex-col items-center justify-center min-h-[44px] transition-colors ${
                  active
                    ? 'text-[#003B71] dark:text-[#7CC0FF]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-[22px] w-[22px]" />
                <span className="mt-0.5 text-[10px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
                {item.id === 'more' && unreadMessagesCount > 0 && (
                  <span className="absolute top-1.5 right-4 h-2 w-2 rounded-full bg-[#CE1126]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Transact Modal / Bottom Sheet */}
      <TransactModal
        isOpen={transactModal.open}
        initialMode={transactModal.mode}
        defaultAccountId={transactModal.defaultAccountId}
        defaultPaySubMode={transactModal.defaultPaySubMode}
        defaultMerchantId={transactModal.defaultMerchantId}
        defaultBeneficiaryId={transactModal.defaultBeneficiaryId}
        accounts={state.accounts}
        beneficiaries={state.beneficiaries}
        currency={state.currency}
        hideBalances={state.hideBalances}
        onClose={() => setTransactModal((prev) => ({ ...prev, open: false }))}
        onSubmitTransaction={handleSubmitTransaction}
      />

      {/* Delete Transaction Confirmation Sheet */}
      <DeleteTransactionDialog
        transaction={pendingDeleteTx}
        account={state.accounts.find((a) => a.id === pendingDeleteTx?.accountId)}
        currency={state.currency}
        hideBalances={state.hideBalances}
        onCancel={() => setPendingDeleteTx(null)}
        onConfirm={confirmDeleteTransaction}
      />

      {/* Undo Deleted Transaction Toast */}
      {deletedUndoTx && (
        <div className="fixed bottom-[72px] lg:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#0B1B2E] dark:bg-[#182538] text-white px-4 py-3 shadow-xl border border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">
              Removed &ldquo;{deletedUndoTx.title}&rdquo;
            </p>
            <p className="text-[11px] text-slate-300 truncate">
              Deleted from transaction history
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-[#7CC0FF] transition-colors min-h-[34px]"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setDeletedUndoTx(null)}
              aria-label="Dismiss undo notification"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
