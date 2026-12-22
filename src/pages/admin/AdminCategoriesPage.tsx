import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import type { Category } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboardPage';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Table, type Column } from '../../components/ui/Table';
import { PhotoUpload } from '../../components/ui/PhotoUpload';

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/src/assets/images/product_blue_vase_1796151328222.jpg');
  const [saving, setSaving] = useState(false);
  const { notify } = useCart();

  const load = () => {
    setLoading(true);
    apiRequest<Category[]>('/api/admin/categories')
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setImage('/src/assets/images/product_blue_vase_1796151328222.jpg');
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setImage(c.image || '/src/assets/images/product_blue_vase_1796151328222.jpg');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const updated = await apiRequest<Category>(`/api/admin/categories/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify({ name, description, image }),
        });
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
        notify('Catégorie mise à jour');
      } else {
        const created = await apiRequest<Category>('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify({ name, description, image }),
        });
        setCategories((prev) => [...prev, { ...created, productCount: 0 }]);
        notify('Nouvelle catégorie créée');
      }
      setModalOpen(false);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Category) => {
    try {
      await apiRequest(`/api/admin/categories/${c.id}`, { method: 'DELETE' });
      setCategories((prev) => prev.filter((item) => item.id !== c.id));
      notify(`${c.name} supprimée`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const columns: Column<Category>[] = [
    {
      key: 'name',
      header: 'Catégorie',
      render: (c) => (
        <div className="flex items-center gap-3">
          <img
            src={c.image}
            alt={c.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-xl object-cover border border-[#E6D8C8]"
          />
          <div>
            <p className="font-semibold text-[#2B1810]">{c.name}</p>
            <p className="text-xs text-[#6E564B] font-mono">/{c.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'desc',
      header: 'Description',
      render: (c) => <span className="text-xs text-[#4E382E]">{c.description}</span>,
    },
    {
      key: 'count',
      header: 'Produits',
      align: 'center',
      render: (c) => <span className="font-semibold tabular-nums">{c.productCount ?? 0}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(c)}
            className="p-2 rounded-lg text-[#4E382E] hover:bg-[#F4EBDD] cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(c)}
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
      title="Gestion des Catégories"
      subtitle="Organisez les rayons artisanaux de la boutique"
      items={ADMIN_NAV}
      rightAction={
        <Button size="sm" onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Nouvelle catégorie
        </Button>
      }
    >
      <Table columns={columns} data={categories} rowKey={(c) => c.id} loading={loading} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <PhotoUpload
            label="Photo de la catégorie"
            shape="square"
            value={image}
            onChange={setImage}
          />
          <Input
            label="Nom de la catégorie"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Textarea
            label="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
