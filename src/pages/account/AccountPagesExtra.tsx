import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Settings, ShoppingCart, Trash2, User } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import type { Product } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { CUSTOMER_NAV } from './AccountDashboardPage';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { PhotoUpload } from '../../components/ui/PhotoUpload';

export function AccountFavoritesPage() {
  const { favorites, toggleFavorite, addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Product[]>('/api/products')
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <DashboardLayout
      variant="customer"
      title="Mes favoris"
      subtitle={`${favProducts.length} créations enregistrées`}
      items={CUSTOMER_NAV}
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse"
            />
          ))}
        </div>
      ) : favProducts.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F6E6DF] text-[#9A3F23] flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#2B1810]">
            Aucun favori pour le moment
          </h2>
          <p className="text-sm text-[#6E564B]">
            Cliquez sur le cœur d&apos;une création pour la retrouver facilement ici.
          </p>
          <Link to="/products">
            <Button>Explorer la boutique</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {favProducts.map((p) => (
            <div
              key={p.id}
              className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-4 flex flex-col gap-3 shadow-2xs"
            >
              <Link
                to={`/products/${p.id}`}
                className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F4EBDD]"
              >
                <img
                  src={p.images[0]}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="flex-1 space-y-1">
                <Link
                  to={`/products/${p.id}`}
                  className="font-semibold text-sm text-[#2B1810] hover:text-[#9A3F23] line-clamp-1"
                >
                  {p.name}
                </Link>
                <p className="text-xs text-[#6E564B]">{p.artisanName}</p>
                <p className="text-base font-bold text-[#9A3F23] tabular-nums pt-1">
                  {p.price} DT
                </p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => addToCart(p, 1)}
                  disabled={p.stock <= 0}
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  Ajouter
                </Button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(p.id, p.name)}
                  aria-label={`Retirer ${p.name} des favoris`}
                  className="p-2 rounded-xl border border-[#E6D8C8] text-[#8E2222] hover:bg-[#FCEAEA] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

const TUNISIAN_CITIES = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'Nabeul',
  'Sousse',
  'Monastir',
  'Sfax',
  'Kairouan',
  'Bizerte',
  'Gabès',
  'Djerba / Médenine',
  'Tozeur',
];

export function AccountAddressPage() {
  const { user, updateUserLocal } = useAuth();
  const { notify } = useCart();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '+216 98 765 432');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || 'Tunis');
  const [postalCode, setPostalCode] = useState(user?.postalCode || '1000');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest<{ user: NonNullable<typeof user> }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name: fullName, phone, address, city, postalCode }),
      });
      updateUserLocal(res.user);
      notify('Adresse de livraison enregistrée !');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur de sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      variant="customer"
      title="Mon adresse"
      subtitle="Gérez votre adresse de livraison par défaut en Tunisie"
      items={CUSTOMER_NAV}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-4 shadow-2xs"
        >
          <h2 className="font-display text-lg font-bold text-[#2B1810] flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#9A3F23]" />
            Adresse principale
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom complet du destinataire"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              label="Téléphone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <Input
            label="Adresse complète (Rue, Immeuble, Appartement)"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Gouvernorat / Ville"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              {TUNISIAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Input
              label="Code postal"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
            />
          </div>
          <div className="pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : "Enregistrer l'adresse"}
            </Button>
          </div>
        </form>

        <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-3 shadow-2xs">
          <h3 className="font-display text-base font-bold text-[#2B1810]">
            Aperçu livraison
          </h3>
          <div className="p-4 rounded-xl bg-[#FAF5EE] border border-[#EFE4D6] text-sm space-y-1">
            <p className="font-semibold text-[#2B1810]">{fullName || 'Client'}</p>
            <p className="text-[#4E382E]">{address || 'Adresse non renseignée'}</p>
            <p className="text-[#4E382E]">
              {city} {postalCode}
            </p>
            <p className="text-xs text-[#6E564B] pt-1">{phone}</p>
          </div>
          <p className="text-xs text-[#6E564B]">
            Cette adresse sera automatiquement pré-remplie lors de votre prochaine commande.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AccountSettingsPage() {
  const { user, updateUserLocal } = useAuth();
  const { notify } = useCart();

  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [newsletterOptIn, setNewsletterOptIn] = useState(true);
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest<{ user: NonNullable<typeof user> }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          avatar,
          phone,
          address: user?.address || '',
          city: user?.city || 'Tunis',
          postalCode: user?.postalCode || '',
        }),
      });
      updateUserLocal(res.user);
      notify('Paramètres du compte mis à jour !');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      variant="customer"
      title="Paramètres"
      subtitle="Informations personnelles et préférences de communication"
      items={CUSTOMER_NAV}
    >
      <form
        onSubmit={handleSave}
        className="max-w-2xl bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xs"
      >
        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[#2B1810] flex items-center gap-2">
            <User className="w-5 h-5 text-[#9A3F23]" />
            Informations du compte
          </h2>
          <PhotoUpload
            label="Photo de profil"
            shape="circle"
            value={avatar}
            onChange={setAvatar}
            placeholderInitial={name?.charAt(0).toUpperCase() || 'A'}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom complet"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Adresse e-mail"
              value={user?.email || ''}
              disabled
              className="opacity-70 cursor-not-allowed"
            />
          </div>
          <Input
            label="Numéro de téléphone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="pt-4 border-t border-[#EFE4D6] space-y-3">
          <h3 className="font-display text-base font-bold text-[#2B1810] flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#9A3F23]" />
            Notifications
          </h3>
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF5EE] border border-[#EFE4D6] cursor-pointer">
            <span className="text-sm text-[#2B1810]">
              Alertes de suivi de commande par e-mail
            </span>
            <input
              type="checkbox"
              checked={orderAlerts}
              onChange={(e) => setOrderAlerts(e.target.checked)}
              className="rounded border-[#CBB6A1] text-[#9A3F23]"
            />
          </label>
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF5EE] border border-[#EFE4D6] cursor-pointer">
            <span className="text-sm text-[#2B1810]">
              Nouveautés des artisans et offres exclusives
            </span>
            <input
              type="checkbox"
              checked={newsletterOptIn}
              onChange={(e) => setNewsletterOptIn(e.target.checked)}
              className="rounded border-[#CBB6A1] text-[#9A3F23]"
            />
          </label>
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
        </Button>
      </form>
    </DashboardLayout>
  );
}
