import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import type { Order, OrderStatus } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { SELLER_NAV } from './SellerDashboardPage';
import { Table, type Column } from '../../components/ui/Table';
import { Badge, getOrderStatusTone } from '../../components/ui/Badge';

const STATUS_OPTIONS: OrderStatus[] = [
  'En attente',
  'En préparation',
  'Expédiée',
  'Livrée',
  'Annulée',
];

export function SellerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { notify } = useCart();

  useEffect(() => {
    apiRequest<Order[]>('/api/seller/orders')
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const updated = await apiRequest<Order>(`/api/seller/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      notify(`Statut mis à jour : ${status}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur de mise à jour', 'error');
    }
  };

  const columns: Column<Order>[] = [
    {
      key: 'number',
      header: 'Commande',
      render: (o) => <span className="font-mono font-semibold">{o.orderNumber}</span>,
    },
    {
      key: 'customer',
      header: 'Client',
      render: (o) => (
        <div>
          <p className="font-medium text-[#2B1810]">{o.customerName}</p>
          <p className="text-xs text-[#6E564B]">{o.shippingAddress.city}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (o) => new Date(o.createdAt).toLocaleDateString('fr-FR'),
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
      render: (o) => <Badge tone={getOrderStatusTone(o.status)}>{o.status}</Badge>,
    },
    {
      key: 'action',
      header: 'Modifier statut',
      align: 'right',
      render: (o) => (
        <select
          value={o.status}
          onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
          className="bg-[#FAF5EE] border border-[#E6D8C8] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#2B1810] focus:outline-none focus:border-[#9A3F23]"
        >
          {STATUS_OPTIONS.map((st) => (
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
      variant="seller"
      title="Mes Commandes"
      subtitle="Gérez les expéditions de votre atelier"
      items={SELLER_NAV}
    >
      <Table
        columns={columns}
        data={orders}
        rowKey={(o) => o.id}
        loading={loading}
        emptyMessage="Aucune commande reçue pour le moment."
      />
    </DashboardLayout>
  );
}
