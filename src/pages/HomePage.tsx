import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Gift,
  Headphones,
  Heart,
  Mail,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ArtisanSellerBanner } from '../components/ArtisanSellerBanner';
import { RosetteIcon } from '../components/ui/Logo';
import { SeoHead } from '../components/seo/SeoHead';

const HERO_IMAGES = [
  '/src/assets/images/hero_tunisian_artisan_1796151327549.jpg',
  '/src/assets/images/banner_artisan_potter_1796151329976.jpg',
  '/src/assets/images/product_berber_rug_1796151329269.jpg',
];

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const { notify } = useCart();
  const { lang, t, localePath, isRtl } = useLanguage();

  useEffect(() => {
    Promise.all([
      apiRequest<Category[]>('/api/categories'),
      apiRequest<Product[]>('/api/products?featured=true'),
    ])
      .then(([cats, prods]) => {
        setCategories(cats);
        setFeatured(prods.slice(0, 6));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmittingNews(true);
    try {
      await apiRequest('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      notify(t.home.newsletterSuccess);
      setEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur d’inscription', 'error');
    } finally {
      setSubmittingNews(false);
    }
  };

  const currentSlide = t.hero.slides[heroIndex] || t.hero.slides[0];
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artisan.tn';

  const seoMeta = {
    fr: {
      title: "Artisan.tn — L'artisanat tunisien en ligne | Poterie, Tapis, Bijoux",
      desc: 'Découvrez des créations uniques fabriquées à la main par des artisans tunisiens : poterie de Nabeul, tapis berbères de Kairouan, bijoux en argent de Djerba et vannerie.',
    },
    ar: {
      title: 'Artisan.tn — الصناعات التقليدية التونسية الأصيلة عبر الإنترنت',
      desc: 'اكتشفوا إبداعات يدوية فريدة من صنع أمهر الحرفيين التونسيين: فخار نابل، الزرابي القيروانية، مجوهرات جربة والمنتجات التقليدية الأصيلة.',
    },
    en: {
      title: 'Artisan.tn — Authentic Tunisian Handmade Crafts Marketplace',
      desc: 'Shop unique handcrafted Tunisian creations directly from verified artisans: Nabeul pottery, Kairouan Berber rugs, Djerba silver jewelry, and palm basketry.',
    },
  }[lang];

  const homeSchemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Artisan.tn',
      url: origin,
      logo: `${origin}/src/assets/images/hero_tunisian_artisan_1796151327549.jpg`,
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+216 71 100 200',
        contactType: 'customer service',
        availableLanguage: ['French', 'Arabic', 'English'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Artisan.tn',
      url: `${origin}${localePath('/')}`,
      inLanguage: lang,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}${localePath('/products')}?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  const trustIcons = [
    <Truck className="w-5 h-5" />,
    <ShieldCheck className="w-5 h-5" />,
    <Headphones className="w-5 h-5" />,
    <RotateCcw className="w-5 h-5" />,
    <Gift className="w-5 h-5" />,
  ];

  return (
    <div className="space-y-10 pb-14">
      <SeoHead
        title={seoMeta.title}
        description={seoMeta.desc}
        structuredData={homeSchemas}
      />

      {/* 1. HERO BANNER (3 photos with 0.1s transition) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <div className="relative rounded-2xl overflow-hidden border border-[#E6D8C8] shadow-sm min-h-[360px] sm:min-h-[420px] flex items-center bg-[#F4EBDD]">
          {HERO_IMAGES.map((src, idx) => (
            <img
              key={src}
              src={src}
              alt={t.hero.slides[idx]?.alt || currentSlide.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={idx === 0 ? 'high' : 'low'}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover object-right transition-opacity duration-100 ease-in-out ${
                idx === heroIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          ))}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#FAF5EE] via-[#FAF5EE]/92 sm:via-[#FAF5EE]/85 to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-xl px-6 sm:px-12 py-10 space-y-5">
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#2B1810] leading-[1.12] text-balance transition-opacity duration-100">
              {currentSlide.title}
            </h1>
            <p className="text-sm sm:text-base text-[#4E382E] leading-relaxed max-w-md transition-opacity duration-100">
              {currentSlide.subtitle}
            </p>
            <div className="pt-1">
              <Link
                to={localePath('/products')}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#8B3A24] hover:bg-[#6B2118] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                {t.hero.cta}
                <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#4E382E]">
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#9A3F23]" />
                {t.hero.handmade}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#9A3F23]" />
                {t.hero.tunisianCraft}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-[#9A3F23]" />
                {t.hero.supportArtisans}
              </span>
            </div>

            {/* Slide Indicators */}
            <div className="flex items-center gap-2 pt-2">
              {HERO_IMAGES.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-100 cursor-pointer ${
                    idx === heroIndex
                      ? 'w-7 bg-[#8B3A24]'
                      : 'w-2 bg-[#CBB6A1] hover:bg-[#9A3F23]/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. NOS CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2B1810] flex items-center gap-2.5">
            <RosetteIcon size={26} />
            {t.home.categoriesTitle}
          </h2>
          <Link
            to={localePath('/products')}
            className="text-xs sm:text-sm font-medium text-[#9A3F23] hover:text-[#5E1D16] inline-flex items-center gap-1 whitespace-nowrap"
          >
            {t.home.viewAllCategories}
            <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={localePath(`/products?category=${cat.slug}`)}
              className="group bg-[#FFFDF9] border border-[#E6D8C8] rounded-xl p-2 shadow-2xs hover:shadow-md hover:border-[#9A3F23]/50 transition-all text-center flex flex-col"
            >
              <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F4EBDD] mb-2">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="text-xs font-semibold text-[#2B1810] group-hover:text-[#9A3F23] truncate px-1 pb-0.5">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. PRODUITS POPULAIRES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2B1810] flex items-center gap-2.5">
            <RosetteIcon size={26} />
            {t.home.popularTitle}
          </h2>
          <Link
            to={localePath('/products')}
            className="text-xs sm:text-sm font-medium text-[#9A3F23] hover:text-[#5E1D16] inline-flex items-center gap-1 whitespace-nowrap"
          >
            {t.home.viewMoreProducts}
            <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-64 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {featured.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        )}
      </section>

      {/* 4. TRUST STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl px-6 py-5 shadow-2xs grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {t.home.trust.map((item, idx) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F6E6DF] text-[#8B3A24] flex items-center justify-center shrink-0">
                {trustIcons[idx]}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-[#2B1810]">{item.title}</p>
                <p className="text-[11px] text-[#6E564B]">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. ARTISAN CTA + NEWSLETTER SPLIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Seller CTA Banner */}
          <div className="lg:col-span-7">
            <ArtisanSellerBanner compact />
          </div>

          {/* Newsletter Card */}
          <div className="lg:col-span-5 rounded-2xl bg-[#5E1D16] text-white p-6 sm:p-8 flex flex-col justify-center items-center text-center space-y-4 shadow-sm">
            <Mail className="w-7 h-7 text-[#EBD8C5]" />
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold">
                {t.home.newsletterTitle}
              </h2>
              <p className="text-xs text-[#EBD8C5]/85">
                {t.home.newsletterSub}
              </p>
            </div>
            <form
              onSubmit={handleNewsletter}
              className="w-full max-w-sm flex items-center bg-white rounded-full p-1 ps-4"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.home.newsletterPlaceholder}
                aria-label={t.home.newsletterPlaceholder}
                className="flex-1 bg-transparent text-sm text-[#2B1810] placeholder:text-[#9A8579] focus:outline-none min-w-0"
              />
              <button
                type="submit"
                disabled={submittingNews}
                aria-label={t.home.newsletterTitle}
                className="w-9 h-9 rounded-full bg-[#8B3A24] hover:bg-[#6B2118] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                {submittingNews ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
