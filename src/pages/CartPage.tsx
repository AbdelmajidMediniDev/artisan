import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/Button';
import { SeoHead } from '../components/seo/SeoHead';

export function CartPage() {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();
  const shippingFee = items.length > 0 ? 8 : 0;
  const total = subtotal + shippingFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <SeoHead
        title="Mon Panier — Artisan.tn"
        description="Votre panier d'achat Artisan.tn"
        noindex
      />
      {items.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F4EBDD] text-[#9A3F23] flex items-center justify-center mx-auto">
            <ShoppingCart className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#2B1810]">
            Votre panier est vide
          </h1>
          <p className="text-sm text-[#6E564B] max-w-md mx-auto">
            Parcourez nos créations artisanales faites main à Nabeul, Kairouan, Djerba et Tunis.
          </p>
          <div className="pt-2">
            <Link to="/products">
              <Button pill>Explorer la boutique</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items Column */}
          <div className="lg:col-span-8 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE4D6]">
              <h1 className="font-display text-2xl font-bold text-[#2B1810] flex items-center gap-2.5">
                <ShoppingCart className="w-6 h-6 text-[#9A3F23]" />
                Mon Panier
              </h1>
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-[#6E564B] hover:text-[#8E2222] transition-colors cursor-pointer"
              >
                Vider le panier
              </button>
            </div>

            <div className="hidden sm:grid grid-cols-12 text-xs font-semibold text-[#6E564B] pb-2">
              <div className="col-span-6">Produit</div>
              <div className="col-span-2 text-center">Prix</div>
              <div className="col-span-2 text-center">Quantité</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            <div className="divide-y divide-[#EFE4D6]">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                >
                  <div className="sm:col-span-6 flex items-center gap-4 min-w-0">
                    <Link
                      to={`/products/${product.id}`}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-[#F4EBDD] border border-[#E6D8C8] shrink-0"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        to={`/products/${product.id}`}
                        className="font-semibold text-sm text-[#2B1810] hover:text-[#9A3F23] line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#6E564B] mt-0.5">{product.artisanName}</p>
                      <p className="text-xs font-bold text-[#9A3F23] mt-1 sm:hidden tabular-nums">
                        {product.price} DT
                      </p>
                    </div>
                  </div>

                  <div className="hidden sm:block sm:col-span-2 text-center text-sm font-semibold text-[#2B1810] tabular-nums">
                    {product.price} DT
                  </div>

                  <div className="sm:col-span-2 flex items-center sm:justify-center">
                    <div className="inline-flex items-center border border-[#E6D8C8] rounded-xl bg-[#FAF5EE]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label="Diminuer"
                        className="p-2 text-[#4E382E] hover:text-[#2B1810] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label="Augmenter"
                        className="p-2 text-[#4E382E] hover:text-[#2B1810] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-3">
                    <span className="text-sm font-bold text-[#2B1810] tabular-nums">
                      {product.price * quantity} DT
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Supprimer ${product.name}`}
                      className="p-1.5 rounded-lg text-[#8B7366] hover:text-[#8E2222] hover:bg-[#FCEAEA] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Column */}
          <div className="lg:col-span-4 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-5 shadow-2xs">
            <h2 className="font-display text-xl font-bold text-[#2B1810]">Récapitulatif</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between text-[#4E382E]">
                <span>Sous-total</span>
                <span className="font-semibold text-[#2B1810] tabular-nums">{subtotal} DT</span>
              </div>
              <div className="flex items-center justify-between text-[#4E382E]">
                <span>Livraison</span>
                <span className="font-semibold text-[#2B1810] tabular-nums">{shippingFee} DT</span>
              </div>
              <div className="pt-3 border-t border-[#E6D8C8] flex items-center justify-between text-base font-bold text-[#2B1810]">
                <span>Total</span>
                <span className="text-xl text-[#9A3F23] tabular-nums">{total} DT</span>
              </div>
            </div>

            <Button fullWidth size="lg" onClick={() => navigate('/checkout')}>
              Passer la commande
              <ArrowRight className="w-4 h-4" />
            </Button>

            <Link
              to="/products"
              className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#6E564B] hover:text-[#9A3F23] pt-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Continuer mes achats
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
