import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  Lock,
  Printer,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { buildTransactionRef, downloadPaymentReceipt, printPaymentReceipt } from '../lib/receipt';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Order } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { SeoHead } from '../components/seo/SeoHead';

export interface CheckoutState {
  email: string;
  deliveryMethod: 'home' | 'pickup';
  paymentMethod: 'card' | 'edinar';
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };
}

export function PaymentPage() {
  const location = useLocation();
  const state = (location.state as CheckoutState | null) || null;
  const { user } = useAuth();
  const { items, subtotal, clearCart, notify } = useCart();

  const [mode, setMode] = useState<'card' | 'edinar'>(state?.paymentMethod || 'card');

  // Card form fields
  const [cardHolder, setCardHolder] = useState(
    state?.shippingAddress.fullName || user?.name || 'Abdelmajid Medini'
  );
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Mobile / e-Dinar form fields
  const [mobileProvider, setMobileProvider] = useState<'d17' | 'flouci' | 'edinar'>('d17');
  const [mobilePhone, setMobilePhone] = useState(
    state?.shippingAddress.phone || user?.phone || '+216 98 765 432'
  );
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const deliveryMethod = state?.deliveryMethod || 'home';
  const shippingFee = deliveryMethod === 'pickup' ? 0 : 8;
  const total = subtotal + shippingFee;

  const formatCardNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleSendOtp = () => {
    if (!mobilePhone.trim()) {
      setError('Veuillez saisir votre numéro de téléphone tunisien.');
      return;
    }
    setError('');
    setOtpSent(true);
    notify('Code de vérification envoyé par SMS (code démo : 123456)', 'info');
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!state) {
      setError('Informations de livraison manquantes.');
      return;
    }

    if (mode === 'card') {
      const digits = cardNumber.replace(/\s/g, '');
      if (!cardHolder.trim() || digits.length < 16) {
        setError('Veuillez saisir un numéro de carte bancaire valide à 16 chiffres.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        setError("Veuillez saisir une date d'expiration valide (MM/AA).");
        return;
      }
      if (cvv.replace(/\D/g, '').length < 3) {
        setError('Veuillez saisir un cryptogramme (CVV) valide.');
        return;
      }
    } else {
      if (!mobilePhone.trim() || mobilePhone.replace(/\D/g, '').length < 8) {
        setError('Veuillez saisir un numéro de téléphone ou compte e-Dinar valide.');
        return;
      }
      if (otpCode.trim().length < 4) {
        setError('Veuillez saisir le code de confirmation SMS (ex: 123456).');
        return;
      }
    }

    setSubmitting(true);
    try {
      const order = await apiRequest<Order>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          email: state.email,
          deliveryMethod: state.deliveryMethod,
          paymentMethod: mode,
          shippingAddress: state.shippingAddress,
          items: items.map((it) => ({
            productId: it.product.id,
            quantity: it.quantity,
          })),
        }),
      });
      setConfirmedOrder(order);
      clearCart();
      notify('Paiement accepté et commande confirmée !');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Échec du paiement';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const txnRef = buildTransactionRef(confirmedOrder);
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <SeoHead title="Paiement accepté — Artisan.tn" description="Reçu de paiement Artisan.tn" noindex />
        <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 sm:p-8 text-center space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#E8F3EC] text-[#1E6B45] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1E6B45] uppercase tracking-wide">
              Paiement accepté
            </p>
            <h1 className="font-display text-3xl font-bold text-[#2B1810]">
              Merci {confirmedOrder.customerName} !
            </h1>
            <p className="text-sm text-[#6E564B]">
              Votre commande{' '}
              <span className="font-mono font-semibold text-[#2B1810]">
                {confirmedOrder.orderNumber}
              </span>{' '}
              a été réglée et transmise à nos artisans.
            </p>
          </div>

          <div className="bg-[#FAF5EE] rounded-xl p-5 text-left space-y-3 text-sm border border-[#EFE4D6]">
            <div className="flex justify-between">
              <span className="text-[#6E564B]">Référence transaction</span>
              <span className="font-mono font-semibold text-[#2B1810]">{txnRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E564B]">Date & heure</span>
              <span className="font-medium text-[#2B1810] tabular-nums">
                {new Date(confirmedOrder.createdAt).toLocaleString('fr-FR')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E564B]">Méthode</span>
              <span className="font-medium text-[#2B1810]">
                {confirmedOrder.paymentMethod === 'card'
                  ? 'Carte bancaire (Visa / Mastercard)'
                  : 'e-Dinar / Paiement Mobile'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E564B]">Adresse de livraison</span>
              <span className="font-medium text-[#2B1810] text-right">
                {confirmedOrder.shippingAddress.address}, {confirmedOrder.shippingAddress.city}
              </span>
            </div>

            <div className="pt-2 border-t border-[#E6D8C8] space-y-1.5">
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-xs text-[#4E382E]">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {item.price * item.quantity} DT
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-2 border-t border-[#E6D8C8] font-bold">
              <span>Montant payé</span>
              <span className="text-lg text-[#9A3F23] tabular-nums">{confirmedOrder.total} DT</span>
            </div>
          </div>

          {/* Download / Print Receipt */}
          <div className="flex flex-wrap items-center justify-center gap-3 no-print">
            <Button
              type="button"
              onClick={() => {
                downloadPaymentReceipt(confirmedOrder, txnRef);
                notify('Reçu de paiement téléchargé !');
              }}
            >
              <Download className="w-4 h-4" />
              Télécharger le reçu de paiement
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={async () => {
                const res = await printPaymentReceipt(confirmedOrder, txnRef);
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
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-[#EFE4D6]">
            {user && (
              <Link to="/account/orders">
                <Button variant="burgundy" size="sm">
                  Suivre mes commandes
                </Button>
              </Link>
            )}
            <Link to="/products">
              <Button variant="ghost" size="sm">
                Continuer mes achats
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!state || items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <SeoHead title="Paiement sécurisé — Artisan.tn" description="Espace de paiement Artisan.tn" noindex />
        <h1 className="font-display text-2xl font-bold text-[#2B1810]">
          Session de paiement expirée
        </h1>
        <p className="text-sm text-[#6E564B]">
          Veuillez renseigner votre adresse de livraison avant de procéder au paiement.
        </p>
        <Link to="/checkout">
          <Button>Retour à la commande</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <SeoHead title="Paiement sécurisé — Artisan.tn" description="Règlement en ligne sécurisé Artisan.tn" noindex />
      {/* 3-Step Indicator */}
      <div className="max-w-2xl mx-auto flex items-center justify-between text-xs sm:text-sm font-semibold">
        {[
          { num: 1, label: 'Adresse', done: true },
          { num: 2, label: 'Livraison', done: true },
          { num: 3, label: 'Paiement', done: false },
        ].map((step, idx) => (
          <React.Fragment key={step.num}>
            <div className="flex items-center gap-2 text-[#2B1810]">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs tabular-nums ${
                  step.done ? 'bg-[#1E6B45] text-white' : 'bg-[#8B3A24] text-white'
                }`}
              >
                {step.done ? '✓' : step.num}
              </span>
              <span>{step.label}</span>
            </div>
            {idx < 2 && <div className="flex-1 h-px bg-[#D9C7B4] mx-3" />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Payment Module */}
        <form
          onSubmit={handlePay}
          className="lg:col-span-7 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE4D6]">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#2B1810]">
                Paiement sécurisé
              </h1>
              <p className="text-xs text-[#6E564B] mt-0.5">
                Finalisez votre règlement en Dinars Tunisiens (DT)
              </p>
            </div>
            <Link
              to="/checkout"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3F23] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Modifier la commande
            </Link>
          </div>

          {/* Mode Tabs: Carte bancaire / Mobile & e-Dinar */}
          <div className="grid grid-cols-2 gap-3 p-1 bg-[#F4EBDD] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('card');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'card'
                  ? 'bg-[#FFFDF9] text-[#2B1810] shadow-xs'
                  : 'text-[#6E564B] hover:text-[#2B1810]'
              }`}
            >
              <CreditCard className="w-4 h-4 text-[#9A3F23]" />
              Carte bancaire
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('edinar');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'edinar'
                  ? 'bg-[#FFFDF9] text-[#2B1810] shadow-xs'
                  : 'text-[#6E564B] hover:text-[#2B1810]'
              }`}
            >
              <Smartphone className="w-4 h-4 text-[#9A3F23]" />
              e-Dinar / Mobile
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#FCEAEA] border border-[#F4C4C4] text-xs font-medium text-[#8E2222]">
              {error}
            </div>
          )}

          {mode === 'card' ? (
            <div className="space-y-5">
              {/* Visual Card Preview */}
              <div className="rounded-2xl bg-gradient-to-br from-[#5E1D16] to-[#3B100B] text-[#FAF5EE] p-6 shadow-md space-y-6 max-w-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-[#EBD8C5]">
                    VISA / MASTERCARD / CIB
                  </span>
                  <CreditCard className="w-6 h-6 text-[#EBD8C5]" />
                </div>
                <div className="font-mono text-lg sm:text-xl tracking-widest tabular-nums">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="text-[#EBD8C5]/70 text-[10px]">TITULAIRE</p>
                    <p className="font-semibold uppercase tracking-wide truncate max-w-[190px]">
                      {cardHolder || 'VOTRE NOM'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#EBD8C5]/70 text-[10px]">EXPIRE FIN</p>
                    <p className="font-mono font-semibold tabular-nums">{expiry || 'MM/AA'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Input
                  label="Nom sur la carte"
                  required
                  placeholder="Abdelmajid Medini"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                />
                <Input
                  label="Numéro de carte"
                  required
                  inputMode="numeric"
                  placeholder="4532 1234 5678 9010"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  icon={<CreditCard className="w-4 h-4" />}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Date d'expiration (MM/AA)"
                    required
                    inputMode="numeric"
                    placeholder="12/28"
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  />
                  <Input
                    label="Cryptogramme (CVV)"
                    type="password"
                    required
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="•••"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    icon={<Lock className="w-4 h-4" />}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Mobile / e-Dinar Provider Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#4E382E]">
                  Service de paiement mobile tunisien
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'd17', name: 'D17 Poste', sub: 'La Poste Tunisienne' },
                    { id: 'flouci', name: 'Flouci', sub: 'Portefeuille mobile' },
                    { id: 'edinar', name: 'e-Dinar Smart', sub: 'Carte digitale' },
                  ].map((prov) => (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => setMobileProvider(prov.id as typeof mobileProvider)}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        mobileProvider === prov.id
                          ? 'border-[#9A3F23] bg-[#FAF5EE]'
                          : 'border-[#E6D8C8] bg-white hover:bg-[#FAF5EE]/60'
                      }`}
                    >
                      <p className="text-sm font-bold text-[#2B1810]">{prov.name}</p>
                      <p className="text-[11px] text-[#6E564B]">{prov.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 w-full">
                  <Input
                    label="Numéro de téléphone / compte"
                    required
                    placeholder="+216 98 765 432"
                    value={mobilePhone}
                    onChange={(e) => setMobilePhone(e.target.value)}
                    icon={<Smartphone className="w-4 h-4" />}
                  />
                </div>
                <Button type="button" variant="secondary" onClick={handleSendOtp}>
                  {otpSent ? 'Renvoyer le code' : 'Envoyer code SMS'}
                </Button>
              </div>

              <Input
                label="Code de confirmation SMS"
                required
                inputMode="numeric"
                maxLength={6}
                placeholder="Ex: 123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                icon={<Lock className="w-4 h-4" />}
              />
            </div>
          )}

          <Button type="submit" fullWidth size="lg" disabled={submitting}>
            <Lock className="w-4 h-4" />
            {submitting ? 'Traitement du paiement...' : `Payer ${total} DT`}
          </Button>

          <p className="text-xs text-[#6E564B] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1E6B45]" />
            Transaction chiffrée SSL · Vos données ne sont jamais conservées
          </p>
        </form>

        {/* Order & Shipping Recap */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-4 shadow-2xs">
            <h2 className="font-display text-xl font-bold text-[#2B1810]">
              Résumé de commande
            </h2>

            <div className="divide-y divide-[#EFE4D6]">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover border border-[#E6D8C8] shrink-0"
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

            <div className="space-y-2 pt-3 border-t border-[#E6D8C8] text-sm">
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
                <span>Total à régler</span>
                <span className="text-xl text-[#9A3F23] tabular-nums">{total} DT</span>
              </div>
            </div>
          </div>

          <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-5 space-y-1.5 text-xs text-[#4E382E]">
            <p className="font-semibold text-sm text-[#2B1810]">Livraison prévue à</p>
            <p className="font-medium">{state.shippingAddress.fullName}</p>
            <p>
              {state.shippingAddress.address}, {state.shippingAddress.city}{' '}
              {state.shippingAddress.postalCode}
            </p>
            <p>{state.shippingAddress.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
