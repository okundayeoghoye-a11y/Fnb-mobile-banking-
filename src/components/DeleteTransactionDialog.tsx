import React from 'react';
import { ArrowDownLeft, ArrowUpRight, ShieldAlert, Trash2, X } from 'lucide-react';
import { BankAccount, CurrencyCode, Transaction } from '../types/banking';
import { formatMoney } from '../data/initialBankingData';
import { MerchantLogo, resolveMerchantId } from './MerchantLogo';

interface DeleteTransactionDialogProps {
  transaction: Transaction | null;
  account?: BankAccount;
  currency: CurrencyCode;
  hideBalances: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteTransactionDialog: React.FC<DeleteTransactionDialogProps> = ({
  transaction,
  account,
  currency,
  hideBalances,
  onCancel,
  onConfirm,
}) => {
  if (!transaction) return null;

  const isCredit = transaction.amount > 0;
  const merchantId = resolveMerchantId(transaction);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-tx-title"
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#111B29] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto -mt-2 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#CE1126]/10 text-[#CE1126] dark:bg-[#CE1126]/20 dark:text-[#FF7A88]">
              <Trash2 className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="delete-tx-title"
                className="font-display text-lg font-bold text-[#0B1B2E] dark:text-white"
              >
                Delete Transaction Entry
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Confirm removal from your history
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            aria-label="Close delete confirmation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Transaction Summary Preview */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1420] p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {merchantId ? (
                <MerchantLogo merchantId={merchantId} size="md" />
              ) : (
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    isCredit
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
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
                <p className="text-sm font-bold text-[#0B1B2E] dark:text-white truncate">
                  {transaction.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {account?.shortName || 'Account'} · {transaction.displayDate} ·{' '}
                  {transaction.displayTime}
                </p>
              </div>
            </div>

            <p
              className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                isCredit
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-[#0B1B2E] dark:text-white'
              }`}
            >
              {formatMoney(transaction.amount, currency, hideBalances, { showSign: true })}
            </p>
          </div>

          <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Reference</span>
            <span className="font-mono font-medium text-[#0B1B2E] dark:text-white">
              {transaction.reference}
            </span>
          </div>
        </div>

        {/* Balance Integrity Notice */}
        <div className="flex items-start gap-2.5 rounded-xl bg-[#003B71]/[0.06] dark:bg-[#00529B]/18 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#003B71] dark:text-[#7CC0FF] mt-0.5" />
          <span>
            This removes the record from your visible transaction history. Your FNB account
            balances will remain unchanged.
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-3 text-sm font-semibold text-[#0B1B2E] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[48px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#CE1126] hover:bg-[#AE0E20] text-white py-3 text-sm font-semibold shadow-sm active:scale-[0.99] transition-all min-h-[48px]"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Entry</span>
          </button>
        </div>
      </div>
    </div>
  );
};
