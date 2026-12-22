import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleFavorite, isFavorite } = useCart();
  const { t, localePath } = useLanguage();
  const [imgError, setImgError] = useState(false);
  const fav = isFavorite(product.id);
  const primaryImage = product.images[0] || '';
  const productUrl = localePath(`/products/${product.id}`);

  return (
    <article className="group bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-3 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F4EBDD] mb-3">
        <Link to={productUrl} className="block w-full h-full">
          {!imgError && primaryImage ? (
            <img
              src={primaryImage}
              alt={`${product.name} — ${product.category}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#F4EBDD] to-[#E6D8C8]">
              <span className="font-display text-sm font-semibold text-[#5E1D16]">
                {product.name}
              </span>
              <span className="text-xs text-[#6E564B] mt-1">{product.category}</span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(product.id, product.name);
          }}
          aria-label={fav ? `Retirer ${product.name} des favoris` : `Ajouter ${product.name} aux favoris`}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-[#E6D8C8]/70 shadow-xs flex items-center justify-center text-[#6E564B] hover:text-[#9A3F23] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              fav ? 'fill-[#9A3F23] text-[#9A3F23]' : 'text-[#6E564B]'
            }`}
          />
        </button>
      </div>

      <div className="flex flex-col flex-1 px-1">
        <Link
          to={productUrl}
          className="text-[14.5px] font-semibold text-[#2B1810] hover:text-[#9A3F23] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-1 mt-1 text-xs text-[#6E564B]">
          <div className="flex items-center text-[#E29D26]" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3 h-3 ${
                  star <= Math.round(product.rating)
                    ? 'fill-[#E29D26] text-[#E29D26]'
                    : 'text-[#DECBB8]'
                }`}
              />
            ))}
          </div>
          <span className="font-medium text-[#2B1810] tabular-nums ml-0.5">
            {product.rating.toFixed(1)}
          </span>
          <span className="tabular-nums">({product.reviewCount} {t.product.reviews})</span>
        </div>

        <div className="mt-auto pt-3 flex flex-col gap-2.5">
          <div className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-[17px] font-bold text-[#2B1810] tabular-nums">
              {product.price} DT
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-[#9A8579] line-through tabular-nums">
                {product.originalPrice} DT
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, 1)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#9A3F23] hover:bg-[#7D3018] disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            <span>{product.stock > 0 ? t.product.addToCart : t.product.outOfStock}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
