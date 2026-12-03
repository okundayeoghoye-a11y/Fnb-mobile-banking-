import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  CheckCircle2,
  Send,
  ArrowLeftRight,
  Smartphone,
  Zap,
  QrCode,
  AlertCircle,
  Search,
} from 'lucide-react';
import {
  BankAccount,
  Beneficiary,
  CurrencyCode,
  MerchantGroup,
  PayMerchant,
  TransactionCategory,
  TransactMode,
} from '../types/banking';
import { CURRENCY_META, PAY_MERCHANTS, formatMoney } from '../data/initialBankingData';
import { MerchantLogo } from './MerchantLogo';

export interface TransactPayload {
  mode: TransactMode;
  fromAccountId: string;
  toAccountId?: string;
  amount: number;
  fee: number;
  title: string;
  subtitle: string;
  category: TransactionCategory;
  reference: string;
  tokenCode?: string;
  merchantId?: string;
  newBeneficiary?: Omit<Beneficiary, 'id'>;
}

interface TransactModalProps {
  isOpen: boolean;
  initialMode: TransactMode;
  defaultAccountId?: string;
  defaultPaySubMode?: 'merchants' | 'beneficiary' | 'new';
  defaultMerchantId?: string;
  defaultBeneficiaryId?: string;
  accounts: BankAccount[];
  beneficiaries: Beneficiary[];
  currency: CurrencyCode;
  hideBalances: boolean;
  onClose: () => void;
  onSubmitTransaction: (payload: TransactPayload) => void;
}

const MODE_OPTIONS: { id: TransactMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'pay', label: 'Pay', icon: Send },
  { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
  { id: 'ewallet', label: 'eWallet', icon: Smartphone },
  { id: 'buy', label: 'Buy', icon: Zap },
  { id: 'payshap', label: 'PayShap', icon: QrCode },
];

const SA_BANKS = ['FNB', 'Capitec Bank', 'Standard Bank', 'Absa Bank', 'Nedbank', 'Discovery Bank'];

const MERCHANT_FILTERS: ('All' | MerchantGroup)[] = ['All', 'Groceries', 'Shopping', 'Streaming', 'Bills'];

export const TransactModal: React.FC<TransactModalProps> = ({
  isOpen,
  initialMode,
  defaultAccountId,
  defaultPaySubMode,
  defaultMerchantId,
  defaultBeneficiaryId,
  accounts,
  beneficiaries,
  currency,
  hideBalances,
  onClose,
  onSubmitTransaction,
}) => {
  const [mode, setMode] = useState<TransactMode>(initialMode);
  const [fromAccountId, setFromAccountId] = useState<string>(defaultAccountId || 'acc-cheque');
  const [toAccountId, setToAccountId] = useState<string>('acc-savings');

  // Pay sub-modes: Merchants & Bills (Groceries, Amazon, Prime Pay, Netflix, etc.), Saved Beneficiaries, Once-Off
  const [paySubMode, setPaySubMode] = useState<'merchants' | 'beneficiary' | 'new'>('merchants');
  const [merchantFilter, setMerchantFilter] = useState<'All' | MerchantGroup>('All');
  const [merchantQuery, setMerchantQuery] = useState('');
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>(PAY_MERCHANTS[0].id);
  const [merchantIdentifier, setMerchantIdentifier] = useState<string>(
    PAY_MERCHANTS[0].defaultIdentifier
  );

  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState<string>(
    beneficiaries[0]?.id || ''
  );
  const [newBenName, setNewBenName] = useState('');
  const [newBenBank, setNewBenBank] = useState('FNB');
  const [newBenAcc, setNewBenAcc] = useState('');

  const [amountInput, setAmountInput] = useState('500');
  const [reference, setReference] = useState('');
  const [instantPay, setInstantPay] = useState(false);

  // eWallet state
  const [ewalletPhone, setEwalletPhone] = useState('082 554 9120');

  // Prepaid Buy state
  const [buyType, setBuyType] = useState<'airtime' | 'electricity'>('airtime');
  const [provider, setProvider] = useState('Vodacom');
  const [meterOrPhone, setMeterOrPhone] = useState('082 441 8820');

  // PayShap state
  const [shapId, setShapId] = useState('082 991 3340');

  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<TransactPayload | null>(null);

  const wasOpenRef = useRef(false);

  const applyMerchantSelection = (merchant: PayMerchant, activeCurrency: CurrencyCode) => {
    setSelectedMerchantId(merchant.id);
    setMerchantIdentifier(merchant.defaultIdentifier);
    setReference(merchant.defaultReference);
    const converted = Math.round(merchant.suggestedAmountZar * CURRENCY_META[activeCurrency].rateFromZar * 100) / 100;
    setAmountInput(String(converted));
  };

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setMode(initialMode);
      const startFrom = defaultAccountId || 'acc-cheque';
      setFromAccountId(startFrom);
      const fallbackTo =
        accounts.find((a) => a.id !== startFrom)?.id || 'acc-savings';
      setToAccountId(fallbackTo);
      setReceipt(null);
      setError('');
      setMerchantQuery('');
      setMerchantFilter('All');

      if (defaultBeneficiaryId) {
        setPaySubMode('beneficiary');
        setSelectedBeneficiaryId(defaultBeneficiaryId);
        setAmountInput('500');
        setReference('');
      } else if (defaultMerchantId) {
        const matched = PAY_MERCHANTS.find((m) => m.id === defaultMerchantId) || PAY_MERCHANTS[0];
        setPaySubMode('merchants');
        applyMerchantSelection(matched, currency);
      } else if (defaultPaySubMode === 'beneficiary' || defaultPaySubMode === 'new') {
        setPaySubMode(defaultPaySubMode);
        setAmountInput('500');
        setReference('');
      } else {
        setPaySubMode('merchants');
        if (initialMode === 'pay') {
          applyMerchantSelection(PAY_MERCHANTS[0], currency);
        } else {
          setAmountInput(initialMode === 'buy' ? '100' : '500');
          setReference('');
        }
      }
    }
    wasOpenRef.current = isOpen;
  }, [
    isOpen,
    initialMode,
    defaultAccountId,
    defaultPaySubMode,
    defaultMerchantId,
    defaultBeneficiaryId,
    accounts,
    currency,
  ]);

  const filteredMerchants = useMemo(() => {
    const q = merchantQuery.trim().toLowerCase();
    return PAY_MERCHANTS.filter((m) => {
      const matchesGroup = merchantFilter === 'All' || m.group === merchantFilter;
      if (!matchesGroup) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q)
      );
    });
  }, [merchantFilter, merchantQuery]);

  if (!isOpen) return null;

  const selectedMerchant =
    PAY_MERCHANTS.find((m) => m.id === selectedMerchantId) || PAY_MERCHANTS[0];
  const sourceAccount = accounts.find((a) => a.id === fromAccountId) || accounts[0];
  const parsedAmountDisplay = parseFloat(amountInput) || 0;
  // Convert entered currency back to base ZAR if user switched display currency
  const amountInBase = parsedAmountDisplay / CURRENCY_META[currency].rateFromZar;
  const feeInBase = mode === 'pay' && paySubMode !== 'merchants' && instantPay ? 10 : 0;
  const totalDebitBase = amountInBase + feeInBase;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (parsedAmountDisplay <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }

    if (totalDebitBase > sourceAccount.availableBalance) {
      setError('Insufficient available funds in the selected source account.');
      return;
    }

    let payload: TransactPayload;

    if (mode === 'pay') {
      if (paySubMode === 'merchants') {
        if (!merchantIdentifier.trim()) {
          setError(`Please enter your ${selectedMerchant.identifierLabel.toLowerCase()}.`);
          return;
        }
        const ref =
          reference.trim() ||
          `${selectedMerchant.defaultReference}-${Math.floor(100 + Math.random() * 900)}`;
        payload = {
          mode,
          fromAccountId,
          amount: amountInBase,
          fee: 0,
          title: selectedMerchant.name,
          subtitle: `${selectedMerchant.group} · ${merchantIdentifier.trim()}`,
          category: selectedMerchant.category,
          reference: ref,
          merchantId: selectedMerchant.id,
        };
      } else if (paySubMode === 'new') {
        if (!newBenName.trim() || !newBenAcc.trim()) {
          setError('Enter the beneficiary name and account number.');
          return;
        }
        const ref = reference.trim() || `FNB-${Math.floor(100000 + Math.random() * 900000)}`;
        payload = {
          mode,
          fromAccountId,
          amount: amountInBase,
          fee: feeInBase,
          title: newBenName.trim(),
          subtitle: `${instantPay ? 'Immediate EFT' : 'EFT Payment'} · ${newBenBank}`,
          category: 'Transfers',
          reference: ref,
          newBeneficiary: {
            name: newBenName.trim(),
            bankName: newBenBank,
            accountNumber: newBenAcc.trim(),
            branchCode: '250655',
            defaultReference: ref,
            lastPaidDate: 'Today',
          },
        };
      } else {
        const ben = beneficiaries.find((b) => b.id === selectedBeneficiaryId);
        if (!ben) {
          setError('Please select a beneficiary.');
          return;
        }
        const ref = reference.trim() || ben.defaultReference;
        payload = {
          mode,
          fromAccountId,
          amount: amountInBase,
          fee: feeInBase,
          title: ben.name,
          subtitle: `${instantPay ? 'Immediate EFT' : 'EFT Payment'} · ${ben.bankName}`,
          category: 'Transfers',
          reference: ref,
        };
      }
    } else if (mode === 'transfer') {
      if (fromAccountId === toAccountId) {
        setError('Source and destination accounts must be different.');
        return;
      }
      const destAccount = accounts.find((a) => a.id === toAccountId);
      if (!destAccount) return;
      payload = {
        mode,
        fromAccountId,
        toAccountId,
        amount: amountInBase,
        fee: 0,
        title: `Transfer to ${destAccount.shortName}`,
        subtitle: `Own Account Transfer · ${destAccount.maskedNumber}`,
        category: 'Transfers',
        reference: reference.trim() || `TRF-${Math.floor(100000 + Math.random() * 900000)}`,
      };
    } else if (mode === 'ewallet') {
      if (!ewalletPhone.trim() || ewalletPhone.replace(/\D/g, '').length < 9) {
        setError('Enter a valid recipient mobile number.');
        return;
      }
      const pinCode = `${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(
        100000 + Math.random() * 900000
      )}`;
      payload = {
        mode,
        fromAccountId,
        toAccountId: ewalletPhone.replace(/\s+/g, '') === '0824418820' ? 'acc-ewallet' : undefined,
        amount: amountInBase,
        fee: 0,
        title: `eWallet to ${ewalletPhone.trim()}`,
        subtitle: 'Instant Cash Send · ATM Cardless',
        category: 'eWallet',
        reference: `EWL-${Math.floor(100000 + Math.random() * 900000)}`,
        tokenCode: `PIN ${pinCode}`,
      };
    } else if (mode === 'buy') {
      if (!meterOrPhone.trim()) {
        setError(
          buyType === 'electricity'
            ? 'Enter your prepaid meter number.'
            : 'Enter the recipient cellphone number.'
        );
        return;
      }
      const token =
        buyType === 'electricity'
          ? `${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(
              1000 + Math.random() * 9000
            )} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(
              1000 + Math.random() * 9000
            )}`
          : `Voucher #${Math.floor(10000000 + Math.random() * 90000000)}`;
      payload = {
        mode,
        fromAccountId,
        amount: amountInBase,
        fee: 0,
        title:
          buyType === 'electricity'
            ? `${provider} Prepaid Power`
            : `${provider} Airtime & Data`,
        subtitle:
          buyType === 'electricity'
            ? `Meter ${meterOrPhone.trim()}`
            : `Cell ${meterOrPhone.trim()}`,
        category: 'Prepaid',
        reference: `PRE-${Math.floor(100000 + Math.random() * 900000)}`,
        tokenCode: token,
      };
    } else {
      // PayShap
      if (!shapId.trim()) {
        setError('Enter a ShapID or registered cellphone number.');
        return;
      }
      payload = {
        mode,
        fromAccountId,
        amount: amountInBase,
        fee: 0,
        title: `PayShap · ${shapId.trim()}`,
        subtitle: 'Instant ShapID Real-Time Settlement',
        category: 'Transfers',
        reference: reference.trim() || `SHAP-${Math.floor(100000 + Math.random() * 900000)}`,
      };
    }

    onSubmitTransaction(payload);
    setReceipt(payload);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#111B29] border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1B2E] dark:text-white">
              {receipt ? 'Payment Confirmed' : 'Transact'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {receipt ? 'Processed immediately via FNB Clearing' : 'Fast, encrypted banking actions'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            aria-label="Close transact dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {receipt ? (
          <div className="p-6 space-y-5">
            <div className="flex flex-col items-center text-center">
              {receipt.merchantId ? (
                <div className="relative mb-3">
                  <MerchantLogo merchantId={receipt.merchantId} size="lg" />
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white dark:ring-[#111B29]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                </div>
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 mb-3">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
              )}
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Transaction Successful
              </p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#0B1B2E] dark:text-white">
                {formatMoney(receipt.amount, currency, false)}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                {receipt.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {receipt.subtitle}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#0B1420] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">From Account</span>
                <span className="font-medium text-[#0B1B2E] dark:text-white">
                  {sourceAccount.shortName} ({sourceAccount.maskedNumber})
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Category</span>
                <span className="font-medium text-[#0B1B2E] dark:text-white">
                  {receipt.category}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Reference</span>
                <span className="font-mono text-xs font-medium text-[#0B1B2E] dark:text-white">
                  {receipt.reference}
                </span>
              </div>
              {receipt.fee > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400">Immediate Fee</span>
                  <span className="font-mono text-xs font-medium text-[#0B1B2E] dark:text-white">
                    {formatMoney(receipt.fee, currency, false)}
                  </span>
                </div>
              )}
              {receipt.tokenCode && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#003B71] dark:text-[#7CC0FF]">
                    Generated Token / PIN
                  </span>
                  <span className="font-mono text-sm font-bold tracking-wider text-[#0B1B2E] dark:text-white">
                    {receipt.tokenCode}
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-3 text-sm font-semibold text-[#0B1B2E] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[48px]"
              >
                New Payment
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white py-3 text-sm font-semibold transition-colors min-h-[48px]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Mode Switcher */}
            <div className="grid grid-cols-5 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
              {MODE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMode(opt.id);
                      setError('');
                    }}
                    className={`flex flex-col sm:flex-row items-center justify-center gap-1 rounded-lg py-2 px-1 text-[11px] sm:text-xs font-medium transition-colors min-h-[40px] ${
                      active
                        ? 'bg-white dark:bg-[#1B2A3F] text-[#003B71] dark:text-[#7CC0FF] shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="whitespace-nowrap">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Source Account */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                From Account
              </label>
              <select
                value={fromAccountId}
                onChange={(e) => setFromAccountId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm font-medium text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[46px]"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.shortName} ({acc.maskedNumber}) — Avail:{' '}
                    {formatMoney(acc.availableBalance, currency, hideBalances)}
                  </option>
                ))}
              </select>
            </div>

            {/* Mode-Specific Fields */}
            {mode === 'pay' && (
              <div className="space-y-3">
                {/* Pay Sub-mode Switch */}
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
                  {[
                    { id: 'merchants' as const, label: 'Merchants & Bills' },
                    { id: 'beneficiary' as const, label: 'Beneficiaries' },
                    { id: 'new' as const, label: 'Once-Off EFT' },
                  ].map((tab) => {
                    const active = paySubMode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setPaySubMode(tab.id);
                          setError('');
                        }}
                        className={`rounded-lg py-2 px-2 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                          active
                            ? 'bg-white dark:bg-[#1B2A3F] text-[#003B71] dark:text-[#7CC0FF] shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {paySubMode === 'merchants' && (
                  <div className="space-y-2.5">
                    {/* Search & Category Filter */}
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={merchantQuery}
                        onChange={(e) => setMerchantQuery(e.target.value)}
                        placeholder="Search Groceries, Amazon, Prime Pay, Netflix..."
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] pl-9 pr-3 py-2 text-sm text-[#0B1B2E] dark:text-white placeholder:text-slate-400 focus:border-[#003B71] focus:outline-none min-h-[42px]"
                      />
                    </div>

                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                      {MERCHANT_FILTERS.map((group) => {
                        const active = merchantFilter === group;
                        return (
                          <button
                            key={group}
                            type="button"
                            onClick={() => setMerchantFilter(group)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[34px] ${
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

                    {/* Merchant Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-0.5">
                      {filteredMerchants.length === 0 ? (
                        <div className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                          No merchants match "{merchantQuery}". Try "Groceries", "Amazon", or "Netflix".
                        </div>
                      ) : (
                        filteredMerchants.map((merchant) => {
                          const isSelected = selectedMerchantId === merchant.id;
                          return (
                            <button
                              key={merchant.id}
                              type="button"
                              onClick={() => applyMerchantSelection(merchant, currency)}
                              className={`flex items-center justify-between gap-2.5 rounded-xl border p-2.5 text-left transition-all min-h-[58px] ${
                                isSelected
                                  ? 'border-[#003B71] bg-[#003B71]/[0.06] dark:border-[#7CC0FF] dark:bg-[#00529B]/20 shadow-2xs'
                                  : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <MerchantLogo merchantId={merchant.id} size="sm" />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#0B1B2E] dark:text-white truncate">
                                    {merchant.name}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                    {merchant.group}
                                    {merchant.instantEbucksRate ? ` · ${merchant.instantEbucksRate}` : ''}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-[#003B71] dark:text-[#7CC0FF]">
                                {formatMoney(merchant.suggestedAmountZar, currency, hideBalances)}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Selected Merchant Details Input */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1420]/70 p-3 space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <MerchantLogo merchantId={selectedMerchant.id} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#0B1B2E] dark:text-white truncate">
                            {selectedMerchant.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {selectedMerchant.subtitle}
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          {selectedMerchant.identifierLabel}
                        </label>
                        <input
                          type="text"
                          value={merchantIdentifier}
                          onChange={(e) => setMerchantIdentifier(e.target.value)}
                          placeholder={selectedMerchant.defaultIdentifier}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1420] px-3.5 py-2.5 text-sm text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[44px]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paySubMode === 'beneficiary' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        Select Beneficiary
                      </label>
                      <select
                        value={selectedBeneficiaryId}
                        onChange={(e) => setSelectedBeneficiaryId(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm font-medium text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[46px]"
                      >
                        {beneficiaries.map((ben) => (
                          <option key={ben.id} value={ben.id}>
                            {ben.name} · {ben.bankName} ({ben.accountNumber.slice(-4)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {paySubMode === 'new' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={newBenName}
                      onChange={(e) => setNewBenName(e.target.value)}
                      placeholder="Recipient full name"
                      className="sm:col-span-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[44px]"
                    />
                    <select
                      value={newBenBank}
                      onChange={(e) => setNewBenBank(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[44px]"
                    >
                      {SA_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={newBenAcc}
                      onChange={(e) => setNewBenAcc(e.target.value)}
                      placeholder="Account number"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm font-mono text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[44px]"
                    />
                  </div>
                )}

                {paySubMode !== 'merchants' && (
                  <label className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-[#0B1B2E] dark:text-white">
                        Immediate Payment (RTC)
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Clears in under 30 seconds · {formatMoney(10, currency, false)} fee
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={instantPay}
                      onChange={(e) => setInstantPay(e.target.checked)}
                      className="h-5 w-5 accent-[#003B71] rounded"
                    />
                  </label>
                )}
              </div>
            )}

            {mode === 'transfer' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  To Account
                </label>
                <select
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm font-medium text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[46px]"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.shortName} ({acc.maskedNumber}) —{' '}
                      {formatMoney(acc.balance, currency, hideBalances)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {mode === 'ewallet' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Recipient Mobile Number
                </label>
                <input
                  type="tel"
                  value={ewalletPhone}
                  onChange={(e) => setEwalletPhone(e.target.value)}
                  placeholder="e.g. 082 554 9120"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm font-mono text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[46px]"
                />
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Recipient withdraws cash cardlessly at any FNB ATM using the generated PIN.
                </p>
              </div>
            )}

            {mode === 'buy' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBuyType('airtime');
                      setProvider('Vodacom');
                    }}
                    className={`rounded-xl py-2.5 text-xs font-semibold border transition-colors min-h-[42px] ${
                      buyType === 'airtime'
                        ? 'border-[#003B71] bg-[#003B71]/10 text-[#003B71] dark:border-[#7CC0FF] dark:text-[#7CC0FF]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Airtime & Data
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBuyType('electricity');
                      setProvider('Eskom Prepaid');
                      setMeterOrPhone('0412 8891 440');
                    }}
                    className={`rounded-xl py-2.5 text-xs font-semibold border transition-colors min-h-[42px] ${
                      buyType === 'electricity'
                        ? 'border-[#003B71] bg-[#003B71]/10 text-[#003B71] dark:border-[#7CC0FF] dark:text-[#7CC0FF]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Prepaid Electricity
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[44px]"
                  >
                    {(buyType === 'airtime'
                      ? ['Vodacom', 'MTN', 'Cell C', 'Telkom Mobile', 'FNB Connect']
                      : ['Eskom Prepaid', 'City Power JHB', 'City of Cape Town', 'Tshwane Power']
                    ).map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={meterOrPhone}
                    onChange={(e) => setMeterOrPhone(e.target.value)}
                    placeholder={buyType === 'electricity' ? 'Meter number' : 'Cellphone number'}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm font-mono text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>
            )}

            {mode === 'payshap' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  ShapID or Registered Cellphone
                </label>
                <input
                  type="text"
                  value={shapId}
                  onChange={(e) => setShapId(e.target.value)}
                  placeholder="e.g. name@fnb or 082 991 3340"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[46px]"
                />
              </div>
            )}

            {/* Amount & Quick Chips */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Amount ({CURRENCY_META[currency].symbol})
                </label>
                <div className="flex items-center gap-1.5">
                  {['100', '250', '500', '1000'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmountInput(preset)}
                      className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] font-mono font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      {CURRENCY_META[currency].symbol}
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                step="0.01"
                min="1"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-4 py-3 font-display text-2xl font-bold tabular-nums text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none"
              />
            </div>

            {(mode === 'pay' || mode === 'transfer' || mode === 'payshap') && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Reference (Optional)
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Statement reference"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[44px]"
                />
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white py-3.5 text-sm font-semibold shadow-sm active:scale-[0.99] transition-all min-h-[48px]"
            >
              Confirm &amp;{' '}
              {mode === 'pay'
                ? paySubMode === 'merchants'
                  ? `Pay ${selectedMerchant.name}`
                  : 'Pay'
                : mode === 'transfer'
                ? 'Transfer'
                : mode === 'ewallet'
                ? 'Send eWallet'
                : mode === 'buy'
                ? 'Buy Now'
                : 'Send PayShap'}{' '}
              {parsedAmountDisplay > 0 && `(${CURRENCY_META[currency].symbol} ${parsedAmountDisplay.toFixed(2)})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
