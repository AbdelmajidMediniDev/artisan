import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Printer } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { downloadPaymentReceipt, printPaymentReceipt } from '../../lib/receipt';
import { useCart } from '../../context/CartContext';
import type { Order } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { CUSTOMER_NAV } from './AccountDashboardPage';
import { Badge, getOrderStatusTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

export function AccountOrdersPage() {
  const { notify } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    apiRequest<Order[]>('/api/orders/my')
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      variant="customer"
      title="Mes Commandes"
      subtitle="Suivez l'expédition de vos pièces artisanales"
      items={CUSTOMER_NAV}
    >
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-12 text-center space-y-4">
          <p className="font-display text-lg font-bold text-[#2B1810]">
            Aucune commande trouvée
          </p>
          <Link to="/products">
            <Button>Explorer la boutique</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono font-bold text-sm text-[#2B1810]">
                    Commande #{ord.orderNumber}
                  </span>
                  <span className="text-xs text-[#6E564B]">
                    {new Date(ord.createdAt).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <Badge tone={getOrderStatusTone(ord.status)}>{ord.status}</Badge>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {ord.items.map((it, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-[#FAF5EE] px-2.5 py-1.5 rounded-xl border border-[#EFE4D6]">
                      <img
                        src={it.image}
                        alt={it.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-lg object-cover"
                      />
                      <div className="text-xs">
                        <p className="font-semibold text-[#2B1810]">{it.name}</p>
                        <p className="text-[#6E564B] tabular-nums">
                          {it.quantity} × {it.price} DT
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#EFE4D6]">
                <div className="text-right">
                  <p className="text-xs text-[#6E564B]">Total</p>
                  <p className="text-lg font-bold text-[#9A3F23] tabular-nums">{ord.total} DT</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedOrder(ord)}
                >
                  Voir détails →
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Détails ${selectedOrder?.orderNumber || ''}`}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#6E564B]">Statut</span>
              <Badge tone={getOrderStatusTone(selectedOrder.status)}>
                {selectedOrder.status}
              </Badge>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAF5EE] border border-[#EFE4D6] space-y-1">
              <p className="font-semibold text-[#2B1810]">Adresse de livraison</p>
              <p className="text-[#4E382E]">{selectedOrder.shippingAddress.fullName}</p>
              <p className="text-[#6E564B]">
                {selectedOrder.shippingAddress.address}, {selectedOrder.shippingAddress.city}{' '}
                {selectedOrder.shippingAddress.postalCode}
              </p>
              <p className="text-[#6E564B]">{selectedOrder.shippingAddress.phone}</p>
            </div>

            <div className="divide-y divide-[#EFE4D6]">
              {selectedOrder.items.map((it, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#2B1810]">{it.name}</p>
                    <p className="text-xs text-[#6E564B]">
                      {it.artisanName} · Qté {it.quantity}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">{it.price * it.quantity} DT</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E6D8C8] space-y-1.5">
              <div className="flex justify-between text-[#6E564B]">
                <span>Sous-total</span>
                <span className="tabular-nums">{selectedOrder.subtotal} DT</span>
              </div>
              <div className="flex justify-between text-[#6E564B]">
                <span>Livraison</span>
                <span className="tabular-nums">{selectedOrder.shippingFee} DT</span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#2B1810] pt-1">
                <span>Total</span>
                <span className="text-[#9A3F23] tabular-nums">{selectedOrder.total} DT</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <Button
                type="button"
                className="flex-1"
                onClick={() => {
                  downloadPaymentReceipt(selectedOrder);
                  notify('Reçu de paiement téléchargé !');
                }}
              >
                <Download className="w-4 h-4" />
                Télécharger le reçu
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="sm:w-auto"
                onClick={async () => {
                  const res = await printPaymentReceipt(selectedOrder);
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
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
