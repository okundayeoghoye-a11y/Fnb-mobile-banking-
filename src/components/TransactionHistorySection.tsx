import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Download,
  FileText,
  Search,
  X,
} from 'lucide-react';
import {
  BankAccount,
  CurrencyCode,
  Transaction,
  TransactionCategory,
} from '../types/banking';
import { formatMoney } from '../data/initialBankingData';
import { MerchantLogo, resolveMerchantId } from './MerchantLogo';
import { SwipeableTransactionRow } from './SwipeableTransactionRow';

interface TransactionHistorySectionProps {
  accounts: BankAccount[];
  transactions: Transaction[];
  currency: CurrencyCode;
  hideBalances: boolean;
  onBack?: () => void;
  onDeleteTransaction: (txId: string) => void;
}

const CATEGORY_OPTIONS: ('All' | TransactionCategory)[] = [
  'All',
  'Groceries',
  'Shopping',
  'Subscriptions',
  'Dining',
  'Utilities',
  'Transport',
  'Transfers',
  'Prepaid',
  'eWallet',
  'Salary',
  'Rewards',
];

export const TransactionHistorySection: React.FC<TransactionHistorySectionProps> = ({
  accounts,
  transactions,
  currency,
  hideBalances,
  onBack,
  onDeleteTransaction,
}) => {
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'in' | 'out'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | TransactionCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const accountLookup = useMemo(() => {
    const map: Record<string, BankAccount> = {};
    accounts.forEach((a) => {
      map[a.id] = a;
    });
    return map;
  }, [accounts]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime())
      .filter((tx) => accountFilter === 'all' || tx.accountId === accountFilter)
      .filter((tx) => {
        if (directionFilter === 'in') return tx.amount > 0;
        if (directionFilter === 'out') return tx.amount < 0;
        return true;
      })
      .filter((tx) => categoryFilter === 'All' || tx.category === categoryFilter)
      .filter((tx) => {
        if (!q) return true;
        const accName = accountLookup[tx.accountId]?.shortName.toLowerCase() || '';
        return (
          tx.title.toLowerCase().includes(q) ||
          tx.subtitle.toLowerCase().includes(q) ||
          tx.reference.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          accName.includes(q) ||
          (tx.merchantCity?.toLowerCase().includes(q) ?? false)
        );
      });
  }, [transactions, accountFilter, directionFilter, categoryFilter, searchQuery, accountLookup]);

  const summaryTotals = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    filteredTransactions.forEach((tx) => {
      if (tx.amount > 0) inflow += tx.amount;
      else outflow += Math.abs(tx.amount);
    });
    return {
      inflow,
      outflow,
      net: inflow - outflow,
    };
  }, [filteredTransactions]);

  const handleExportCsv = () => {
    const header = [
      'Date',
      'Time',
      'Account',
      'Description',
      'Details',
      'Category',
      'Reference',
      'Amount (ZAR)',
      'Status',
    ];
    const rows = filteredTransactions.map((t) => [
      t.displayDate,
      t.displayTime,
      `"${(accountLookup[t.accountId]?.shortName || 'Account').replace(/"/g, '""')}"`,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.subtitle.replace(/"/g, '""')}"`,
      t.category,
      t.reference,
      t.amount.toFixed(2),
      t.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'FNB_Transaction_History.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 2200);
  };

  return (
    <section aria-label="Transaction History" className="space-y-5">
      {/* Header & Cashflow Summary */}
      <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                aria-label="Back to accounts"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#0B1B2E] dark:text-white truncate">
                Transaction History
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {filteredTransactions.length} matching entries across{' '}
                {accountFilter === 'all'
                  ? `${accounts.length} FNB accounts`
                  : accountLookup[accountFilter]?.shortName || 'account'}{' '}
                · Swipe left to delete
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-3.5 py-2 text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap"
          >
            {exportSuccess ? (
              <>
                <Check className="h-4 w-4 text-[#00529B] dark:text-[#7CC0FF]" />
                <span>CSV Downloaded</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Export CSV</span>
              </>
            )}
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Money In</p>
            <p className="mt-1 font-display text-sm sm:text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              +{formatMoney(summaryTotals.inflow, currency, hideBalances)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Money Out</p>
            <p className="mt-1 font-display text-sm sm:text-lg font-bold tabular-nums text-[#CE1126] dark:text-[#FF7A88]">
              -{formatMoney(summaryTotals.outflow, currency, hideBalances)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Net Flow</p>
            <p className="mt-1 font-display text-sm sm:text-lg font-bold tabular-nums text-[#0B1B2E] dark:text-white">
              {formatMoney(summaryTotals.net, currency, hideBalances, { showSign: true })}
            </p>
          </div>
        </div>
      </div>

      {/* Filters & Chronological Ledger */}
      <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 space-y-3">
          {/* Account Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setAccountFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[34px] ${
                accountFilter === 'all'
                  ? 'bg-[#003B71] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              All Accounts
            </button>
            {accounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => setAccountFilter(acc.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[34px] ${
                  accountFilter === acc.id
                    ? 'bg-[#003B71] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {acc.shortName}
              </button>
            ))}
          </div>

          {/* Search + Direction + Category */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="relative sm:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search merchant, ref, city..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] pl-10 pr-3 py-2 text-sm text-[#0B1B2E] dark:text-white placeholder:text-slate-400 focus:border-[#003B71] focus:outline-none min-h-[42px]"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | TransactionCategory)}
                aria-label="Filter by category"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3 py-2 text-xs sm:text-sm font-medium text-[#0B1B2E] dark:text-white focus:border-[#003B71] focus:outline-none min-h-[42px]"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4 flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
              {(['all', 'in', 'out'] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setDirectionFilter(dir)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[34px] ${
                    directionFilter === dir
                      ? 'bg-white dark:bg-[#1B2A3F] text-[#0B1B2E] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {dir === 'all' ? 'All' : dir === 'in' ? 'In' : 'Out'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Transaction Rows */}
        {filteredTransactions.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <FileText className="h-8 w-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No transactions match your filters
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Reset the search, category, or account filter to see all activity.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredTransactions.map((tx) => {
              const isCredit = tx.amount > 0;
              const accShort = accountLookup[tx.accountId]?.shortName || 'Account';
              const merchantId = resolveMerchantId(tx);
              return (
                <SwipeableTransactionRow
                  key={tx.id}
                  onClick={() => setSelectedTx(tx)}
                  onDelete={() => {
                    if (selectedTx?.id === tx.id) setSelectedTx(null);
                    onDeleteTransaction(tx.id);
                  }}
                  deleteAriaLabel={`Delete ${tx.title}`}
                  className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left min-h-[68px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {merchantId ? (
                      <MerchantLogo merchantId={merchantId} size="md" />
                    ) : (
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          isCredit
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="h-5 w-5" />
                        ) : (
                          <ArrowUpRight className="h-5 w-5" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white truncate">
                        {tx.title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{accShort}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tx.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tx.displayDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        isCredit
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[#0B1B2E] dark:text-white'
                      }`}
                    >
                      {formatMoney(tx.amount, currency, hideBalances, { showSign: true })}
                    </p>
                    <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                      {tx.displayTime} · {tx.status}
                    </p>
                  </div>
                </SwipeableTransactionRow>
              );
            })}
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setSelectedTx(null)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#111B29] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {resolveMerchantId(selectedTx) && (
                  <MerchantLogo merchantId={resolveMerchantId(selectedTx)!} size="lg" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#003B71] dark:text-[#7CC0FF]">
                    Transaction Receipt
                  </p>
                  <h4 className="mt-1 font-display text-lg font-bold text-[#0B1B2E] dark:text-white truncate">
                    {selectedTx.title}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                aria-label="Close receipt"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-[#0B1420] p-4 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">Amount</p>
              <p
                className={`mt-1 font-display text-3xl font-bold tabular-nums ${
                  selectedTx.amount > 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[#0B1B2E] dark:text-white'
                }`}
              >
                {formatMoney(selectedTx.amount, currency, hideBalances, { showSign: true })}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {selectedTx.status} · {selectedTx.displayDate} at {selectedTx.displayTime}
              </p>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Account</dt>
                <dd className="font-medium text-[#0B1B2E] dark:text-white">
                  {accountLookup[selectedTx.accountId]?.name || 'FNB Account'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Details</dt>
                <dd className="font-medium text-[#0B1B2E] dark:text-white text-right">
                  {selectedTx.subtitle}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Reference</dt>
                <dd className="font-mono text-xs font-medium text-[#0B1B2E] dark:text-white">
                  {selectedTx.reference}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Category</dt>
                <dd className="font-medium text-[#0B1B2E] dark:text-white">
                  {selectedTx.category}
                </dd>
              </div>
              {selectedTx.tokenCode && (
                <div className="rounded-xl bg-[#003B71]/10 dark:bg-[#00529B]/20 p-3 flex items-center justify-between gap-3">
                  <dt className="text-xs font-semibold text-[#003B71] dark:text-[#7CC0FF]">
                    Voucher / Token
                  </dt>
                  <dd className="font-mono text-sm font-bold tracking-wider text-[#0B1B2E] dark:text-white">
                    {selectedTx.tokenCode}
                  </dd>
                </div>
              )}
            </dl>

            <button
              type="button"
              onClick={() => setSelectedTx(null)}
              className="mt-6 w-full rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white py-3 text-sm font-semibold transition-colors min-h-[48px]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
