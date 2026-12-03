import React from 'react';
import { Lock, Wifi, Copy, Check } from 'lucide-react';
import { BankCard } from '../types/banking';
import { FnbCrestIcon } from './FnbBrandMark';

interface BankCardVisualProps {
  card: BankCard;
  showDetails: boolean;
  dynamicCvv?: string;
  onCopyNumber?: (num: string) => void;
  copied?: boolean;
  compact?: boolean;
}

export const BankCardVisual: React.FC<BankCardVisualProps> = ({
  card,
  showDetails,
  dynamicCvv,
  onCopyNumber,
  copied = false,
  compact = false,
}) => {
  const themeStyles: Record<BankCard['theme'], string> = {
    teal: 'bg-gradient-to-br from-[#00529B] via-[#003B71] to-[#002244] text-white',
    obsidian: 'bg-gradient-to-br from-[#1B2430] via-[#101720] to-[#070B10] text-white',
    virtual: 'bg-gradient-to-br from-[#003B71] via-[#13284A] to-[#6D0D1D] text-white',
  };

  const displayNumber = showDetails ? card.cardNumberFull : card.cardNumberMasked;
  const displayCvv = dynamicCvv || card.cvv;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl shadow-md select-none transition-transform duration-200 ${
        compact ? 'aspect-[1.65/1] p-4' : 'aspect-[1.586/1] p-5 sm:p-6'
      } ${themeStyles[card.theme]}`}
    >
      {/* Subtle geometric card mesh with FNB white & crimson ribbon */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 400 250"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <circle cx="340" cy="40" r="140" stroke="white" strokeOpacity="0.45" strokeWidth="1.5" />
        <circle cx="340" cy="40" r="100" stroke="white" strokeOpacity="0.35" strokeWidth="1" />
        <path d="M0 226C130 202 270 206 400 228V234C270 212 130 208 0 232V226Z" fill="#FFFFFF" fillOpacity="0.55" />
        <path d="M0 233C130 209 270 213 400 235V250H0V233Z" fill="#CE1126" fillOpacity="0.85" />
      </svg>

      {/* Top Row: FNB Brand + Card Type + Contactless */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FnbCrestIcon size={compact ? 24 : 28} />
          <div className="leading-tight">
            <p className="font-display text-xs font-bold tracking-wide text-white/95">
              {card.cardType}
            </p>
            <p className="text-[11px] text-white/70">First National Bank</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {card.contactlessEnabled && (
            <Wifi className="h-4 w-4 rotate-90 text-white/80" aria-label="Contactless enabled" />
          )}
          <span className="font-display text-sm font-extrabold tracking-wider text-white/90">
            {card.network}
          </span>
        </div>
      </div>

      {/* EMV Chip & Virtual Badge */}
      <div className="relative z-10 mt-4 sm:mt-5 flex items-center justify-between">
        {card.cardType === 'Virtual Card' ? (
          <div className="flex items-center gap-2 text-xs text-blue-100 font-medium">
            <span className="inline-block h-2 w-2 rounded-full bg-[#CE1126]" aria-hidden="true" />
            <span>Dynamic CVV Active</span>
          </div>
        ) : (
          <div
            className="h-7 w-10 rounded-md border border-amber-200/40 bg-gradient-to-br from-amber-200/80 via-amber-300/60 to-amber-500/70 shadow-inner"
            aria-hidden="true"
          />
        )}

        {showDetails && onCopyNumber && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCopyNumber(card.cardNumberFull.replace(/\s+/g, ''));
            }}
            className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm hover:bg-white/25 transition-colors min-h-[32px]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>

      {/* Card Number */}
      <div className="relative z-10 mt-4 sm:mt-6">
        <p className="font-mono text-base sm:text-lg font-medium tracking-[0.16em] tabular-nums text-white">
          {displayNumber}
        </p>
      </div>

      {/* Bottom Row: Holder, Expiry, CVV */}
      <div className="relative z-10 mt-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] text-white/65">Card Holder</p>
          <p className="truncate font-display text-xs sm:text-sm font-semibold tracking-wider text-white">
            {card.holderName}
          </p>
        </div>

        <div className="flex items-end gap-4 shrink-0">
          <div>
            <p className="text-[10px] text-white/65">Valid Thru</p>
            <p className="font-mono text-xs sm:text-sm font-medium tabular-nums text-white">
              {card.expiry}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-white/65">CVV</p>
            <p className="font-mono text-xs sm:text-sm font-medium tabular-nums text-white">
              {showDetails ? displayCvv : '•••'}
            </p>
          </div>
        </div>
      </div>

      {/* Frozen Overlay (Explicit icon + text label, never color alone) */}
      {card.frozen && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-sm text-white p-4 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 mb-2">
            <Lock className="h-5 w-5 text-white" />
          </div>
          <p className="font-display text-sm font-bold">Card Temporarily Frozen</p>
          <p className="text-xs text-slate-300 mt-0.5">All POS & online charges paused</p>
        </div>
      )}
    </div>
  );
};
