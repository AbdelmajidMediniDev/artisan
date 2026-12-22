import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import type { Order, OrderStatus } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboardPage';
import { Table, type Column } from '../../components/ui/Table';
import { Badge, getOrderStatusTone } from '../../components/ui/Badge';

const STATUS_LIST: OrderStatus[] = [
  'En attente',
  'En préparation',
  'Expédiée',
  'Livrée',
  'Annulée',
];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [loading, setLoading] = useState(true);
  const { notify } = useCart();

  useEffect(() => {
    apiRequest<Order[]>('/api/admin/orders')
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      const updated = await apiRequest<Order>(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      notify(`Commande ${updated.orderNumber} : ${status}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const filtered =
    statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  const columns: Column<Order>[] = [
    {
      key: 'num',
      header: 'Commande',
      render: (o) => <span className="font-mono font-semibold text-xs">{o.orderNumber}</span>,
    },
    {
      key: 'client',
      header: 'Client',
      render: (o) => (
        <div>
          <p className="font-medium text-[#2B1810]">{o.customerName}</p>
          <p className="text-xs text-[#6E564B]">{o.shippingAddress.city}</p>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (o) => <span className="font-bold tabular-nums">{o.total} DT</span>,
    },
    {
      key: 'commission',
      header: 'Commission',
      align: 'right',
      render: (o) => (
        <span className="text-xs font-semibold text-[#1E6B45] tabular-nums">
          {o.commissionAmount} DT ({o.commissionRate}%)
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      render: (o) => <Badge tone={getOrderStatusTone(o.status)}>{o.status}</Badge>,
    },
    {
      key: 'manage',
      header: 'Mettre à jour',
      align: 'right',
      render: (o) => (
        <select
          value={o.status}
          onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
          className="bg-[#FAF5EE] border border-[#E6D8C8] rounded-xl px-2.5 py-1.5 text-xs font-semibold"
        >
          {STATUS_LIST.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <DashboardLayout
      variant="admin"
      title="Toutes les Commandes"
      subtitle="Suivi des transactions et commissions plateforme"
      items={ADMIN_NAV}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {(['all', ...STATUS_LIST] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#9A3F23] text-white'
                  : 'bg-[#FFFDF9] border border-[#E6D8C8] text-[#4E382E]'
              }`}
            >
              {st === 'all' ? 'Toutes' : st}
            </button>
          ))}
        </div>

        <Table columns={columns} data={filtered} rowKey={(o) => o.id} loading={loading} />
      </div>
    </DashboardLayout>
  );
}
