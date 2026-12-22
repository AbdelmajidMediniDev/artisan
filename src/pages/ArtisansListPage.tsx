import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, MapPin, Star } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import type { Artisan } from '../types';
import { ArtisanSellerBanner } from '../components/ArtisanSellerBanner';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { SeoHead, buildBreadcrumbSchema } from '../components/seo/SeoHead';

export function ArtisansListPage() {
  const [artisans, setArtisans] = useState<(Artisan & { productCount?: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, localePath, isRtl } = useLanguage();

  useEffect(() => {
    apiRequest<(Artisan & { productCount?: number })[]>('/api/artisans')
      .then(setArtisans)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title={`${t.artisans.title} — Artisan.tn`}
        description={t.artisans.subtitle}
        structuredData={buildBreadcrumbSchema([
          { name: t.nav.home, path: localePath('/') },
          { name: t.artisans.title, path: localePath('/artisans') },
        ])}
      />

      <Breadcrumb
        items={[
          { label: t.nav.home, to: '/' },
          { label: t.artisans.title },
        ]}
      />

      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#2B1810]">{t.artisans.title}</h1>
        <p className="text-sm sm:text-base text-[#6E564B]">
          {t.artisans.subtitle}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-56 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {artisans.map((art) => (
            <Link
              key={art.id}
              to={localePath(`/artisans/${art.id}`)}
              className="group bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row gap-5"
            >
              <img
                src={art.avatar}
                alt={`${art.shopName} — ${art.city}`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-2xl object-cover shrink-0 border border-[#E6D8C8]"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#2B1810] group-hover:text-[#9A3F23] transition-colors truncate">
                    {art.shopName}
                  </h2>
                  {art.verified && <BadgeCheck className="w-5 h-5 text-[#1E6B45] shrink-0" />}
                </div>
                <p className="text-xs font-semibold text-[#9A3F23]">{art.specialty}</p>
                <p className="text-sm text-[#4E382E] line-clamp-2">{art.bio}</p>
                <div className="flex items-center justify-between pt-2 text-xs text-[#6E564B]">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#9A3F23]" />
                      {art.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-[#E29D26] text-[#E29D26]" />
                      {art.rating.toFixed(1)}
                    </span>
                  </div>
                  <span className="font-semibold text-[#9A3F23] inline-flex items-center gap-1">
                    {t.artisans.visitWorkshop}
                    <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <ArtisanSellerBanner />
    </div>
  );
}
