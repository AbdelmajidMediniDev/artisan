import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, SlidersHorizontal, Star } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/ui/Button';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { SeoHead, buildBreadcrumbSchema } from '../components/seo/SeoHead';

type PriceRange = 'all' | '0-100' | '100-200' | '200+';

const isProductOnPromo = (p: Product) =>
  Boolean(p.isPromo || (p.originalPrice && p.originalPrice > p.price));

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const initialCat = searchParams.get('category');
  const queryParam = searchParams.get('q') || '';
  const promoOnly = searchParams.get('promo') === 'true';
  const favoritesOnlyParam = searchParams.get('favorites') === 'true';

  const [selectedCats, setSelectedCats] = useState<string[]>(initialCat ? [initialCat] : []);
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [sort, setSort] = useState<string>('newest');
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { favorites } = useCart();
  const { t, localePath } = useLanguage();
  const skipFacetResetRef = useRef(false);

  useEffect(() => {
    setPage(1);
    if (skipFacetResetRef.current) {
      skipFacetResetRef.current = false;
      return;
    }
    const cat = searchParams.get('category');
    setSelectedCats(cat ? [cat] : []);
    setPriceRange('all');
    setMinRating(0);
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      apiRequest<Product[]>('/api/products'),
      apiRequest<Category[]>('/api/categories'),
    ])
      .then(([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleCat = (slug: string) => {
    setPage(1);
    setSelectedCats((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  };

  const togglePromo = () => {
    skipFacetResetRef.current = true;
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (promoOnly) {
      next.delete('promo');
    } else {
      next.set('promo', 'true');
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    skipFacetResetRef.current = false;
    setSelectedCats([]);
    setPriceRange('all');
    setMinRating(0);
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const baseFiltered = useMemo(() => {
    let list = [...products];

    if (queryParam.trim()) {
      const q = queryParam.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.artisanName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (favoritesOnlyParam) {
      list = list.filter((p) => favorites.includes(p.id));
    }

    if (priceRange === '0-100') list = list.filter((p) => p.price <= 100);
    else if (priceRange === '100-200') list = list.filter((p) => p.price > 100 && p.price <= 200);
    else if (priceRange === '200+') list = list.filter((p) => p.price > 200);

    if (minRating > 0) {
      list = list.filter((p) => p.rating >= minRating);
    }

    return list;
  }, [products, queryParam, favoritesOnlyParam, favorites, priceRange, minRating]);

  const promoCount = useMemo(() => {
    return baseFiltered.filter(
      (p) =>
        isProductOnPromo(p) &&
        (selectedCats.length === 0 || selectedCats.includes(p.categorySlug))
    ).length;
  }, [baseFiltered, selectedCats]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of baseFiltered) {
      if (promoOnly && !isProductOnPromo(p)) continue;
      counts[p.categorySlug] = (counts[p.categorySlug] ?? 0) + 1;
    }
    return counts;
  }, [baseFiltered, promoOnly]);

  const filtered = useMemo(() => {
    let list = [...baseFiltered];

    if (promoOnly) {
      list = list.filter(isProductOnPromo);
    }

    if (selectedCats.length > 0) {
      list = list.filter((p) => selectedCats.includes(p.categorySlug));
    }

    switch (sort) {
      case 'price_asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        list.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return list;
  }, [baseFiltered, promoOnly, selectedCats, sort]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const filterSidebar = (
    <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-5 space-y-6 shadow-2xs">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-[#2B1810]">{t.shop.filters}</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-[#9A3F23] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          {t.shop.reset}
        </button>
      </div>

      {/* Promotions */}
      <div className="space-y-2 pb-4 border-b border-[#EFE4D6]">
        <label
          className={`flex items-center justify-between px-2.5 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
            promoOnly
              ? 'bg-[#F6E6DF] text-[#9A3F23]'
              : 'text-[#2B1810] hover:bg-[#FAF5EE] hover:text-[#9A3F23]'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={promoOnly}
              onChange={togglePromo}
              className="rounded border-[#CBB6A1] text-[#9A3F23] focus:ring-[#9A3F23]"
            />
            <span>{t.nav.promos}</span>
          </span>
          <span
            className={`text-xs tabular-nums ${
              promoOnly ? 'text-[#9A3F23]' : 'text-[#6E564B]'
            }`}
          >
            ({promoCount})
          </span>
        </label>
      </div>

      {/* Categories */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-[#4E382E] uppercase tracking-wide">
          {t.shop.category}
        </h3>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex items-center justify-between text-sm text-[#2B1810] cursor-pointer hover:text-[#9A3F23]"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedCats.includes(cat.slug)}
                  onChange={() => toggleCat(cat.slug)}
                  className="rounded border-[#CBB6A1] text-[#9A3F23] focus:ring-[#9A3F23]"
                />
                <span>{cat.name}</span>
              </span>
              <span className="text-xs text-[#6E564B] tabular-nums">
                ({categoryCounts[cat.slug] ?? 0})
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="space-y-2.5 pt-4 border-t border-[#EFE4D6]">
        <h3 className="text-xs font-semibold text-[#4E382E] uppercase tracking-wide">{t.shop.price}</h3>
        <div className="space-y-2 text-sm">
          {[
            { id: 'all', label: t.shop.allPrices },
            { id: '0-100', label: '0 DT – 100 DT' },
            { id: '100-200', label: '100 DT – 200 DT' },
            { id: '200+', label: '200 DT+' },
          ].map((opt) => (
            <label key={opt.id} className="flex items-center gap-2.5 cursor-pointer text-[#2B1810]">
              <input
                type="radio"
                name="priceRange"
                checked={priceRange === opt.id}
                onChange={() => {
                  setPriceRange(opt.id as PriceRange);
                  setPage(1);
                }}
                className="border-[#CBB6A1] text-[#9A3F23] focus:ring-[#9A3F23]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Note */}
      <div className="space-y-2.5 pt-4 border-t border-[#EFE4D6]">
        <h3 className="text-xs font-semibold text-[#4E382E] uppercase tracking-wide">{t.shop.rating}</h3>
        <div className="space-y-2">
          {[4, 3, 2].map((stars) => (
            <button
              key={stars}
              type="button"
              onClick={() => {
                setMinRating(minRating === stars ? 0 : stars);
                setPage(1);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                minRating === stars
                  ? 'bg-[#F6E6DF] text-[#9A3F23]'
                  : 'text-[#4E382E] hover:bg-[#FAF5EE]'
              }`}
            >
              <span className="flex items-center text-[#E29D26]">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i <= stars ? 'fill-[#E29D26] text-[#E29D26]' : 'text-[#DECBB8]'
                    }`}
                  />
                ))}
              </span>
              <span>({stars}+)</span>
            </button>
          ))}
        </div>
      </div>

      <Button variant="secondary" fullWidth size="sm" onClick={resetFilters}>
        {t.shop.reset}
      </Button>
    </div>
  );

  const activeCategoryName =
    selectedCats.length === 1
      ? categories.find((c) => c.slug === selectedCats[0])?.name || selectedCats[0]
      : '';
  const pageTitle = favoritesOnlyParam
    ? t.shop.favoritesTitle
    : promoOnly
    ? t.shop.promosTitle
    : activeCategoryName
    ? `${activeCategoryName} — ${t.shop.title}`
    : t.shop.title;
  const pageDescription = activeCategoryName
    ? `${activeCategoryName} — ${t.shop.subtitle} (Artisan.tn)`
    : `${t.shop.title} — ${t.shop.subtitle}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      <SeoHead
        title={`${pageTitle} — Artisan.tn`}
        description={pageDescription}
        noindex={favoritesOnlyParam}
        structuredData={buildBreadcrumbSchema([
          { name: t.nav.home, path: localePath('/') },
          { name: t.shop.title, path: localePath('/products') },
          ...(activeCategoryName
            ? [{ name: activeCategoryName, path: localePath(`/products?category=${selectedCats[0]}`) }]
            : promoOnly
            ? [{ name: t.shop.promosTitle, path: localePath('/products?promo=true') }]
            : []),
        ])}
      />

      <Breadcrumb
        items={[
          { label: t.nav.home, to: '/' },
          ...(activeCategoryName
            ? [{ label: t.shop.title, to: '/products' }, { label: activeCategoryName }]
            : [{ label: pageTitle }]),
        ]}
      />

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Mobile filter button */}
        <div className="w-full lg:hidden flex items-center justify-between">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setMobileFiltersOpen((v) => !v)}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {mobileFiltersOpen ? t.shop.hideFilters : t.shop.showFilters}
          </Button>
          <span className="text-xs text-[#6E564B] tabular-nums">
            {filtered.length} {t.shop.creationsCount}
          </span>
        </div>

        {/* Left Sidebar */}
        <aside
          className={`w-full lg:w-64 shrink-0 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          {filterSidebar}
        </aside>

        {/* Main Grid */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1810]">
                {pageTitle}
              </h1>
              <p className="text-sm text-[#6E564B] mt-0.5">
                {queryParam
                  ? `« ${queryParam} » (${filtered.length})`
                  : t.shop.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="sort-select" className="text-xs font-medium text-[#6E564B]">
                {t.shop.sortBy}
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-xl px-3 py-2 text-xs font-semibold text-[#2B1810] focus:outline-none focus:border-[#9A3F23]"
              >
                <option value="newest">{t.shop.sortNewest}</option>
                <option value="popular">{t.shop.sortPopular}</option>
                <option value="price_asc">{t.shop.sortPriceAsc}</option>
                <option value="price_desc">{t.shop.sortPriceDesc}</option>
                <option value="rating">{t.shop.sortRating}</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-72 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse"
                />
              ))}
            </div>
          ) : paginated.length === 0 ? (
            <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-12 text-center space-y-4">
              <p className="font-display text-lg font-semibold text-[#2B1810]">
                {t.shop.emptyTitle}
              </p>
              <p className="text-sm text-[#6E564B]">
                {t.shop.emptyDesc}
              </p>
              <Button onClick={resetFilters}>{t.shop.reset}</Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginated.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`w-9 h-9 rounded-xl text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                        safePage === p
                          ? 'bg-[#9A3F23] text-white'
                          : 'bg-[#FFFDF9] border border-[#E6D8C8] text-[#2B1810] hover:bg-[#F4EBDD]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
