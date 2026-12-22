import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, MapPin, Phone, Star } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import type { Artisan, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/ui/Button';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { SeoHead, buildBreadcrumbSchema } from '../components/seo/SeoHead';

export function ArtisanStorePage() {
  const { id } = useParams<{ id: string }>();
  const [artisan, setArtisan] = useState<Artisan | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, localePath } = useLanguage();

  useEffect(() => {
    if (!id) return;
    apiRequest<{ artisan: Artisan; products: Product[] }>(`/api/artisans/${id}`)
      .then((res) => {
        setArtisan(res.artisan);
        setProducts(res.products);
      })
      .catch(() => setArtisan(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="h-72 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
      </div>
    );
  }

  if (!artisan) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <SeoHead
          title={`${t.notFound.title} — Artisan.tn`}
          description={t.notFound.desc}
          noindex
        />
        <h1 className="font-display text-2xl font-bold text-[#2B1810]">Atelier introuvable</h1>
        <Link to={localePath('/artisans')}>
          <Button>{t.artisans.title}</Button>
        </Link>
      </div>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artisan.tn';
  const storeUrl = `${origin}${localePath(`/artisans/${artisan.id}`)}`;
  const storeSchema = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: artisan.shopName,
    description: artisan.bio,
    url: storeUrl,
    image: artisan.avatar.startsWith('http') ? artisan.avatar : `${origin}${artisan.avatar}`,
    telephone: artisan.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: artisan.city,
      addressRegion: artisan.region,
      addressCountry: 'TN',
    },
    ...(artisan.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: artisan.rating.toFixed(1),
            reviewCount: artisan.reviewCount,
          },
        }
      : {}),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <SeoHead
        title={`${artisan.shopName} — ${artisan.city} | Artisan.tn`}
        description={`${artisan.specialty} — ${artisan.bio.slice(0, 130)}`}
        image={artisan.banner || artisan.avatar}
        structuredData={[
          storeSchema,
          buildBreadcrumbSchema([
            { name: t.nav.home, path: localePath('/') },
            { name: t.artisans.title, path: localePath('/artisans') },
            { name: artisan.shopName, path: localePath(`/artisans/${artisan.id}`) },
          ]),
        ]}
      />

      <Breadcrumb
        items={[
          { label: t.nav.home, to: '/' },
          { label: t.artisans.title, to: '/artisans' },
          { label: artisan.shopName },
        ]}
      />

      {/* Artisan Storefront Banner */}
      <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl overflow-hidden shadow-xs">
        <div className="h-44 sm:h-56 relative bg-[#5E1D16]">
          <img
            src={artisan.banner}
            alt={`${artisan.shopName} — ${artisan.specialty}`}
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2B1810]/70 to-transparent" />
        </div>

        <div className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            <img
              src={artisan.avatar}
              alt={artisan.ownerName}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-[#FFFDF9] shadow-md -mt-14 sm:-mt-16 relative z-10 bg-[#F4EBDD]"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1810]">
                  {artisan.shopName}
                </h1>
                {artisan.verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E6B45] bg-[#E8F3EC] px-2.5 py-0.5 rounded-full">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    {t.artisans.verified}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-[#9A3F23]">{artisan.specialty}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#6E564B] pt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#9A3F23]" />
                  {artisan.city}, {artisan.region}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#E29D26] text-[#E29D26]" />
                  {artisan.rating.toFixed(1)} ({artisan.reviewCount} {t.product.reviews})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#9A3F23]" />
                  {artisan.phone}
                </span>
              </div>
            </div>
          </div>
          <div className="text-sm text-[#4E382E] max-w-md leading-relaxed">
            {artisan.bio}
          </div>
        </div>
      </div>

      {/* Artisan Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#2B1810]">
            {t.artisans.creationsTitle} ({products.length})
          </h2>
          <Link to={localePath('/products')} className="text-xs font-semibold text-[#9A3F23] hover:underline">
            {t.artisans.allShopLink} →
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-10 text-center text-sm text-[#6E564B]">
            {t.artisans.emptyCreations}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
