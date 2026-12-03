import React, { useState } from 'react';

export const FNB_LOGO_URL = '/assets/fnb-logo-cropped.png';

interface FnbBrandMarkProps {
  className?: string;
  size?: number;
}

export const FnbCrestIcon: React.FC<FnbBrandMarkProps> = ({ className = '', size = 34 }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden px-1.5 py-1 ${className}`}
      style={{ height: size }}
    >
      {imgError ? (
        <span className="font-display text-xs font-extrabold tracking-tight text-[#003B71] px-1">
          FNB
        </span>
      ) : (
        <img
          src={FNB_LOGO_URL}
          alt="First National Bank emblem"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-auto object-contain select-none"
        />
      )}
    </div>
  );
};

export const FnbWordmark: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
    <FnbCrestIcon size={compact ? 30 : 36} />
    <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#003B71] dark:text-white">
      <span className="sm:hidden">FNB</span>
      <span className="hidden sm:inline">First National Bank</span>
    </span>
  </div>
);
