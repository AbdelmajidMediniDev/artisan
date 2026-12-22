import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import type { CartItem, Product } from '../types';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface CartContextValue {
  items: CartItem[];
  favorites: string[];
  totalItems: number;
  subtotal: number;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string, productName?: string) => void;
  isFavorite: (productId: string) => boolean;
  notify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>(['prod-1', 'prod-4']);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Seed initial cart item so the Cart badge & /cart route are immediately rich on first visit
  useEffect(() => {
    let active = true;
    apiRequest<Product[]>('/api/products?featured=true')
      .then((prods) => {
        if (!active || prods.length === 0) return;
        setItems((prev) => {
          if (prev.length > 0) return prev;
          const p1 = prods.find((p) => p.id === 'prod-1') || prods[0];
          const p2 = prods.find((p) => p.id === 'prod-2');
          const initial: CartItem[] = [{ product: p1, quantity: 1 }];
          if (p2) initial.push({ product: p2, quantity: 1 });
          return initial;
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((it) => it.product.id === product.id);
        if (existing) {
          return prev.map((it) =>
            it.product.id === product.id
              ? { ...it, quantity: Math.min(product.stock || 99, it.quantity + quantity) }
              : it
          );
        }
        return [...prev, { product, quantity }];
      });
      notify(`${product.name} ajouté au panier`);
    },
    [notify]
  );

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((it) => it.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((it) => it.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((it) =>
        it.product.id === productId
          ? { ...it, quantity: Math.min(it.product.stock || 99, quantity) }
          : it
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleFavorite = useCallback(
    (productId: string, productName?: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        notify(
          exists
            ? `${productName || 'Produit'} retiré des favoris`
            : `${productName || 'Produit'} ajouté aux favoris`,
          'info'
        );
        return next;
      });
    },
    [notify]
  );

  const isFavorite = useCallback(
    (productId: string) => favorites.includes(productId),
    [favorites]
  );

  const totalItems = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.product.price * it.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        favorites,
        totalItems,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleFavorite,
        isFavorite,
        notify,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium border transition-all duration-200 ${
              t.tone === 'error'
                ? 'bg-[#6B2118] text-white border-[#4A1610]'
                : t.tone === 'info'
                ? 'bg-[#FFFDF9] text-[#2B1810] border-[#E6D8C8]'
                : 'bg-[#2B1810] text-[#FAF5EE] border-[#5E1D16]'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
