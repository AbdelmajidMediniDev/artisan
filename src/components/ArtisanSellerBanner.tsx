import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ArtisanSellerBannerProps {
  compact?: boolean;
}

export function ArtisanSellerBanner({ compact = false }: ArtisanSellerBannerProps) {
  const { t, localePath, isRtl } = useLanguage();

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#E6D8C8] bg-gradient-to-r from-[#F6DFC7] via-[#F9E6D2] to-[#F5DAC0] flex items-stretch min-h-[210px] shadow-2xs">
      {/* Left Artisan Photo with Diagonal Edge */}
      <div
        className={`relative hidden sm:block shrink-0 overflow-hidden ${
          compact ? 'w-52 md:w-64' : 'w-64 md:w-80 lg:w-96'
        }`}
        style={{
          clipPath: 'polygon(0 0, 100% 0, 86% 100%, 0 100%)',
        }}
      >
        <img
          src="/src/assets/images/banner_artisan_potter_1796151329976.jpg"
          alt={t.hero.slides[1].alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#F6DFC7]/35"
          aria-hidden="true"
        />
      </div>

      {/* Centered Editorial Copy + CTA */}
      <div className="relative z-10 flex-1 px-6 sm:px-8 py-7 flex flex-col items-center justify-center text-center space-y-2.5">
        <p className="text-xs sm:text-sm font-semibold text-[#8B3A24]">
          {t.home.sellerEyebrow}
        </p>
        <h3 className="font-display text-xl sm:text-2xl md:text-[26px] font-bold text-[#2B1810] leading-tight text-balance">
          {t.home.sellerTitle}
        </h3>
        <p className="text-xs sm:text-sm text-[#4E382E] max-w-md">
          {t.home.sellerSub}
        </p>
        <div className="pt-2">
          <Link
            to={localePath('/register?role=seller')}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#8B3A24] hover:bg-[#6B2118] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
          >
            {t.home.sellerCta}
            <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          </Link>
        </div>
      </div>

      {/* Right Botanical Olive Leaf Accent SVG */}
      <svg
        viewBox="0 0 110 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="hidden md:block absolute right-1 bottom-0 h-36 w-24 text-[#D59C6F]/55 pointer-events-none select-none"
      >
        <path
          d="M92 156 C84 116, 70 74, 34 22"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M72 118 C52 112, 42 98, 44 88 C58 92, 68 104, 72 118 Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M78 102 C92 92, 98 78, 92 68 C80 76, 76 88, 78 102 Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M58 78 C40 72, 32 58, 36 48 C48 54, 56 64, 58 78 Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M64 62 C78 52, 84 40, 78 30 C68 38, 62 48, 64 62 Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M42 40 C28 34, 24 22, 28 14 C38 20, 42 28, 42 40 Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.18"
        />
      </svg>
    </div>
  );
}
