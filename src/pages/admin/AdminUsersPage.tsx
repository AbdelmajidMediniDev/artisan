import React, { useEffect, useState } from 'react';
import { Camera, Search } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import type { User, UserRole } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboardPage';
import { Input } from '../../components/ui/Input';
import { Table, type Column } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PhotoUpload } from '../../components/ui/PhotoUpload';

export function AdminUsersPage() {
  const { user: currentUser, updateUserLocal } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [loading, setLoading] = useState(true);
  const [photoTarget, setPhotoTarget] = useState<User | null>(null);
  const [editAvatar, setEditAvatar] = useState('');
  const [savingPhoto, setSavingPhoto] = useState(false);
  const { notify } = useCart();

  useEffect(() => {
    apiRequest<User[]>('/api/admin/users')
      .then(setUsers)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openPhotoModal = (u: User) => {
    setPhotoTarget(u);
    setEditAvatar(u.avatar || '');
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoTarget || !editAvatar) return;
    setSavingPhoto(true);
    try {
      const updated = await apiRequest<User>(`/api/admin/users/${photoTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ avatar: editAvatar }),
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      if (currentUser?.id === updated.id) {
        updateUserLocal(updated);
      }
      notify('Photo de profil mise à jour');
      setPhotoTarget(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    } finally {
      setSavingPhoto(false);
    }
  };

  const toggleActive = async (user: User) => {
    try {
      const updated = await apiRequest<User>(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !user.active }),
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      notify(updated.active ? 'Compte activé' : 'Compte suspendu', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const changeRole = async (user: User, role: UserRole) => {
    try {
      const updated = await apiRequest<User>(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      notify(`Rôle mis à jour : ${role}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur', 'error');
    }
  };

  const filtered = users.filter((u) => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Utilisateur',
      render: (u) => (
        <div className="flex items-center gap-3">
          {u.avatar ? (
            <img
              src={u.avatar}
              alt={u.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-[#E6D8C8] shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#F4EBDD] text-[#9A3F23] font-bold text-xs flex items-center justify-center shrink-0">
              {u.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-semibold text-[#2B1810]">{u.name}</p>
            <p className="text-xs text-[#6E564B]">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'city',
      header: 'Ville',
      render: (u) => <span className="text-sm">{u.city || '—'}</span>,
    },
    {
      key: 'role',
      header: 'Rôle',
      render: (u) => (
        <select
          value={u.role}
          onChange={(e) => changeRole(u, e.target.value as UserRole)}
          className="bg-[#FAF5EE] border border-[#E6D8C8] rounded-xl px-2.5 py-1 text-xs font-semibold text-[#2B1810]"
        >
          <option value="customer">Client</option>
          <option value="seller">Vendeur</option>
          <option value="admin">Admin</option>
        </select>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      render: (u) => (
        <Badge tone={u.active ? 'success' : 'danger'}>
          {u.active ? 'Actif' : 'Suspendu'}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (u) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => openPhotoModal(u)}
            title="Modifier la photo"
            aria-label={`Modifier la photo de ${u.name}`}
            className="p-2 rounded-lg text-[#4E382E] hover:bg-[#F4EBDD] cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
          <Button
            size="sm"
            variant={u.active ? 'secondary' : 'primary'}
            onClick={() => toggleActive(u)}
          >
            {u.active ? 'Suspendre' : 'Activer'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      variant="admin"
      title="Gestion des Utilisateurs"
      subtitle={`${users.length} comptes enregistrés`}
      items={ADMIN_NAV}
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="max-w-sm w-full">
            <Input
              placeholder="Rechercher par nom ou e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="flex items-center gap-2">
            {(['all', 'customer', 'seller', 'admin'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  roleFilter === r
                    ? 'bg-[#9A3F23] text-white'
                    : 'bg-[#FFFDF9] border border-[#E6D8C8] text-[#4E382E]'
                }`}
              >
                {r === 'all'
                  ? 'Tous'
                  : r === 'customer'
                  ? 'Clients'
                  : r === 'seller'
                  ? 'Vendeurs'
                  : 'Admins'}
              </button>
            ))}
          </div>
        </div>

        <Table columns={columns} data={filtered} rowKey={(u) => u.id} loading={loading} />
      </div>

      <Modal
        open={Boolean(photoTarget)}
        onClose={() => setPhotoTarget(null)}
        title={`Photo de profil — ${photoTarget?.name || ''}`}
      >
        <form onSubmit={handleSavePhoto} className="space-y-4">
          <PhotoUpload
            label="Photo de profil"
            shape="circle"
            value={editAvatar}
            onChange={setEditAvatar}
            placeholderInitial={photoTarget?.name?.charAt(0).toUpperCase() || 'A'}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPhotoTarget(null)}>
              Annuler
            </Button>
            <Button type="submit" disabled={savingPhoto || !editAvatar}>
              {savingPhoto ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
