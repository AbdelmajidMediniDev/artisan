import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  LayoutDashboard,
  MapPin,
  Package,
  Settings,
  ShoppingBag,
  User,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import type { Order } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { KpiCard } from '../../components/ui/KpiCard';
import { Badge, getOrderStatusTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PhotoUpload } from '../../components/ui/PhotoUpload';

export const CUSTOMER_NAV = [
  { label: 'Tableau de bord', to: '/account', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Mes commandes', to: '/account/orders', icon: <Package className="w-4 h-4" /> },
  { label: 'Mes favoris', to: '/account/favorites', icon: <Heart className="w-4 h-4" /> },
  { label: 'Mon adresse', to: '/account/address', icon: <MapPin className="w-4 h-4" /> },
  { label: 'Paramètres', to: '/account/settings', icon: <Settings className="w-4 h-4" /> },
];

export function AccountDashboardPage() {
  const { user, updateUserLocal } = useAuth();
  const { favorites, notify } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || '');
  const [postalCode, setPostalCode] = useState(user?.postalCode || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<Order[]>('/api/orders/my')
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalSpent = orders
    .filter((o) => o.status !== 'Annulée')
    .reduce((sum, o) => sum + o.total, 0);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest<{ user: NonNullable<typeof user> }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, avatar, phone, address, city, postalCode }),
      });
      updateUserLocal(res.user);
      notify('Profil mis à jour avec succès !');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur de mise à jour', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      variant="customer"
      title="Tableau de bord"
      subtitle={`Bienvenue, ${user?.name || ''}`}
      items={CUSTOMER_NAV}
    >
      <div className="space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <KpiCard
            label="Commandes"
            value={orders.length}
            icon={<ShoppingBag className="w-5 h-5" />}
            accent="terracotta"
          />
          <KpiCard
            label="Favoris"
            value={favorites.length}
            icon={<Heart className="w-5 h-5" />}
            accent="burgundy"
          />
          <KpiCard
            label="Total dépensé"
            value={`${totalSpent} DT`}
            icon={<Package className="w-5 h-5" />}
            accent="amber"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Recent Orders */}
          <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#2B1810]">
                Mes dernières commandes
              </h2>
              <Link
                to="/account/orders"
                className="text-xs font-semibold text-[#9A3F23] hover:underline"
              >
                Voir toutes →
              </Link>
            </div>

            {loading ? (
              <div className="h-32 bg-[#FAF5EE] rounded-xl animate-pulse" />
            ) : orders.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-[#6E564B]">Vous n&apos;avez pas encore passé de commande.</p>
                <Link to="/products">
                  <Button size="sm">Découvrir la boutique</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 3).map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-xl bg-[#FAF5EE] border border-[#EFE4D6] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex -space-x-2 shrink-0">
                        {ord.items.slice(0, 2).map((it, idx) => (
                          <img
                            key={idx}
                            src={it.image}
                            alt={it.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-lg object-cover border-2 border-[#FFFDF9]"
                          />
                        ))}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#2B1810] font-mono">
                          {ord.orderNumber}
                        </p>
                        <p className="text-xs text-[#6E564B]">
                          {new Date(ord.createdAt).toLocaleDateString('fr-FR')} ·{' '}
                          <span className="font-semibold text-[#2B1810] tabular-nums">
                            {ord.total} DT
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Badge tone={getOrderStatusTone(ord.status)}>{ord.status}</Badge>
                      <Link to="/account/orders">
                        <Button variant="secondary" size="sm">
                          Détails
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Profile Form */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-5 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#2B1810] flex items-center gap-2">
              <User className="w-5 h-5 text-[#9A3F23]" />
              Mon Profil & Adresse
            </h2>
            <PhotoUpload
              label="Photo de profil"
              shape="circle"
              value={avatar}
              onChange={setAvatar}
              placeholderInitial={name?.charAt(0).toUpperCase() || 'A'}
            />
            <Input
              label="Nom complet"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Téléphone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              label="Adresse"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Ville" value={city} onChange={(e) => setCity(e.target.value)} />
              <Input
                label="Code postal"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>
            <Button type="submit" fullWidth disabled={saving}>
              {saving ? 'Enregistrement...' : 'Mettre à jour le profil'}
            </Button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
