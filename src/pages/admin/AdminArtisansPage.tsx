import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ExternalLink } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import type { Artisan, ArtisanStatus } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboardPage';
import { Table, type Column } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PhotoUpload } from '../../components/ui/PhotoUpload';

type EnrichedArtisan = Artisan & { productCount?: number };

export function AdminArtisansPage() {
  const [artisans, setArtisans] = useState<EnrichedArtisan[]>([]);
  const [loading, setLoading] = useState(true);
  const [photoTarget, setPhotoTarget] = useState<EnrichedArtisan | null>(null);
  const [editAvatar, setEditAvatar] = useState('');
  const [editBanner, setEditBanner] = useState('');
  const [savingPhotos, setSavingPhotos] = useState(false);
  const { notify } = useCart();

  useEffect(() => {
    apiRequest<EnrichedArtisan[]>('/api/admin/artisans')
      .then(setArtisans)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openPhotoModal = (a: EnrichedArtisan) => {
    setPhotoTarget(a);
    setEditAvatar(a.avatar || '');
    setEditBanner(a.banner || '');
  };

  const handleSavePhotos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoTarget) return;
    setSavingPhotos(true);
    try {
      const updated = await apiRequest<EnrichedArtisan>(`/api/admin/artisans/${photoTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ avatar: editAvatar, banner: editBanner }),
      });
      setArtisans((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
      notify('Photos de l’atelier mises à jour');
      setPhotoTarget(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    } finally {
      setSavingPhotos(false);
    }
  };

  const updateStatus = async (id: string, status: ArtisanStatus) => {
    try {
      const updated = await apiRequest<EnrichedArtisan>(`/api/admin/artisans/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setArtisans((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
      notify(`Statut artisan mis à jour : ${status}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const updateCommission = async (id: string, commissionRate: number) => {
    try {
      const updated = await apiRequest<EnrichedArtisan>(`/api/admin/artisans/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ commissionRate }),
      });
      setArtisans((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
      notify(`Commission mise à jour : ${commissionRate}%`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const columns: Column<EnrichedArtisan>[] = [
    {
      key: 'shop',
      header: 'Atelier',
      render: (a) => (
        <div className="flex items-center gap-3">
          <img
            src={a.avatar}
            alt={a.shopName}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-xl object-cover border border-[#E6D8C8]"
          />
          <div>
            <p className="font-semibold text-[#2B1810]">{a.shopName}</p>
            <p className="text-xs text-[#6E564B]">
              {a.ownerName} · {a.city}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'specialty',
      header: 'Spécialité',
      render: (a) => <span className="text-xs text-[#4E382E]">{a.specialty}</span>,
    },
    {
      key: 'commission',
      header: 'Commission',
      align: 'center',
      render: (a) => (
        <select
          value={a.commissionRate}
          onChange={(e) => updateCommission(a.id, Number(e.target.value))}
          className="bg-[#FAF5EE] border border-[#E6D8C8] rounded-xl px-2 py-1 text-xs font-semibold tabular-nums"
        >
          {[8, 10, 12, 15, 18].map((r) => (
            <option key={r} value={r}>
              {r}%
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      render: (a) => (
        <Badge
          tone={
            a.status === 'approved'
              ? 'success'
              : a.status === 'pending'
              ? 'warning'
              : 'danger'
          }
        >
          {a.status === 'approved'
            ? 'Approuvé'
            : a.status === 'pending'
            ? 'En attente'
            : 'Suspendu'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (a) => (
        <div className="inline-flex items-center gap-2">
          {a.status !== 'approved' && (
            <Button size="sm" onClick={() => updateStatus(a.id, 'approved')}>
              Approuver
            </Button>
          )}
          {a.status === 'approved' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => updateStatus(a.id, 'suspended')}
            >
              Suspendre
            </Button>
          )}
          <button
            type="button"
            onClick={() => openPhotoModal(a)}
            title="Modifier les photos"
            aria-label={`Modifier les photos de ${a.shopName}`}
            className="p-2 rounded-lg text-[#4E382E] hover:bg-[#F4EBDD] cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
          <Link
            to={`/artisans/${a.id}`}
            aria-label={`Voir ${a.shopName}`}
            className="p-2 rounded-lg text-[#9A3F23] hover:bg-[#FAF5EE]"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      variant="admin"
      title="Gestion des Artisans"
      subtitle="Validation des ateliers et taux de commission personnalisés"
      items={ADMIN_NAV}
    >
      <Table columns={columns} data={artisans} rowKey={(a) => a.id} loading={loading} />

      <Modal
        open={Boolean(photoTarget)}
        onClose={() => setPhotoTarget(null)}
        title={`Visuels — ${photoTarget?.shopName || ''}`}
        maxWidth="lg"
      >
        <form onSubmit={handleSavePhotos} className="space-y-4">
          <PhotoUpload
            label="Photo de profil (Avatar)"
            shape="circle"
            value={editAvatar}
            onChange={setEditAvatar}
            placeholderInitial={photoTarget?.shopName?.charAt(0).toUpperCase() || 'A'}
          />
          <PhotoUpload
            label="Bannière de boutique"
            shape="banner"
            value={editBanner}
            onChange={setEditBanner}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPhotoTarget(null)}>
              Annuler
            </Button>
            <Button type="submit" disabled={savingPhotos}>
              {savingPhotos ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
