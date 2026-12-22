import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShoppingBag } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Button } from '../components/ui/Button';
import { SeoHead } from '../components/seo/SeoHead';

export function NotFoundPage() {
  const { t, localePath, isRtl } = useLanguage();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
      <SeoHead
        title={`404 — ${t.notFound.title} | Artisan.tn`}
        description={t.notFound.desc}
        noindex
      />
      <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-3xl p-8 sm:p-12 space-y-5 shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-[#F6E6DF] text-[#9A3F23] flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3F23]">
          {t.notFound.badge}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B1810]">
          {t.notFound.title}
        </h1>
        <p className="text-sm sm:text-base text-[#6E564B] max-w-md mx-auto leading-relaxed">
          {t.notFound.desc}
        </p>
        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
          <Link to={localePath('/')}>
            <Button pill>
              <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              {t.notFound.backHome}
            </Button>
          </Link>
          <Link to={localePath('/products')}>
            <Button variant="secondary" pill>
              <ShoppingBag className="w-4 h-4" />
              {t.notFound.browseShop}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
