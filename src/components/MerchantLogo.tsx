import React, { useId } from 'react';

interface MerchantLogoProps {
  merchantId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function resolveMerchantId(tx: {
  merchantId?: string;
  title: string;
  subtitle?: string;
}): string | undefined {
  if (tx.merchantId) return tx.merchantId;

  const title = tx.title.toLowerCase();
  const subtitle = (tx.subtitle || '').toLowerCase();

  if (title.includes('prime pay') || title.includes('amazon prime')) return 'mer-primepay';
  if (title.includes('amazon')) return 'mer-amazon';
  if (title.includes('netflix')) return 'mer-netflix';
  if (title.includes('spotify')) return 'mer-spotify';
  if (title.includes('checkers')) return 'mer-checkers';
  if (title.includes('pick n pay')) return 'mer-picknpay';
  if (title.includes('takealot')) return 'mer-takealot';
  if (title.includes('dstv') || title.includes('showmax')) return 'mer-dstv';
  if (title.includes('apple services') || title.includes('icloud') || title.includes('app store')) {
    return 'mer-apple';
  }
  if (title.includes('uber eats')) return 'mer-ubereats';
  if (title.includes('groceries') || title.includes('woolworths food')) return 'mer-groceries';
  if (
    title.includes('municipal') ||
    title.includes('city of johannesburg') ||
    subtitle.includes('municipal')
  ) {
    return 'mer-municipal';
  }

  return undefined;
}

const SIZE_CLASSES: Record<NonNullable<MerchantLogoProps['size']>, string> = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-xl',
  lg: 'h-12 w-12 rounded-2xl',
};

export const MerchantLogo: React.FC<MerchantLogoProps> = ({
  merchantId,
  size = 'md',
  className = '',
}) => {
  const uid = useId();
  const primeGradId = `prime-grad-${uid}`;
  const dstvGradId = `dstv-grad-${uid}`;
  const boxClass = `${SIZE_CLASSES[size]} shrink-0 overflow-hidden shadow-2xs ring-1 ring-black/8 dark:ring-white/12 select-none ${className}`;

  switch (merchantId) {
    case 'mer-amazon':
      return (
        <div className={`${boxClass} bg-white`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#FFFFFF" />
            {/* Bold Amazon 'a' */}
            <text
              x="20"
              y="22.5"
              textAnchor="middle"
              fill="#111827"
              fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
              fontWeight="800"
              fontSize="19"
            >
              a
            </text>
            {/* Iconic Orange Smile Arrow */}
            <path
              d="M9 26.2C14.8 30.8 23.6 31.1 29.8 27"
              stroke="#FF9900"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M27.4 25.3L31.1 26.5L29.6 30.1"
              stroke="#FF9900"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    case 'mer-primepay':
      return (
        <div className={`${boxClass} bg-[#00A8E1]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={primeGradId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00A8E1" />
                <stop offset="1" stopColor="#0066B2" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill={`url(#${primeGradId})`} />
            <text
              x="20"
              y="21"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
              fontWeight="800"
              fontSize="10.2"
              letterSpacing="-0.2"
            >
              prime
            </text>
            <path
              d="M10 25.5C15.5 29.4 23.8 29.6 29.6 25.9"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M27.5 24.4L30.8 25.4L29.5 28.6"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    case 'mer-netflix':
      return (
        <div className={`${boxClass} bg-[#141414]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#141414" />
            {/* Left vertical ribbon */}
            <path d="M12.5 8H17.3V32L12.5 31.2V8Z" fill="#B20710" />
            {/* Right vertical ribbon */}
            <path d="M22.7 8H27.5V31.2L22.7 32V8Z" fill="#B20710" />
            {/* Center diagonal folded ribbon */}
            <path d="M12.5 8H17.3L27.5 31.2L22.7 32L12.5 8Z" fill="#E50914" />
          </svg>
        </div>
      );

    case 'mer-spotify':
      return (
        <div className={`${boxClass} bg-[#1DB954]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#1DB954" />
            <path
              d="M10.5 16.4C16.8 14.5 24.6 15 29.8 17.8"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M12.1 21.4C17.3 19.9 23.6 20.3 28 22.7"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M13.6 26.2C17.8 25.1 22.5 25.4 26 27.3"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case 'mer-checkers':
      return (
        <div className={`${boxClass} bg-[#009CA6]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#009CA6" />
            {/* Stopwatch red accent ring */}
            <circle cx="20" cy="21" r="12.5" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="2" />
            <path
              d="M20 8.5A12.5 12.5 0 0 1 32 18"
              stroke="#E31837"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <rect x="17" y="5.5" width="6" height="2.2" rx="1" fill="#FFFFFF" />
            <text
              x="20"
              y="25.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
              fontWeight="800"
              fontSize="13.5"
              letterSpacing="-0.5"
            >
              60
            </text>
          </svg>
        </div>
      );

    case 'mer-picknpay':
      return (
        <div className={`${boxClass} bg-white`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#FFFFFF" />
            <rect x="0" y="0" width="40" height="5" fill="#003B71" />
            <rect x="0" y="35" width="40" height="5" fill="#E40046" />
            <text
              x="20"
              y="24.5"
              textAnchor="middle"
              fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
              fontWeight="800"
              fontSize="12.5"
              letterSpacing="-0.4"
            >
              <tspan fill="#003B71">P</tspan>
              <tspan fill="#E40046">n</tspan>
              <tspan fill="#003B71">P</tspan>
            </text>
          </svg>
        </div>
      );

    case 'mer-takealot':
      return (
        <div className={`${boxClass} bg-[#0B79BF]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#0B79BF" />
            <text
              x="16.5"
              y="26.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
              fontWeight="800"
              fontSize="21"
            >
              t
            </text>
            <circle cx="27.5" cy="23" r="4.2" fill="#FFFFFF" />
            <circle cx="27.5" cy="23" r="1.7" fill="#0B79BF" />
          </svg>
        </div>
      );

    case 'mer-dstv':
      return (
        <div className={`${boxClass} bg-[#0077C8]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={dstvGradId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00A4E4" />
                <stop offset="1" stopColor="#004C97" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill={`url(#${dstvGradId})`} />
            <path
              d="M8 14C14.5 9.5 25.5 9.5 32 14"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <text
              x="20"
              y="24"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
              fontWeight="800"
              fontSize="11.5"
              letterSpacing="-0.3"
            >
              DStv
            </text>
          </svg>
        </div>
      );

    case 'mer-apple':
      return (
        <div className={`${boxClass} bg-[#111827]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#111827" />
            {/* Leaf */}
            <path
              d="M22.8 9.2C23.8 10.6 23.6 12.7 22.3 14.1C21.1 15.3 19.3 15.5 18.6 15.4C18.5 13.9 19.2 12.1 20.3 10.9C21.1 10 22.1 9.5 22.8 9.2Z"
              fill="#FFFFFF"
            />
            {/* Apple Silhouette */}
            <path
              d="M27.9 21.8C27.9 19.3 29.9 18 30 17.9C28.8 16.2 27 16 26.3 15.9C24.8 15.7 23.3 16.8 22.5 16.8C21.7 16.8 20.5 15.9 19.2 15.9C17.5 15.9 16 16.9 15.1 18.4C13.3 21.4 14.6 25.9 16.4 28.4C17.3 29.6 18.3 31 19.7 30.9C21 30.8 21.6 30.1 23.2 30.1C24.8 30.1 25.3 30.9 26.7 30.9C28.1 30.9 29 29.6 29.9 28.4C30.9 27 31.3 25.6 31.3 25.5C31.3 25.5 27.9 24.2 27.9 21.8Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      );

    case 'mer-ubereats':
      return (
        <div className={`${boxClass} bg-[#142328]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#142328" />
            <text
              x="20"
              y="18.2"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
              fontWeight="700"
              fontSize="9.8"
            >
              Uber
            </text>
            <text
              x="20"
              y="28.8"
              textAnchor="middle"
              fill="#06C167"
              fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
              fontWeight="800"
              fontSize="10.2"
            >
              Eats
            </text>
          </svg>
        </div>
      );

    case 'mer-groceries':
      return (
        <div className={`${boxClass} bg-[#111827]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#111827" />
            {/* Fresh grocery basket + Woolworths-inspired crisp W emblem */}
            <path
              d="M11 16H29L27.2 28.5C27 29.6 26 30.5 24.8 30.5H15.2C14 30.5 13 29.6 12.8 28.5L11 16Z"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M15.5 16V13.5C15.5 11 17.5 9 20 9C22.5 9 24.5 11 24.5 13.5V16"
              stroke="#10B981"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M16 20.5L18 26L20 21.5L22 26L24 20.5"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );

    default:
      // Municipal & Fibre Bills
      return (
        <div className={`${boxClass} bg-[#003B71]`} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full" fill="none">
            <rect width="40" height="40" fill="#003B71" />
            {/* Civic building + energy bolt */}
            <path
              d="M10 30H30M12 30V18L20 12L28 18V30"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M21 17.5L17.5 23H20.5L19.5 27.5L23.5 21.5H20.2L21 17.5Z"
              fill="#FBBF24"
            />
          </svg>
        </div>
      );
  }
};
