import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import type { Artisan } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { SELLER_NAV } from './SellerDashboardPage';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { PhotoUpload } from '../../components/ui/PhotoUpload';

export function SellerSettingsPage() {
  const { updateArtisanLocal } = useAuth();
  const { notify } = useCart();

  const [shopName, setShopName] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [banner, setBanner] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<Artisan>('/api/seller/settings')
      .then((art) => {
        setShopName(art.shopName);
        setCity(art.city);
        setRegion(art.region);
        setSpecialty(art.specialty);
        setPhone(art.phone);
        setBio(art.bio);
        setAvatar(art.avatar || '');
        setBanner(art.banner || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiRequest<Artisan>('/api/seller/settings', {
        method: 'PUT',
        body: JSON.stringify({ shopName, city, region, specialty, phone, bio, avatar, banner }),
      });
      updateArtisanLocal(updated);
      notify('Profil et photos de la boutique enregistrés !');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur d’enregistrement', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      variant="seller"
      title="Mon profil & Boutique"
      subtitle="Personnalisez la vitrine publique et les visuels de votre atelier"
      items={SELLER_NAV}
    >
      {loading ? (
        <div className="h-72 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="max-w-2xl bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <PhotoUpload
            label="Photo de profil de l'atelier (Avatar)"
            shape="circle"
            value={avatar}
            onChange={setAvatar}
            placeholderInitial={shopName?.charAt(0).toUpperCase() || 'A'}
          />

          <PhotoUpload
            label="Bannière de votre boutique"
            shape="banner"
            value={banner}
            onChange={setBanner}
          />

          <Input
            label="Nom de l'atelier / boutique"
            required
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Ville" required value={city} onChange={(e) => setCity(e.target.value)} />
            <Input label="Région" value={region} onChange={(e) => setRegion(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Spécialité artisanale"
              required
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
            />
            <Input label="Téléphone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <Textarea
            label="Présentation de l'atelier"
            rows={4}
            required
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
          <div className="pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </Button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
