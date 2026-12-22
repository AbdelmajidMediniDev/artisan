import React, { useEffect, useState } from 'react';
import { Percent, Save } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import type { Artisan, CommissionRule, Order } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboardPage';
import { KpiCard } from '../../components/ui/KpiCard';
import { Table, type Column } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';

export function AdminCommissionsPage() {
  const [rules, setRules] = useState<CommissionRule[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useCart();

  useEffect(() => {
    apiRequest<{ rules: CommissionRule[]; orders: Order[]; artisans: Artisan[] }>(
      '/api/admin/commissions'
    )
      .then((res) => {
        setRules(res.rules);
        setOrders(res.orders);
        setArtisans(res.artisans);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateRuleRate = (id: string, rate: number) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, rate } : r)));
  };

  const saveRule = async (rule: CommissionRule) => {
    try {
      const saved = await apiRequest<CommissionRule>('/api/admin/commissions', {
        method: 'PUT',
        body: JSON.stringify(rule),
      });
      setRules((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
      notify(`Règle « ${saved.targetName} » enregistrée (${saved.rate}%)`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const totalCommissions = orders
    .filter((o) => o.status !== 'Annulée')
    .reduce((sum, o) => sum + o.commissionAmount, 0);

  const globalRate = rules.find((r) => r.scope === 'global')?.rate ?? 12;

  const orderColumns: Column<Order>[] = [
    {
      key: 'num',
      header: 'Commande',
      render: (o) => <span className="font-mono font-semibold text-xs">{o.orderNumber}</span>,
    },
    {
      key: 'client',
      header: 'Client',
      render: (o) => o.customerName,
    },
    {
      key: 'sub',
      header: 'Sous-total',
      align: 'right',
      render: (o) => <span className="tabular-nums">{o.subtotal} DT</span>,
    },
    {
      key: 'rate',
      header: 'Taux',
      align: 'center',
      render: (o) => <span className="font-semibold tabular-nums">{o.commissionRate}%</span>,
    },
    {
      key: 'comm',
      header: 'Commission perçue',
      align: 'right',
      render: (o) => (
        <span className="font-bold text-[#1E6B45] tabular-nums">
          {o.commissionAmount.toFixed(2)} DT
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout
      variant="admin"
      title="Gestion des Commissions"
      subtitle="Paramétrage des taux par défaut et par catégorie"
      items={ADMIN_NAV}
    >
      {loading ? (
        <div className="h-64 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <KpiCard
              label="Taux global par défaut"
              value={`${globalRate}%`}
              icon={<Percent className="w-5 h-5" />}
              accent="terracotta"
            />
            <KpiCard
              label="Commissions récentes"
              value={`${totalCommissions.toFixed(2)} DT`}
              icon={<Percent className="w-5 h-5" />}
              accent="forest"
            />
            <KpiCard
              label="Artisans actifs"
              value={artisans.filter((a) => a.status === 'approved').length}
              icon={<Percent className="w-5 h-5" />}
              accent="burgundy"
            />
          </div>

          {/* Commission Rules */}
          <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#2B1810]">
              Règles de commission
            </h2>
            <div className="divide-y divide-[#EFE4D6]">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm text-[#2B1810]">{rule.targetName}</p>
                    <p className="text-xs text-[#6E564B]">
                      {rule.scope === 'global' ? 'Règle générale' : 'Catégorie spécifique'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={rule.rate}
                        onChange={(e) => updateRuleRate(rule.id, Number(e.target.value))}
                        className="w-20 bg-[#FAF5EE] border border-[#E6D8C8] rounded-xl px-3 py-1.5 text-sm font-bold text-center tabular-nums"
                      />
                      <span className="text-sm font-semibold text-[#6E564B]">%</span>
                    </div>
                    <Button size="sm" onClick={() => saveRule(rule)}>
                      <Save className="w-3.5 h-3.5" />
                      Enregistrer
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ledger */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#2B1810]">
              Journal des commissions par commande
            </h2>
            <Table columns={orderColumns} data={orders} rowKey={(o) => o.id} />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
