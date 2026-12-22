import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
  TrendingUp,
  User,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { KpiCard } from '../../components/ui/KpiCard';
import { ChartCard, SalesAreaChart } from '../../components/ui/ChartCard';
import { Button } from '../../components/ui/Button';

export const SELLER_NAV = [
  { label: 'Tableau de bord', to: '/seller/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Mes produits', to: '/seller/products', icon: <Package className="w-4 h-4" /> },
  { label: 'Commandes', to: '/seller/orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { label: 'Statistiques', to: '/seller/analytics', icon: <BarChart3 className="w-4 h-4" /> },
  { label: 'Mon profil', to: '/seller/settings', icon: <User className="w-4 h-4" /> },
];

interface SellerDashboardData {
  kpis: {
    totalSales: number;
    ordersCount: number;
    productsCount: number;
    growthPercent: number;
  };
  salesSeries: { month: string; ventes: number }[];
  topProducts: { id: string; name: string; image: string; revenue: number; units: number }[];
}

export function SellerDashboardPage() {
  const { artisan } = useAuth();
  const [data, setData] = useState<SellerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<SellerDashboardData>('/api/seller/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      variant="seller"
      title="Tableau de bord"
      subtitle={artisan?.shopName || 'Espace Vendeur'}
      items={SELLER_NAV}
      rightAction={
        artisan ? (
          <Link to={`/artisans/${artisan.id}`}>
            <Button variant="secondary" size="sm">
              <Store className="w-4 h-4" />
              Ma Boutique
            </Button>
          </Link>
        ) : undefined
      }
    >
      {loading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <KpiCard
              label="Ventes totales"
              value={`${data.kpis.totalSales.toLocaleString('fr-FR')} DT`}
              icon={<TrendingUp className="w-5 h-5" />}
              accent="terracotta"
            />
            <KpiCard
              label="Commandes"
              value={data.kpis.ordersCount}
              icon={<ShoppingBag className="w-5 h-5" />}
              accent="amber"
            />
            <KpiCard
              label="Produits actifs"
              value={data.kpis.productsCount}
              icon={<Package className="w-5 h-5" />}
              accent="burgundy"
            />
            <KpiCard
              label="Ce mois"
              value={`+${data.kpis.growthPercent}%`}
              subtext="Progression mensuelle"
              icon={<TrendingUp className="w-5 h-5" />}
              accent="forest"
            />
          </div>

          {/* Chart + Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <ChartCard
                title="Évolution des ventes"
                subtitle="Chiffre d'affaires mensuel (DT)"
              >
                <SalesAreaChart data={data.salesSeries} dataKey="ventes" xKey="month" unit="DT" />
              </ChartCard>
            </div>

            <div className="lg:col-span-4 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-[#2B1810]">
                  Top produits
                </h3>
                <Link
                  to="/seller/products"
                  className="text-xs font-semibold text-[#9A3F23] hover:underline"
                >
                  Gérer →
                </Link>
              </div>
              <div className="divide-y divide-[#EFE4D6]">
                {data.topProducts.map((tp) => (
                  <div key={tp.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={tp.image}
                        alt={tp.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-xl object-cover border border-[#E6D8C8] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#2B1810] truncate">
                          {tp.name}
                        </p>
                        <p className="text-xs text-[#6E564B] tabular-nums">
                          {tp.units} vendus
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#9A3F23] tabular-nums shrink-0">
                      {tp.revenue} DT
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
