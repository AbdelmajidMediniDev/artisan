import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  MapPin,
  Printer,
  ShieldCheck,
  Smartphone,
  Store,
  Truck,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { downloadPaymentReceipt, printPaymentReceipt } from '../lib/receipt';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Order } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { SeoHead } from '../components/seo/SeoHead';

export function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, clearCart, notify } = useCart();

  const [fullName, setFullName] = useState(user?.name || 'Abdelmajid Medini');
  const [email, setEmail] = useState(user?.email || 'client@artisan.tn');
  const [phone, setPhone] = useState(user?.phone || '+216 98 765 432');
  const [address, setAddress] = useState(user?.address || 'Av. Habib Bourguiba, Tunis');
  const [city, setCity] = useState(user?.city || 'Tunis');
  const [postalCode, setPostalCode] = useState(user?.postalCode || '1000');

  const navigate = useNavigate();
  const [deliveryMethod, setDeliveryMethod] = useState<'home' | 'pickup'>('home');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod' | 'edinar'>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const shippingFee = deliveryMethod === 'pickup' ? 0 : 8;
  const total = subtotal + shippingFee;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (paymentMethod === 'card' || paymentMethod === 'edinar') {
      navigate('/checkout/payment', {
        state: {
          email,
          deliveryMethod,
          paymentMethod,
          shippingAddress: {
            fullName,
            phone,
            address,
            city,
            postalCode,
          },
        },
      });
      return;
    }

    setSubmitting(true);
    try {
      const order = await apiRequest<Order>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          email,
          deliveryMethod,
          paymentMethod,
          shippingAddress: {
            fullName,
            phone,
            address,
            city,
            postalCode,
          },
          items: items.map((it) => ({
            productId: it.product.id,
            quantity: it.quantity,
          })),
        }),
      });
      setConfirmedOrder(order);
      clearCart();
      notify('Commande confirmée avec succès !');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur lors de la commande', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <SeoHead title="Commande confirmée — Artisan.tn" description="Confirmation de commande Artisan.tn" noindex />
        <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-8 text-center space-y-5 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#E8F3EC] text-[#1E6B45] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1E6B45] uppercase tracking-wide">
              Commande confirmée
            </p>
            <h1 className="font-display text-3xl font-bold text-[#2B1810]">
              Merci {confirmedOrder.customerName} !
            </h1>
            <p className="text-sm text-[#6E564B]">
              Votre commande <span className="font-mono font-semibold text-[#2B1810]">{confirmedOrder.orderNumber}</span> est en cours de préparation.
            </p>
          </div>

          <div className="bg-[#FAF5EE] rounded-xl p-5 text-left space-y-2.5 text-sm border border-[#EFE4D6]">
            <div className="flex justify-between">
              <span className="text-[#6E564B]">Adresse de livraison</span>
              <span className="font-medium text-[#2B1810] text-right">
                {confirmedOrder.shippingAddress.address}, {confirmedOrder.shippingAddress.city}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E564B]">Paiement</span>
              <span className="font-medium text-[#2B1810]">
                {confirmedOrder.paymentMethod === 'card'
                  ? 'Carte bancaire'
                  : confirmedOrder.paymentMethod === 'edinar'
                  ? 'e-Dinar / Mobile'
                  : 'Paiement à la livraison'}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E6D8C8] font-bold">
              <span>Total</span>
              <span className="text-[#9A3F23] tabular-nums">{confirmedOrder.total} DT</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 no-print">
            <Button
              type="button"
              onClick={() => {
                downloadPaymentReceipt(confirmedOrder);
                notify('Reçu téléchargé !');
              }}
            >
              <Download className="w-4 h-4" />
              Télécharger le reçu
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={async () => {
                const res = await printPaymentReceipt(confirmedOrder);
                if (res === 'fallback-pdf') {
                  notify(
                    "Impression directe bloquée par l'aperçu : le reçu PDF prêt à imprimer a été téléchargé.",
                    'info'
                  );
                }
              }}
            >
              <Printer className="w-4 h-4" />
              Imprimer
            </Button>
            {user && (
              <Link to="/account/orders">
                <Button variant="burgundy">Suivre mes commandes</Button>
              </Link>
            )}
            <Link to="/products">
              <Button variant="ghost">Continuer mes achats</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <SeoHead title="Validation commande — Artisan.tn" description="Finalisez votre commande Artisan.tn" noindex />
        <h1 className="font-display text-2xl font-bold text-[#2B1810]">
          Votre panier est vide
        </h1>
        <Link to="/products">
          <Button>Découvrir la boutique</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <SeoHead title="Finaliser la commande — Artisan.tn" description="Adresse, livraison et paiement Artisan.tn" noindex />
      {/* 3-Step Indicator */}
      <div className="max-w-2xl mx-auto flex items-center justify-between text-xs sm:text-sm font-semibold">
        {[
          { num: 1, label: 'Adresse' },
          { num: 2, label: 'Livraison' },
          { num: 3, label: 'Paiement' },
        ].map((step, idx) => (
          <React.Fragment key={step.num}>
            <div className="flex items-center gap-2 text-[#2B1810]">
              <span className="w-7 h-7 rounded-full bg-[#8B3A24] text-white flex items-center justify-center text-xs tabular-nums">
                {step.num}
              </span>
              <span>{step.label}</span>
            </div>
            {idx < 2 && <div className="flex-1 h-px bg-[#D9C7B4] mx-3" />}
          </React.Fragment>
        ))}
      </div>

      <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* Adresse de livraison */}
          <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-4 shadow-2xs">
            <h2 className="font-display text-xl font-bold text-[#2B1810] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#9A3F23]" />
              Adresse de livraison
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nom complet"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Input
                label="E-mail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Téléphone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label="Ville"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="Adresse complète"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <Input
                label="Code postal"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>
          </div>

          {/* Mode de livraison & paiement */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-3 shadow-2xs">
              <h2 className="font-display text-lg font-bold text-[#2B1810]">
                Mode de livraison
              </h2>
              <label
                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-colors ${
                  deliveryMethod === 'home'
                    ? 'border-[#9A3F23] bg-[#FAF5EE]'
                    : 'border-[#E6D8C8]'
                }`}
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-[#2B1810]">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === 'home'}
                    onChange={() => setDeliveryMethod('home')}
                    className="text-[#9A3F23]"
                  />
                  <Truck className="w-4 h-4 text-[#9A3F23]" />
                  Livraison à domicile
                </span>
                <span className="text-xs font-bold text-[#2B1810] tabular-nums">8 DT</span>
              </label>

              <label
                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-colors ${
                  deliveryMethod === 'pickup'
                    ? 'border-[#9A3F23] bg-[#FAF5EE]'
                    : 'border-[#E6D8C8]'
                }`}
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-[#2B1810]">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === 'pickup'}
                    onChange={() => setDeliveryMethod('pickup')}
                    className="text-[#9A3F23]"
                  />
                  <Store className="w-4 h-4 text-[#9A3F23]" />
                  Retrait en atelier
                </span>
                <span className="text-xs font-bold text-[#1E6B45]">Gratuit</span>
              </label>
            </div>

            <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-3 shadow-2xs">
              <h2 className="font-display text-lg font-bold text-[#2B1810]">
                Mode de paiement
              </h2>
              {[
                { id: 'card', label: 'Carte bancaire (Visa / Mastercard)', icon: <CreditCard className="w-4 h-4 text-[#9A3F23]" /> },
                { id: 'cod', label: 'Paiement à la livraison', icon: <Truck className="w-4 h-4 text-[#9A3F23]" /> },
                { id: 'edinar', label: 'e-Dinar / Mobile', icon: <Smartphone className="w-4 h-4 text-[#9A3F23]" /> },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-sm font-medium text-[#2B1810] transition-colors ${
                    paymentMethod === opt.id
                      ? 'border-[#9A3F23] bg-[#FAF5EE]'
                      : 'border-[#E6D8C8]'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id as typeof paymentMethod)}
                    className="text-[#9A3F23]"
                  />
                  {opt.icon}
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-5 shadow-2xs">
          <h2 className="font-display text-xl font-bold text-[#2B1810]">
            Résumé de commande
          </h2>
          <div className="divide-y divide-[#EFE4D6]">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-[#E6D8C8] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2B1810] truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#6E564B] tabular-nums">
                      Qté : {quantity} × {product.price} DT
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#2B1810] tabular-nums shrink-0">
                  {product.price * quantity} DT
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[#E6D8C8] text-sm">
            <div className="flex justify-between text-[#4E382E]">
              <span>Sous-total</span>
              <span className="font-semibold text-[#2B1810] tabular-nums">{subtotal} DT</span>
            </div>
            <div className="flex justify-between text-[#4E382E]">
              <span>Livraison</span>
              <span className="font-semibold text-[#2B1810] tabular-nums">
                {shippingFee === 0 ? 'Gratuit' : `${shippingFee} DT`}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E6D8C8] text-base font-bold text-[#2B1810]">
              <span>Total à payer</span>
              <span className="text-xl text-[#9A3F23] tabular-nums">{total} DT</span>
            </div>
          </div>

          <Button type="submit" fullWidth size="lg" disabled={submitting}>
            {submitting
              ? 'Validation en cours...'
              : paymentMethod === 'cod'
              ? 'Confirmer la commande'
              : 'Continuer vers le paiement'}
            <ArrowRight className="w-4 h-4" />
          </Button>

          <p className="text-xs text-[#6E564B] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1E6B45]" />
            Paiement 100% sécurisé & artisans certifiés
          </p>
        </div>
      </form>
    </div>
  );
}
