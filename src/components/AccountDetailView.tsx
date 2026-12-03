import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Copy,
  Check,
  Download,
  Search,
  Send,
  ArrowLeftRight,
  X,
  FileText,
} from 'lucide-react';
import { BankAccount, CurrencyCode, Transaction, TransactMode } from '../types/banking';
import { formatMoney } from '../data/initialBankingData';
import { MerchantLogo, resolveMerchantId } from './MerchantLogo';
import { SwipeableTransactionRow } from './SwipeableTransactionRow';

interface AccountDetailViewProps {
  account: BankAccount;
  transactions: Transaction[];
  currency: CurrencyCode;
  hideBalances: boolean;
  onBack?: () => void;
  onOpenTransact: (mode: TransactMode, defaultAccountId?: string) => void;
  onDeleteTransaction: (txId: string) => void;
}

export const AccountDetailView: React.FC<AccountDetailViewProps> = ({
  account,
  transactions,
  currency,
  hideBalances,
  onBack,
  onOpenTransact,
  onDeleteTransaction,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'in' | 'out'>('all');
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const accountTransactions = useMemo(() => {
    return transactions
      .filter((tx) => tx.accountId === account.id)
      .filter((tx) => {
        if (directionFilter === 'in') return tx.amount > 0;
        if (directionFilter === 'out') return tx.amount < 0;
        return true;
      })
      .filter((tx) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          tx.title.toLowerCase().includes(q) ||
          tx.subtitle.toLowerCase().includes(q) ||
          tx.reference.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q)
        );
      });
  }, [transactions, account.id, directionFilter, searchQuery]);

  const handleCopyAccountNumber = () => {
    navigator.clipboard?.writeText(account.accountNumber);
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 1800);
  };

  const handleExportCsv = () => {
    const header = ['Date', 'Time', 'Description', 'Category', 'Reference', 'Amount (ZAR)', 'Status'];
    const rows = accountTransactions.map((t) => [
      t.displayDate,
      t.displayTime,
      `"${t.title.replace(/"/g, '""')}"`,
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
    link.setAttribute('download', `FNB_${account.shortName.replace(/\s+/g, '_')}_Statement.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 2200);
  };

  return (
    <div className="space-y-5">
      {/* Header Summary Card */}
      <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="lg:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                aria-label="Back to all accounts"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#0B1B2E] dark:text-white truncate">
                {account.name}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums">{account.accountNumber}</span>
                <span aria-hidden="true">·</span>
                <span>Branch {account.branchCode}</span>
                {account.interestRate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#003B71] dark:text-[#7CC0FF] font-medium">
                      {account.interestRate}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyAccountNumber}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[40px] shrink-0 whitespace-nowrap"
          >
            {copiedAcc ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#00529B] dark:text-[#7CC0FF]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy No.</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Available Balance</p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#0B1B2E] dark:text-white">
              {formatMoney(account.availableBalance, currency, hideBalances)}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {account.type === 'credit' ? 'Current Statement Balance' : 'Ledger Balance'}
            </p>
            <p className="mt-1 font-display text-lg font-semibold tabular-nums text-slate-700 dark:text-slate-300">
              {formatMoney(account.balance, currency, hideBalances)}
            </p>
          </div>
        </div>

        {/* Account Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenTransact('pay', account.id)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white px-4 py-2.5 text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
          >
            <Send className="h-4 w-4" />
            <span>Pay</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenTransact('transfer', account.id)}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#0B1B2E] dark:text-white px-4 py-2.5 text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>Transfer</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2.5 text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ml-auto"
          >
            {exportSuccess ? (
              <>
                <Check className="h-4 w-4 text-[#00529B] dark:text-[#7CC0FF]" />
                <span>Statement Downloaded</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Export CSV</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Transactions Card */}
      <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                Transaction History
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Swipe left on any row to delete
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
              {(['all', 'in', 'out'] as const).map((filterKey) => (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setDirectionFilter(filterKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[32px] ${
                    directionFilter === filterKey
                      ? 'bg-white dark:bg-[#1B2A3F] text-[#0B1B2E] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {filterKey === 'all' ? 'All' : filterKey === 'in' ? 'Money In' : 'Money Out'}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search merchant, reference, or category..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] pl-10 pr-4 py-2.5 text-sm text-[#0B1B2E] dark:text-white placeholder:text-slate-400 focus:border-[#003B71] focus:outline-none min-h-[44px]"
            />
          </div>
        </div>

        {/* Transaction List */}
        {accountTransactions.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <FileText className="h-8 w-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No matching transactions
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Try clearing your search or switching the filter above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {accountTransactions.map((tx) => {
              const isCredit = tx.amount > 0;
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
                  className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left min-h-[64px]"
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
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span>{tx.displayDate}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tx.category}</span>
                        {tx.cardLast4 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">••{tx.cardLast4}</span>
                          </>
                        )}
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
                      {tx.displayTime}
                    </p>
                  </div>
                </SwipeableTransactionRow>
              );
            })}
          </div>
        )}
      </div>

      {/* Transaction Receipt Modal / Bottom Sheet */}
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
              {selectedTx.cardLast4 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Card Used</dt>
                  <dd className="font-mono text-xs font-medium text-[#0B1B2E] dark:text-white">
                    •••• {selectedTx.cardLast4}
                  </dd>
                </div>
              )}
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
    </div>
  );
};
