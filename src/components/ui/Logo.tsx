import React from 'react';

interface LogoProps {
  variant?: 'dark' | 'light';
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function RosetteIcon({
  size = 24,
  variant = 'dark',
  className = '',
}: {
  size?: number;
  variant?: 'dark' | 'light';
  className?: string;
}) {
  const isLight = variant === 'light';
  const strokeColor = isLight ? '#FAF5EE' : '#8B3A24';
  const fillCenter = isLight ? '#FAF5EE' : '#8B3A24';
  const innerCut = isLight ? '#5E1D16' : '#FAF5EE';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <g stroke={strokeColor} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={deg}
            d="M32 32 C25.5 22, 26 11.5, 32 6 C38 11.5, 38.5 22, 32 32 Z"
            transform={`rotate(${deg} 32 32)`}
            fill={isLight ? 'rgba(250,245,238,0.16)' : 'rgba(139,58,36,0.10)'}
          />
        ))}
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
          <path
            key={deg}
            d="M32 32 C28.5 24, 29 17.5, 32 13.5 C35 17.5, 35.5 24, 32 32 Z"
            transform={`rotate(${deg} 32 32)`}
            fill={fillCenter}
          />
        ))}
        <rect
          x="24.5"
          y="24.5"
          width="15"
          height="15"
          rx="2"
          transform="rotate(45 32 32)"
          fill={fillCenter}
        />
        <circle cx="32" cy="32" r="2.6" fill={innerCut} stroke="none" />
      </g>
    </svg>
  );
}

export function Logo({ variant = 'dark', showSubtitle = true, size = 'md' }: LogoProps) {
  const isLight = variant === 'light';
  const iconSize = size === 'sm' ? 30 : size === 'lg' ? 44 : 34;

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 select-none min-w-0">
      <RosetteIcon size={iconSize} variant={variant} />
      <div className="flex flex-col leading-none min-w-0">
        <span
          className={`font-brand whitespace-nowrap leading-[1.05] ${
            size === 'sm'
              ? 'text-[20px] sm:text-[22px]'
              : size === 'lg'
              ? 'text-[26px] sm:text-[30px]'
              : 'text-[21px] sm:text-[27px]'
          } ${isLight ? 'text-[#FAF5EE]' : 'text-[#5E1D16]'}`}
        >
          Artisan.tn
        </span>
        {showSubtitle && (
          <span
            className={`hidden min-[420px]:block text-[9.5px] sm:text-[10.5px] font-medium mt-0.5 whitespace-nowrap ${
              isLight ? 'text-[#EBD8C5]/85' : 'text-[#6E564B]'
            }`}
          >
            L&apos;artisanat tunisien en ligne
          </span>
        )}
      </div>
    </div>
  );
}

export function BrandName({
  tone = 'dark',
  className = '',
}: {
  tone?: 'dark' | 'light' | 'inherit';
  className?: string;
}) {
  const colorClass =
    tone === 'light'
      ? 'text-[#FAF5EE]'
      : tone === 'inherit'
      ? ''
      : 'text-[#5E1D16]';

  return (
    <span className={`font-brand font-normal tracking-normal ${colorClass} ${className}`}>
      Artisan.tn
    </span>
  );
}
