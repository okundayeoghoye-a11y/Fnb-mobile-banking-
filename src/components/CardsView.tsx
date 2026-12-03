import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Globe,
  ShoppingBag,
  Wifi,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { BankCard, CurrencyCode } from '../types/banking';
import { BankCardVisual } from './BankCardVisual';
import { formatMoney } from '../data/initialBankingData';

interface CardsViewProps {
  cards: BankCard[];
  currency: CurrencyCode;
  hideBalances: boolean;
  onUpdateCard: (cardId: string, patch: Partial<BankCard>) => void;
  onCreateVirtualCard: () => void;
}

export const CardsView: React.FC<CardsViewProps> = ({
  cards,
  currency,
  hideBalances,
  onUpdateCard,
  onCreateVirtualCard,
}) => {
  const [selectedCardId, setSelectedCardId] = useState<string>(cards[0]?.id || '');
  const [showCardDetails, setShowCardDetails] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cvvSeconds, setCvvSeconds] = useState(45);

  const activeCard = cards.find((c) => c.id === selectedCardId) || cards[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setCvvSeconds((prev) => (prev <= 1 ? 60 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyNumber = (num: string) => {
    navigator.clipboard?.writeText(num);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!activeCard) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Card Carousel + Card Preview */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B1B2E] dark:text-white">
            My Cards ({cards.length})
          </h2>
          <button
            type="button"
            onClick={onCreateVirtualCard}
            className="flex items-center gap-1.5 rounded-xl bg-[#003B71]/10 text-[#003B71] dark:bg-[#00529B]/25 dark:text-[#7CC0FF] px-3 py-2 text-xs font-semibold hover:bg-[#003B71]/18 transition-colors min-h-[40px]"
          >
            <Plus className="h-4 w-4" />
            <span>New Virtual Card</span>
          </button>
        </div>

        {/* Card Selector Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {cards.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCardId(c.id);
                setShowCardDetails(false);
              }}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors min-h-[40px] whitespace-nowrap ${
                c.id === activeCard.id
                  ? 'bg-[#003B71] dark:bg-[#00529B] text-white border-transparent'
                  : 'bg-white dark:bg-[#111B29] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#003B71]/50'
              }`}
            >
              {c.label} · ••{c.last4}
            </button>
          ))}
        </div>

        {/* Visual Card */}
        <BankCardVisual
          card={activeCard}
          showDetails={showCardDetails}
          onCopyNumber={handleCopyNumber}
          copied={copied}
        />

        {/* Card Quick Controls */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setShowCardDetails((v) => !v)}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 py-3 px-4 text-sm font-semibold text-[#0B1B2E] dark:text-white hover:border-[#003B71]/50 transition-colors min-h-[48px]"
          >
            {showCardDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span>{showCardDetails ? 'Hide Details' : 'Show Details'}</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateCard(activeCard.id, { frozen: !activeCard.frozen })}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-3 px-4 text-sm font-semibold transition-colors min-h-[48px] ${
              activeCard.frozen
                ? 'bg-[#CE1126] text-white border-transparent hover:bg-[#AE0E20]'
                : 'bg-white dark:bg-[#111B29] border-slate-200/80 dark:border-slate-800 text-[#0B1B2E] dark:text-white hover:border-[#CE1126]/60'
            }`}
          >
            {activeCard.frozen ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            <span>{activeCard.frozen ? 'Unfreeze Card' : 'Freeze Card'}</span>
          </button>
        </div>

        {activeCard.cardType === 'Virtual Card' && (
          <div className="flex items-center justify-between rounded-2xl bg-[#003B71]/10 dark:bg-[#00529B]/20 px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-[#003B71] dark:text-[#7CC0FF] font-medium">
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Dynamic CVV rotates automatically</span>
            </div>
            <span className="font-mono font-bold tabular-nums text-[#0B1B2E] dark:text-white">
              00:{cvvSeconds.toString().padStart(2, '0')}
            </span>
          </div>
        )}
      </div>

      {/* Right Column: Security Permissions & Limits */}
      <div className="lg:col-span-7 space-y-5">
        <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
            Card Security &amp; Channels
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                    Online &amp; eCommerce Spend
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Allow card-not-present &amp; recurring subscriptions
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={activeCard.onlineEnabled}
                onClick={() =>
                  onUpdateCard(activeCard.id, { onlineEnabled: !activeCard.onlineEnabled })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  activeCard.onlineEnabled ? 'bg-[#003B71]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    activeCard.onlineEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                    International Purchases
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Foreign currency merchants &amp; travel usage
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={activeCard.internationalEnabled}
                onClick={() =>
                  onUpdateCard(activeCard.id, {
                    internationalEnabled: !activeCard.internationalEnabled,
                  })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  activeCard.internationalEnabled
                    ? 'bg-[#003B71]'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    activeCard.internationalEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <Wifi className="h-5 w-5 rotate-90" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0B1B2E] dark:text-white">
                    Contactless Tap &amp; Pay
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    NFC card terminals and digital wallet tap
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={activeCard.contactlessEnabled}
                onClick={() =>
                  onUpdateCard(activeCard.id, {
                    contactlessEnabled: !activeCard.contactlessEnabled,
                  })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  activeCard.contactlessEnabled
                    ? 'bg-[#003B71]'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    activeCard.contactlessEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Daily Spend Limits */}
        <div className="rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <h3 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
            Daily Transaction Limits
          </h3>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-slate-600 dark:text-slate-300">Card Purchases &amp; Online</span>
              <span className="font-mono font-bold tabular-nums text-[#0B1B2E] dark:text-white">
                {formatMoney(activeCard.posLimit, currency, hideBalances)}
              </span>
            </div>
            <input
              type="range"
              min={1000}
              max={activeCard.maxPosLimit}
              step={1000}
              value={activeCard.posLimit}
              onChange={(e) =>
                onUpdateCard(activeCard.id, { posLimit: Number(e.target.value) })
              }
              className="w-full accent-[#003B71] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
              <span>{formatMoney(1000, currency, false)}</span>
              <span>Max {formatMoney(activeCard.maxPosLimit, currency, false)}</span>
            </div>
          </div>

          {activeCard.maxAtmLimit > 0 && (
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-600 dark:text-slate-300">ATM Cash Withdrawal</span>
                <span className="font-mono font-bold tabular-nums text-[#0B1B2E] dark:text-white">
                  {formatMoney(activeCard.atmLimit, currency, hideBalances)}
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={activeCard.maxAtmLimit}
                step={500}
                value={activeCard.atmLimit}
                onChange={(e) =>
                  onUpdateCard(activeCard.id, { atmLimit: Number(e.target.value) })
                }
                className="w-full accent-[#003B71] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
                <span>{formatMoney(500, currency, false)}</span>
                <span>Max {formatMoney(activeCard.maxAtmLimit, currency, false)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
