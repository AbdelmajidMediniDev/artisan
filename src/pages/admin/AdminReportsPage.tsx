import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboardPage';
import { ChartCard, RevenueBarChart } from '../../components/ui/ChartCard';
import { Table, type Column } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';

interface ArtisanPerf {
  id: string;
  shopName: string;
  city: string;
  productsCount: number;
  ordersCount: number;
  revenue: number;
  commission: number;
  netPayout: number;
}

interface ReportResponse {
  artisanPerformance: ArtisanPerf[];
  monthlyReport: { month: string; gmv: number; commission: number; payout: number }[];
}

export function AdminReportsPage() {
  const [data, setData] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ReportResponse>('/api/admin/reports')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const csvCell = (value: string | number) => {
    let text = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(text)) {
      text = `'${text}`;
    }
    if (/[",\n\r]/.test(text)) {
      text = `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  };

  const exportCsv = () => {
    if (!data) return;
    const headers = ['Atelier', 'Ville', 'Produits', 'Commandes', 'Revenu (DT)', 'Commission (DT)', 'Versement Net (DT)'];
    const rows = data.artisanPerformance.map((a) => [
      a.shopName,
      a.city,
      a.productsCount,
      a.ordersCount,
      a.revenue,
      a.commission,
      a.netPayout,
    ]);
    const csv = [
      headers.map(csvCell).join(','),
      ...rows.map((r) => r.map(csvCell).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'artisan-tn-rapport.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns: Column<ArtisanPerf>[] = [
    {
      key: 'shop',
      header: 'Atelier',
      render: (a) => (
        <div>
          <p className="font-semibold text-[#2B1810]">{a.shopName}</p>
          <p className="text-xs text-[#6E564B]">{a.city}</p>
        </div>
      ),
    },
    {
      key: 'prods',
      header: 'Produits',
      align: 'center',
      render: (a) => <span className="tabular-nums">{a.productsCount}</span>,
    },
    {
      key: 'orders',
      header: 'Commandes',
      align: 'center',
      render: (a) => <span className="tabular-nums">{a.ordersCount}</span>,
    },
    {
      key: 'rev',
      header: 'Ventes brutes',
      align: 'right',
      render: (a) => <span className="font-semibold tabular-nums">{a.revenue} DT</span>,
    },
    {
      key: 'comm',
      header: 'Commission',
      align: 'right',
      render: (a) => <span className="text-[#9A3F23] font-semibold tabular-nums">{a.commission} DT</span>,
    },
    {
      key: 'net',
      header: 'Net Artisan',
      align: 'right',
      render: (a) => <span className="font-bold text-[#1E6B45] tabular-nums">{a.netPayout} DT</span>,
    },
  ];

  return (
    <DashboardLayout
      variant="admin"
      title="Rapports & Statistiques"
      subtitle="Analyse financière des ventes et versements artisans"
      items={ADMIN_NAV}
      rightAction={
        <Button size="sm" variant="secondary" onClick={exportCsv} disabled={!data}>
          <Download className="w-4 h-4" />
          Exporter CSV
        </Button>
      }
    >
      {loading || !data ? (
        <div className="h-72 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
      ) : (
        <div className="space-y-6">
          <ChartCard
            title="Volume brut vs Commissions mensuelles"
            subtitle="Comparatif en Dinars Tunisiens (DT)"
          >
            <RevenueBarChart data={data.monthlyReport} />
          </ChartCard>

          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#2B1810]">
              Performance par atelier artisan
            </h2>
            <Table
              columns={columns}
              data={data.artisanPerformance}
              rowKey={(a) => a.id}
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
