import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  MapPin,
  Minus,
  Plus,
  Share2,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import type { Artisan, Product } from '../types';
import { Button } from '../components/ui/Button';
import { ProductCard } from '../components/ProductCard';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { SeoHead, buildBreadcrumbSchema } from '../components/seo/SeoHead';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [artisan, setArtisan] = useState<Artisan | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<'description' | 'reviews' | 'shipping'>('description');
  const [loading, setLoading] = useState(true);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const { isAuthenticated } = useAuth();
  const { addToCart, toggleFavorite, isFavorite, notify } = useCart();
  const { t, localePath, isRtl } = useLanguage();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setActiveImage(0);
    setQuantity(1);
    apiRequest<{ product: Product; artisan: Artisan; related: Product[] }>(`/api/products/${id}`)
      .then((res) => {
        setProduct(res.product);
        setArtisan(res.artisan);
        setRelated(res.related);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Lien du produit copié !', 'info');
    } catch {
      notify('Lien prêt à être partagé', 'info');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await apiRequest<{ product: Product }>(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      setProduct(res.product);
      setReviewComment('');
      notify('Votre avis a été publié !');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur lors de la publication', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-96 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <SeoHead
          title={`${t.notFound.title} — Artisan.tn`}
          description={t.notFound.desc}
          noindex
        />
        <h1 className="font-display text-2xl font-bold text-[#2B1810]">Produit introuvable</h1>
        <Link to={localePath('/products')}>
          <Button>{t.shop.title}</Button>
        </Link>
      </div>
    );
  }

  const fav = isFavorite(product.id);
  const images = product.images.length > 0 ? product.images : ['/src/assets/images/product_blue_vase_1796151328222.jpg'];
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artisan.tn';
  const productUrl = `${origin}${localePath(`/products/${product.id}`)}`;
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: images.map((img) => (img.startsWith('http') ? img : `${origin}${img}`)),
    sku: product.id,
    category: product.category,
    brand: {
      '@type': 'Brand',
      name: artisan?.shopName || product.artisanName || 'Artisan.tn',
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'TND',
      price: product.price,
      availability:
        product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating.toFixed(1),
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <SeoHead
        title={`${product.name} — ${product.category} | Artisan.tn`}
        description={product.description.slice(0, 155)}
        image={images[0]}
        type="product"
        structuredData={[
          productSchema,
          buildBreadcrumbSchema([
            { name: t.nav.home, path: localePath('/') },
            { name: product.category, path: localePath(`/products?category=${product.categorySlug}`) },
            { name: product.name, path: localePath(`/products/${product.id}`) },
          ]),
        ]}
      />

      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: t.nav.home, to: '/' },
          { label: product.category, to: `/products?category=${product.categorySlug}` },
          { label: product.name },
        ]}
      />

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4">
          {images.length > 1 && (
            <div className="flex sm:flex-col gap-3 shrink-0">
              {images.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#F4EBDD] ${
                    activeImage === idx
                      ? 'border-[#9A3F23] shadow-sm'
                      : 'border-[#E6D8C8] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.name} — ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="relative flex-1 aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden border border-[#E6D8C8] bg-[#FFFDF9] shadow-xs">
            <img
              src={images[activeImage]}
              alt={`${product.name} — ${product.category}`}
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => toggleFavorite(product.id, product.name)}
              aria-label="Ajouter aux favoris"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 border border-[#E6D8C8] shadow-sm flex items-center justify-center cursor-pointer"
            >
              <Heart
                className={`w-5 h-5 ${fav ? 'fill-[#9A3F23] text-[#9A3F23]' : 'text-[#6E564B]'}`}
              />
            </button>
          </div>
        </div>

        {/* Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#2B1810]">
              {product.name}
            </h1>
            <div className="flex items-center gap-2 text-sm text-[#6E564B]">
              <div className="flex items-center text-[#E29D26]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(product.rating)
                        ? 'fill-[#E29D26] text-[#E29D26]'
                        : 'text-[#DECBB8]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-[#2B1810] tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="tabular-nums">({product.reviewCount} {t.product.reviews})</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-[#9A3F23] tabular-nums">
              {product.price} DT
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-base text-[#9A8579] line-through tabular-nums">
                {product.originalPrice} DT
              </span>
            )}
            <span
              className={`text-xs font-semibold ${
                product.stock > 0 ? 'text-[#1E6B45]' : 'text-[#8E2222]'
              }`}
            >
              {product.stock > 0
                ? `${t.product.inStock} (${product.stock} ${t.product.available})`
                : t.product.outOfStock}
            </span>
          </div>

          <p className="text-sm sm:text-base text-[#4E382E] leading-relaxed">
            {product.description}
          </p>

          {/* Quantity + Add to cart */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center bg-[#FFFDF9] border border-[#E6D8C8] rounded-xl h-11">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuer la quantité"
                className="px-3.5 h-full text-[#4E382E] hover:text-[#2B1810] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                aria-label="Augmenter la quantité"
                className="px-3.5 h-full text-[#4E382E] hover:text-[#2B1810] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <Button
              size="lg"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, quantity)}
              className="flex-1 min-w-[200px]"
            >
              <ShoppingCart className="w-4 h-4" />
              {product.stock > 0 ? t.product.addToCart : t.product.outOfStock}
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => toggleFavorite(product.id, product.name)}
            >
              <Heart className={`w-4 h-4 ${fav ? 'fill-[#9A3F23] text-[#9A3F23]' : ''}`} />
              {fav ? 'Dans vos favoris' : 'Ajouter aux favoris'}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleShare} aria-label="Partager">
              <Share2 className="w-4 h-4" />
            </Button>
          </div>

          {/* Artisan Storefront Card */}
          {artisan && (
            <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={artisan.avatar}
                  alt={artisan.shopName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-[#E6D8C8] shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2B1810] truncate">
                    {t.product.byArtisan} {artisan.shopName}
                  </p>
                  <p className="text-xs text-[#6E564B] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#9A3F23]" />
                    {artisan.city}, {artisan.region}
                  </p>
                </div>
              </div>
              <Link
                to={localePath(`/artisans/${artisan.id}`)}
                className="text-xs font-semibold text-[#9A3F23] hover:text-[#5E1D16] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                {t.product.viewShop}
                <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Tabs Section */}
      <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl overflow-hidden">
        <div className="flex border-b border-[#E6D8C8] bg-[#FAF5EE] px-4 sm:px-6 gap-6 overflow-x-auto">
          {[
            { id: 'description', label: 'Description' },
            { id: 'reviews', label: `Avis (${product.reviewCount})` },
            { id: 'shipping', label: 'Livraison' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                tab === t.id
                  ? 'border-[#9A3F23] text-[#9A3F23]'
                  : 'border-transparent text-[#6E564B] hover:text-[#2B1810]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === 'description' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <p className="text-sm text-[#4E382E] leading-relaxed">{product.description}</p>
                <ul className="space-y-2 pt-2 text-sm text-[#2B1810]">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#1E6B45]" />
                    100% fait main
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#1E6B45]" />
                    Matériaux naturels
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#1E6B45]" />
                    Fabrication tunisienne authentique
                  </li>
                </ul>
              </div>
              <div className="bg-[#FAF5EE] rounded-xl p-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6E564B]">Origine</span>
                  <span className="font-semibold text-[#2B1810]">{product.origin}</span>
                </div>
                {product.dimensions && (
                  <div className="flex justify-between">
                    <span className="text-[#6E564B]">Dimensions</span>
                    <span className="font-semibold text-[#2B1810]">{product.dimensions}</span>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <span className="text-[#6E564B]">Matériaux</span>
                  <span className="font-semibold text-[#2B1810] text-right">
                    {product.materials.join(' · ')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-6">
              {product.reviews.length === 0 ? (
                <p className="text-sm text-[#6E564B]">
                  Soyez le premier à donner votre avis sur cette création.
                </p>
              ) : (
                <div className="space-y-4">
                  {product.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl bg-[#FAF5EE] border border-[#EFE4D6] space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#2B1810]">
                          {rev.userName}
                        </span>
                        <span className="text-xs text-[#6E564B] tabular-nums">
                          {rev.createdAt}
                        </span>
                      </div>
                      <div className="flex items-center text-[#E29D26]">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'fill-[#E29D26]' : 'text-[#DECBB8]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-[#4E382E]">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {isAuthenticated ? (
                <form
                  onSubmit={handleReviewSubmit}
                  className="pt-4 border-t border-[#E6D8C8] space-y-3 max-w-lg"
                >
                  <h3 className="font-semibold text-sm text-[#2B1810]">Laisser un avis</h3>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setReviewRating(s)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            s <= reviewRating
                              ? 'fill-[#E29D26] text-[#E29D26]'
                              : 'text-[#DECBB8]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Partagez votre expérience avec cette pièce artisanale..."
                    className="w-full bg-white border border-[#E6D8C8] rounded-xl p-3 text-sm text-[#2B1810] focus:outline-none focus:border-[#9A3F23]"
                  />
                  <Button type="submit" size="sm" disabled={submittingReview}>
                    {submittingReview ? 'Publication...' : 'Publier mon avis'}
                  </Button>
                </form>
              ) : (
                <p className="text-xs text-[#6E564B]">
                  <Link to="/login" className="text-[#9A3F23] font-semibold underline">
                    Connectez-vous
                  </Link>{' '}
                  pour publier un avis vérifié.
                </p>
              )}
            </div>
          )}

          {tab === 'shipping' && (
            <div className="space-y-3 text-sm text-[#4E382E]">
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-[#9A3F23] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#2B1810]">
                    {t.product.shippingTitle}
                  </p>
                  <p className="mt-1">
                    {t.product.shippingDesc}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#2B1810]">
            {t.product.similar}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
