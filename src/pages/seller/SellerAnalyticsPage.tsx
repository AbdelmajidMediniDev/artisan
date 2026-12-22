import React, { useEffect, useState } from 'react';
import { Package, ShoppingBag, TrendingUp } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { SELLER_NAV } from './SellerDashboardPage';
import { KpiCard } from '../../components/ui/KpiCard';
import { ChartCard, SalesAreaChart } from '../../components/ui/ChartCard';
import { Table, type Column } from '../../components/ui/Table';

interface TopProd {
  id: string;
  name: string;
  image: string;
  revenue: number;
  units: number;
}

interface SellerStatsResponse {
  kpis: {
    totalSales: number;
    ordersCount: number;
    productsCount: number;
    growthPercent: number;
  };
  salesSeries: { month: string; ventes: number }[];
  topProducts: TopProd[];
}

export function SellerAnalyticsPage() {
  const { artisan } = useAuth();
  const [data, setData] = useState<SellerStatsResponse | null>(null);
  const [range, setRange] = useState<'6m' | '3m'>('6m');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<SellerStatsResponse>('/api/seller/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const displayedSeries =
    data && range === '3m' ? data.salesSeries.slice(-3) : data?.salesSeries || [];

  const columns: Column<TopProd>[] = [
    {
      key: 'prod',
      header: 'Produit',
      render: (p) => (
        <div className="flex items-center gap-3">
          <img
            src={p.image}
            alt={p.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-xl object-cover border border-[#E6D8C8]"
          />
          <span className="font-semibold text-[#2B1810]">{p.name}</span>
        </div>
      ),
    },
    {
      key: 'units',
      header: 'Unités vendues',
      align: 'center',
      render: (p) => <span className="tabular-nums font-medium">{p.units}</span>,
    },
    {
      key: 'rev',
      header: 'Chiffre généré',
      align: 'right',
      render: (p) => <span className="font-bold text-[#9A3F23] tabular-nums">{p.revenue} DT</span>,
    },
  ];

  return (
    <DashboardLayout
      variant="seller"
      title="Statistiques"
      subtitle={`Performances commerciales — ${artisan?.shopName || 'Mon Atelier'}`}
      items={SELLER_NAV}
    >
      {loading || !data ? (
        <div className="h-72 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <KpiCard
              label="Revenu total"
              value={`${data.kpis.totalSales.toLocaleString('fr-FR')} DT`}
              subtext={`+${data.kpis.growthPercent}% ce mois`}
              icon={<TrendingUp className="w-5 h-5" />}
              accent="terracotta"
            />
            <KpiCard
              label="Commandes honorées"
              value={data.kpis.ordersCount}
              icon={<ShoppingBag className="w-5 h-5" />}
              accent="amber"
            />
            <KpiCard
              label="Panier moyen"
              value={`${Math.round(data.kpis.totalSales / Math.max(1, data.kpis.ordersCount))} DT`}
              icon={<Package className="w-5 h-5" />}
              accent="forest"
            />
          </div>

          <ChartCard
            title="Évolution des ventes"
            subtitle="Revenus générés par votre boutique (DT)"
            rightSlot={
              <div className="inline-flex bg-[#F4EBDD] p-1 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setRange('3m')}
                  className={`px-3 py-1 rounded-lg cursor-pointer ${
                    range === '3m' ? 'bg-[#FFFDF9] text-[#2B1810] shadow-xs' : 'text-[#6E564B]'
                  }`}
                >
                  3 mois
                </button>
                <button
                  type="button"
                  onClick={() => setRange('6m')}
                  className={`px-3 py-1 rounded-lg cursor-pointer ${
                    range === '6m' ? 'bg-[#FFFDF9] text-[#2B1810] shadow-xs' : 'text-[#6E564B]'
                  }`}
                >
                  6 mois
                </button>
              </div>
            }
          >
            <SalesAreaChart data={displayedSeries} dataKey="ventes" xKey="month" unit="DT" />
          </ChartCard>

          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#2B1810]">
              Classement des ventes par produit
            </h2>
            <Table columns={columns} data={data.topProducts} rowKey={(p) => p.id} />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
