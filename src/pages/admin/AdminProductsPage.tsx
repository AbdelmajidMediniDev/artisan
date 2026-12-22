import React, { useEffect, useState } from 'react';
import { Camera, Search, Star, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import type { Product } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboardPage';
import { Input } from '../../components/ui/Input';
import { Table, type Column } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { MultiPhotoUpload } from '../../components/ui/PhotoUpload';

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [photoTarget, setPhotoTarget] = useState<Product | null>(null);
  const [editImages, setEditImages] = useState<string[]>([]);
  const [savingPhotos, setSavingPhotos] = useState(false);
  const { notify } = useCart();

  useEffect(() => {
    apiRequest<Product[]>('/api/admin/products')
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openPhotoModal = (p: Product) => {
    setPhotoTarget(p);
    setEditImages(p.images || []);
  };

  const handleSavePhotos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoTarget || editImages.length === 0) {
      notify('Veuillez conserver ou importer au moins une photo.', 'error');
      return;
    }
    setSavingPhotos(true);
    try {
      const updated = await apiRequest<Product>(`/api/admin/products/${photoTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ images: editImages }),
      });
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      notify('Photos du produit mises à jour');
      setPhotoTarget(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    } finally {
      setSavingPhotos(false);
    }
  };

  const toggleFeatured = async (p: Product) => {
    try {
      const updated = await apiRequest<Product>(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ featured: !p.featured }),
      });
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      notify(updated.featured ? 'Mis en avant sur l’accueil' : 'Retiré de la une', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const toggleApproved = async (p: Product) => {
    try {
      const updated = await apiRequest<Product>(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ approved: !p.approved }),
      });
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      notify(updated.approved ? 'Produit approuvé' : 'Produit masqué', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const handleDelete = async (p: Product) => {
    try {
      await apiRequest(`/api/admin/products/${p.id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
      notify(`${p.name} supprimé`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.artisanName.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const columns: Column<Product>[] = [
    {
      key: 'name',
      header: 'Produit',
      render: (p) => (
        <div className="flex items-center gap-3">
          <img
            src={p.images[0]}
            alt={p.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-xl object-cover border border-[#E6D8C8]"
          />
          <div>
            <p className="font-semibold text-[#2B1810]">{p.name}</p>
            <p className="text-xs text-[#6E564B]">{p.artisanName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'cat',
      header: 'Catégorie',
      render: (p) => <span className="text-xs font-medium">{p.category}</span>,
    },
    {
      key: 'price',
      header: 'Prix',
      align: 'right',
      render: (p) => <span className="font-bold tabular-nums">{p.price} DT</span>,
    },
    {
      key: 'status',
      header: 'Statut',
      render: (p) => (
        <Badge tone={p.approved ? 'success' : 'warning'}>
          {p.approved ? 'Publié' : 'Masqué'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Modération',
      align: 'right',
      render: (p) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => openPhotoModal(p)}
            title="Modifier les photos"
            aria-label={`Modifier les photos de ${p.name}`}
            className="p-2 rounded-lg text-[#4E382E] hover:bg-[#F4EBDD] cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleFeatured(p)}
            title="Mettre en avant"
            className={`p-2 rounded-lg cursor-pointer ${
              p.featured ? 'text-[#E29D26] bg-[#FDF1DC]' : 'text-[#9A8579] hover:bg-[#FAF5EE]'
            }`}
          >
            <Star className={`w-4 h-4 ${p.featured ? 'fill-[#E29D26]' : ''}`} />
          </button>
          <Button size="sm" variant="secondary" onClick={() => toggleApproved(p)}>
            {p.approved ? 'Masquer' : 'Publier'}
          </Button>
          <button
            type="button"
            onClick={() => handleDelete(p)}
            aria-label={`Supprimer ${p.name}`}
            className="p-2 rounded-lg text-[#8E2222] hover:bg-[#FCEAEA] cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      variant="admin"
      title="Modération des Produits"
      subtitle={`${products.length} créations sur la marketplace`}
      items={ADMIN_NAV}
    >
      <div className="space-y-5">
        <div className="max-w-sm">
          <Input
            placeholder="Rechercher un produit, atelier ou catégorie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
        </div>
        <Table columns={columns} data={filtered} rowKey={(p) => p.id} loading={loading} />
      </div>

      <Modal
        open={Boolean(photoTarget)}
        onClose={() => setPhotoTarget(null)}
        title={`Photos — ${photoTarget?.name || ''}`}
        maxWidth="lg"
      >
        <form onSubmit={handleSavePhotos} className="space-y-4">
          <MultiPhotoUpload images={editImages} onChange={setEditImages} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPhotoTarget(null)}>
              Annuler
            </Button>
            <Button type="submit" disabled={savingPhotos}>
              {savingPhotos ? 'Enregistrement...' : 'Enregistrer les photos'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
