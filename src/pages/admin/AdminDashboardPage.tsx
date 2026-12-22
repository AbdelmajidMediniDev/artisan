import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  FolderTree,
  LayoutDashboard,
  Package,
  Percent,
  ShoppingBag,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import type { Order } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { KpiCard } from '../../components/ui/KpiCard';
import { CategoryDonutChart, ChartCard, SalesAreaChart } from '../../components/ui/ChartCard';
import { Badge, getOrderStatusTone } from '../../components/ui/Badge';
import { BrandName } from '../../components/ui/Logo';
import { Table, type Column } from '../../components/ui/Table';
import { AdminAiCopilot } from '../../components/ai/AdminAiCopilot';

export const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Utilisateurs', to: '/admin/users', icon: <Users className="w-4 h-4" /> },
  { label: 'Artisans', to: '/admin/artisans', icon: <Store className="w-4 h-4" /> },
  { label: 'Produits', to: '/admin/products', icon: <Package className="w-4 h-4" /> },
  { label: 'Commandes', to: '/admin/orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { label: 'Catégories', to: '/admin/categories', icon: <FolderTree className="w-4 h-4" /> },
  { label: 'Commissions', to: '/admin/commissions', icon: <Percent className="w-4 h-4" /> },
  { label: 'Rapports', to: '/admin/reports', icon: <BarChart3 className="w-4 h-4" /> },
];

interface AdminDashboardData {
  kpis: {
    usersCount: number;
    artisansCount: number;
    ordersCount: number;
    gmvTotal: number;
    productsCount: number;
    commissionTotal: number;
  };
  salesByCategory: { name: string; value: number; color: string }[];
  monthlySales: { month: string; gmv: number; commission: number }[];
  recentOrders: Order[];
}

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AdminDashboardData>('/api/admin/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const orderColumns: Column<Order>[] = [
    {
      key: 'num',
      header: 'Commande',
      render: (o) => <span className="font-mono font-semibold text-xs">{o.orderNumber}</span>,
    },
    {
      key: 'client',
      header: 'Client',
      render: (o) => <span className="text-sm">{o.customerName}</span>,
    },
    {
      key: 'total',
      header: 'Montant',
      align: 'right',
      render: (o) => <span className="font-bold tabular-nums">{o.total} DT</span>,
    },
    {
      key: 'status',
      header: 'Statut',
      align: 'right',
      render: (o) => <Badge tone={getOrderStatusTone(o.status)}>{o.status}</Badge>,
    },
  ];

  return (
    <DashboardLayout
      variant="admin"
      title="Tableau de bord Administrateur"
      subtitle={
        <>
          Vue globale de la marketplace <BrandName />
        </>
      }
      items={ADMIN_NAV}
    >
      {loading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 KPIs matching reference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <KpiCard
              label="Utilisateurs"
              value={data.kpis.usersCount}
              icon={<Users className="w-5 h-5" />}
              accent="terracotta"
            />
            <KpiCard
              label="Artisans"
              value={data.kpis.artisansCount}
              icon={<Store className="w-5 h-5" />}
              accent="amber"
            />
            <KpiCard
              label="Commandes"
              value={data.kpis.ordersCount.toLocaleString('fr-FR')}
              icon={<ShoppingBag className="w-5 h-5" />}
              accent="burgundy"
            />
            <KpiCard
              label="Chiffre d'affaires"
              value={`${data.kpis.gmvTotal.toLocaleString('fr-FR')} DT`}
              subtext={`Commissions : ${data.kpis.commissionTotal.toLocaleString('fr-FR')} DT`}
              icon={<TrendingUp className="w-5 h-5" />}
              accent="forest"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <ChartCard title="Ventes par catégorie" subtitle="Répartition du volume brut">
                <CategoryDonutChart data={data.salesByCategory} />
              </ChartCard>
            </div>

            <div className="lg:col-span-7">
              <ChartCard title="Ventes par mois" subtitle="Évolution semestrielle (DT)">
                <SalesAreaChart data={data.monthlySales} dataKey="gmv" xKey="month" unit="DT" />
              </ChartCard>
            </div>
          </div>

          <AdminAiCopilot />

          {/* Recent Orders */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#2B1810]">
                Commandes récentes
              </h2>
              <Link to="/admin/orders" className="text-xs font-semibold text-[#9A3F23] hover:underline">
                Toutes les commandes →
              </Link>
            </div>
            <Table columns={orderColumns} data={data.recentOrders} rowKey={(o) => o.id} />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
