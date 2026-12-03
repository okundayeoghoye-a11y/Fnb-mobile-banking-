import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Plus, Target, TrendingDown } from 'lucide-react';
import { CurrencyCode, SavingsGoal, Transaction } from '../types/banking';
import { formatMoney, formatRewardsPoints } from '../data/initialBankingData';

interface RewardsInsightsViewProps {
  rewardsBalance: number;
  rewardLevel: number;
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  currency: CurrencyCode;
  hideBalances: boolean;
  onRedeemRewards: (pointsCost: number, cashCreditZar: number, label: string) => void;
  onTopUpGoal: (goalId: string, amountZar: number) => void;
  onCreateGoal: (title: string, targetAmountZar: number) => void;
}

export const RewardsInsightsView: React.FC<RewardsInsightsViewProps> = ({
  rewardsBalance,
  rewardLevel,
  transactions,
  savingsGoals,
  currency,
  hideBalances,
  onRedeemRewards,
  onTopUpGoal,
  onCreateGoal,
}) => {
  const [redeemNotice, setRedeemNotice] = useState('');
  const [showNewGoalForm, setShowNewGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('15000');

  const spendBreakdown = useMemo(() => {
    const totals: Record<string, number> = {};
    let totalSpend = 0;

    transactions.forEach((tx) => {
      if (tx.amount < 0) {
        const abs = Math.abs(tx.amount);
        totals[tx.category] = (totals[tx.category] || 0) + abs;
        totalSpend += abs;
      }
    });

    const palette: Record<string, string> = {
      Groceries: 'bg-[#003B71]',
      Shopping: 'bg-[#1D4ED8]',
      Subscriptions: 'bg-[#CE1126]',
      Utilities: 'bg-[#00529B]',
      Transport: 'bg-slate-700',
      Dining: 'bg-rose-500',
      Transfers: 'bg-slate-500',
      Prepaid: 'bg-blue-400',
      eWallet: 'bg-red-400',
    };

    const rows = Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => ({
        category,
        amount,
        percent: totalSpend > 0 ? Math.round((amount / totalSpend) * 100) : 0,
        barColor: palette[category] || 'bg-slate-500',
      }));

    return { rows, totalSpend };
  }, [transactions]);

  const handleRedeem = (points: number, cashBase: number, label: string) => {
    if (rewardsBalance < points) return;
    onRedeemRewards(points, cashBase, label);
    setRedeemNotice(`${label} redeemed (${formatRewardsPoints(points, false)})`);
    setTimeout(() => setRedeemNotice(''), 3000);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = parseFloat(goalTarget);
    if (!goalTitle.trim() || !targetNum || targetNum <= 0) return;
    onCreateGoal(goalTitle.trim(), targetNum);
    setGoalTitle('');
    setGoalTarget('15000');
    setShowNewGoalForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Cash Back Rewards */}
      <div className="lg:col-span-5 space-y-5">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#003B71] via-[#002D5A] to-[#001D3D] text-white p-6 shadow-md">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-white via-[#CE1126] to-[#CE1126]" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-blue-100">FNB Cash Back Rewards</p>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">
                {formatRewardsPoints(rewardsBalance, hideBalances)}
              </p>
              <p className="mt-1 text-xs text-blue-100/90 tabular-nums">
                Cash Value ≈ {formatMoney((rewardsBalance * 0.01) / 0.055, currency, hideBalances)}
              </p>
            </div>
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold">
                <Award className="h-4 w-4 text-[#FF6B7B]" />
                <span>Tier {rewardLevel}</span>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs text-blue-100 mb-1.5">
              <span>Progress to Premier Tier 5</span>
              <span className="font-mono tabular-nums">82%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
              <div className="h-full w-[82%] rounded-full bg-[#CE1126]" />
            </div>
          </div>
        </div>

        {/* Redeem Rewards Actions */}
        <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
            Redeem Rewards
          </h3>

          {redeemNotice && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{redeemNotice}</span>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5">
              <div>
                <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                  Transfer to Savings Pocket
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Convert 2,500 pts into {formatMoney(25 / 0.055, currency, false)} cash
                </p>
              </div>
              <button
                type="button"
                disabled={rewardsBalance < 2500}
                onClick={() => handleRedeem(2500, 25 / 0.055, 'Savings Cash Conversion')}
                className="shrink-0 rounded-xl bg-[#003B71] hover:bg-[#002D5A] disabled:opacity-40 text-white px-3.5 py-2 text-xs font-semibold min-h-[40px]"
              >
                Convert
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5">
              <div>
                <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                  Shell Gas &amp; Travel Credit
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Redeem 1,500 pts for {formatMoney(15 / 0.055, currency, false)} fuel credit
                </p>
              </div>
              <button
                type="button"
                disabled={rewardsBalance < 1500}
                onClick={() => handleRedeem(1500, 0, 'Shell $15 Fuel Credit')}
                className="shrink-0 rounded-xl bg-[#CE1126] hover:bg-[#AE0E20] disabled:opacity-40 text-white px-3.5 py-2 text-xs font-semibold min-h-[40px]"
              >
                Claim
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Spend Insights & Savings Goals */}
      <div className="lg:col-span-7 space-y-5">
        <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                Spending Insights Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Outflow · {formatMoney(spendBreakdown.totalSpend, currency, hideBalances)}
              </p>
            </div>
            <TrendingDown className="h-5 w-5 text-[#003B71] dark:text-[#7CC0FF]" />
          </div>

          <div className="space-y-3.5">
            {spendBreakdown.rows.map((row) => (
              <div key={row.category}>
                <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                  <span className="font-medium text-[#0B1B2E] dark:text-slate-200">
                    {row.category}
                  </span>
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span className="text-slate-400 text-xs">{row.percent}%</span>
                    <span className="font-semibold text-[#0B1B2E] dark:text-white">
                      {formatMoney(row.amount, currency, hideBalances)}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.barColor}`}
                    style={{ width: `${Math.max(4, row.percent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Savings Goals */}
        <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-[#CE1126]" />
              <h3 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                Savings Goals
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowNewGoalForm((v) => !v)}
              className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-[#0B1B2E] dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 min-h-[38px]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Goal</span>
            </button>
          </div>

          {showNewGoalForm && (
            <form
              onSubmit={handleAddGoal}
              className="rounded-xl bg-slate-50 dark:bg-[#0B1420] p-3.5 flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Goal name (e.g. Home Deposit)"
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B29] px-3 py-2 text-sm text-[#0B1B2E] dark:text-white min-h-[42px]"
              />
              <input
                type="number"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                placeholder="Target"
                className="w-full sm:w-32 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B29] px-3 py-2 text-sm font-mono text-[#0B1B2E] dark:text-white min-h-[42px]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#003B71] text-white px-4 py-2 text-xs font-semibold min-h-[42px]"
              >
                Create
              </button>
            </form>
          )}

          <div className="space-y-3">
            {savingsGoals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              return (
                <div
                  key={goal.id}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                        {goal.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Target {goal.targetDate} · Auto-save{' '}
                        {formatMoney(goal.monthlyAutoSave, currency, hideBalances)}/mo
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onTopUpGoal(goal.id, 50 / 0.055)}
                      className="shrink-0 rounded-lg bg-[#003B71]/10 text-[#003B71] dark:bg-[#00529B]/25 dark:text-[#7CC0FF] px-3 py-1.5 text-xs font-semibold hover:bg-[#003B71]/18 min-h-[36px]"
                    >
                      + {formatMoney(50 / 0.055, currency, false)}
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono tabular-nums mb-1">
                      <span className="font-semibold text-[#0B1B2E] dark:text-white">
                        {formatMoney(goal.currentAmount, currency, hideBalances)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {pct}% of {formatMoney(goal.targetAmount, currency, hideBalances)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#003B71]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
