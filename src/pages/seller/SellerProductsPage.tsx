import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import type { Category, Product } from '../../types';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { SELLER_NAV } from './SellerDashboardPage';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Table, type Column } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { MultiPhotoUpload } from '../../components/ui/PhotoUpload';

const STUDIO_IMAGES = [
  { label: 'Vase bleu Nabeul', url: '/src/assets/images/product_blue_vase_1796151328222.jpg' },
  { label: 'Panier Couffa', url: '/src/assets/images/product_woven_basket_1796151328616.jpg' },
  { label: 'Tapis berbère', url: '/src/assets/images/product_berber_rug_1796151329269.jpg' },
  { label: 'Bijoux en argent', url: '/src/assets/images/product_silver_jewelry_1796151329593.jpg' },
  { label: 'Poterie atelier', url: '/src/assets/images/banner_artisan_potter_1796151329976.jpg' },
];

export function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Poterie');
  const [price, setPrice] = useState('65');
  const [stock, setStock] = useState('10');
  const [dimensions, setDimensions] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([STUDIO_IMAGES[0].url]);
  const [saving, setSaving] = useState(false);

  const [aiDraft, setAiDraft] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiTranslations, setAiTranslations] = useState<{
    seoKeywords: string[];
    nameAr: string;
    descriptionAr: string;
    nameEn: string;
    descriptionEn: string;
  } | null>(null);

  const { notify } = useCart();

  const loadData = () => {
    setLoading(true);
    Promise.all([
      apiRequest<Product[]>('/api/seller/products'),
      apiRequest<Category[]>('/api/categories'),
    ])
      .then(([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCategory(categories[0]?.name || 'Poterie');
    setPrice('65');
    setStock('10');
    setDimensions('');
    setDescription('');
    setImages([STUDIO_IMAGES[0].url]);
    setAiDraft('');
    setAiTranslations(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setCategory(p.category);
    setPrice(String(p.price));
    setStock(String(p.stock));
    setDimensions(p.dimensions || '');
    setDescription(p.description);
    setImages(p.images.length > 0 ? p.images : [STUDIO_IMAGES[0].url]);
    setAiDraft('');
    setAiTranslations(null);
    setModalOpen(true);
  };

  const handleAiGenerateListing = async () => {
    const promptText = aiDraft.trim() || name.trim();
    if (promptText.length < 4) {
      notify('Décrivez brièvement votre pièce (ex: plateau cuivre ciselé Kairouan) avant de lancer l’IA.', 'error');
      return;
    }
    setAiGenerating(true);
    try {
      const res = await apiRequest<{
        name: string;
        description: string;
        dimensions: string;
        seoKeywords: string[];
        nameAr: string;
        descriptionAr: string;
        nameEn: string;
        descriptionEn: string;
      }>('/api/ai/seller/generate-listing', {
        method: 'POST',
        body: JSON.stringify({ draftPrompt: promptText, category }),
      });
      setName(res.name);
      setDescription(res.description);
      if (!dimensions.trim() && res.dimensions) {
        setDimensions(res.dimensions);
      }
      setAiTranslations({
        seoKeywords: res.seoKeywords,
        nameAr: res.nameAr,
        descriptionAr: res.descriptionAr,
        nameEn: res.nameEn,
        descriptionEn: res.descriptionEn,
      });
      notify('Fiche produit et traductions générées avec succès !');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur lors de la génération IA.', 'error');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      notify('Veuillez ajouter au moins une photo du produit.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name,
        category,
        price: Number(price),
        stock: Number(stock),
        dimensions,
        description,
        images,
      };
      if (editing) {
        const updated = await apiRequest<Product>(`/api/seller/products/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        notify('Produit mis à jour !');
      } else {
        const created = await apiRequest<Product>('/api/seller/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setProducts((prev) => [created, ...prev]);
        notify('Nouveau produit publié !');
      }
      setModalOpen(false);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, prodName: string) => {
    try {
      await apiRequest(`/api/seller/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify(`${prodName} supprimé`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur de suppression', 'error');
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const columns: Column<Product>[] = [
    {
      key: 'product',
      header: 'Produit',
      render: (p) => (
        <div className="flex items-center gap-3">
          <img
            src={p.images[0]}
            alt={p.name}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-xl object-cover border border-[#E6D8C8] shrink-0"
          />
          <div>
            <p className="font-semibold text-[#2B1810]">{p.name}</p>
            <p className="text-xs text-[#6E564B]">{p.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Prix',
      align: 'right',
      render: (p) => <span className="font-bold tabular-nums">{p.price} DT</span>,
    },
    {
      key: 'stock',
      header: 'Stock',
      align: 'center',
      render: (p) => (
        <Badge tone={p.stock > 5 ? 'success' : p.stock > 0 ? 'warning' : 'danger'}>
          {p.stock > 0 ? `${p.stock} en stock` : 'Épuisé'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (p) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(p)}
            aria-label={`Modifier ${p.name}`}
            className="p-2 rounded-lg text-[#4E382E] hover:bg-[#F4EBDD] cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(p.id, p.name)}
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
      variant="seller"
      title="Mes Produits"
      subtitle={`${products.length} créations dans votre catalogue`}
      items={SELLER_NAV}
      rightAction={
        <Button size="sm" onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Ajouter un produit
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="max-w-sm">
          <Input
            placeholder="Rechercher un produit..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
        </div>

        <Table
          columns={columns}
          data={filtered}
          rowKey={(p) => p.id}
          loading={loading}
          emptyMessage="Vous n'avez pas encore ajouté de produit."
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Modifier le produit' : 'Ajouter un produit'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Assistant IA Rédaction & SEO */}
          <div className="rounded-xl bg-[#FAF5EE] border border-[#E6D8C8] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#4A1610]">
                <Sparkles className="w-4 h-4 text-[#9A3F23]" />
                <span>Assistant IA Vendeur (Rédaction, SEO & Traduction FR/AR/EN)</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiDraft}
                onChange={(e) => setAiDraft(e.target.value)}
                maxLength={500}
                placeholder="Décrivez en quelques mots (FR, arabe ou derja) : ex. Vase bleu Nabeul peint à la main..."
                className="flex-1 text-xs bg-[#FFFDF9] border border-[#E6D8C8] rounded-xl px-3 py-2 text-[#2B1810] placeholder:text-[#6E564B]/70 focus:outline-none focus:border-[#9A3F23]"
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleAiGenerateListing}
                disabled={aiGenerating}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#9A3F23]" />
                {aiGenerating ? 'Génération...' : 'Générer la fiche IA'}
              </Button>
            </div>
            {aiTranslations && (
              <div className="pt-2 border-t border-[#E6D8C8] space-y-2 text-[11px] text-[#4E382E]">
                <div className="flex flex-wrap gap-1">
                  {aiTranslations.seoKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-full bg-[#FFFDF9] border border-[#E6D8C8] text-[#9A3F23]"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="p-2 rounded-lg bg-[#FFFDF9] border border-[#E6D8C8]" dir="rtl">
                    <p className="font-bold text-[#2B1810]">{aiTranslations.nameAr}</p>
                    <p className="text-[#6E564B] line-clamp-2">{aiTranslations.descriptionAr}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-[#FFFDF9] border border-[#E6D8C8]">
                    <p className="font-bold text-[#2B1810]">{aiTranslations.nameEn}</p>
                    <p className="text-[#6E564B] line-clamp-2">{aiTranslations.descriptionEn}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom du produit"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Select
              label="Catégorie"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Input
              label="Prix (DT)"
              type="number"
              min={1}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              label="Stock disponible"
              type="number"
              min={0}
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>

          <Input
            label="Dimensions / Poids"
            placeholder="ex: Hauteur 28 cm · Diamètre 16 cm"
            value={dimensions}
            onChange={(e) => setDimensions(e.target.value)}
          />

          <MultiPhotoUpload images={images} onChange={setImages} />

          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-[#6E564B]">
              Ou ajouter depuis la galerie studio :
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STUDIO_IMAGES.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => {
                    if (!images.includes(img.url) && images.length < 5) {
                      setImages([...images, img.url]);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF5EE] hover:bg-[#F4EBDD] border border-[#E6D8C8] text-[11px] text-[#4E382E] cursor-pointer"
                >
                  + {img.label}
                </button>
              ))}
            </div>
          </div>

          <Textarea
            label="Description artisanale"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : editing ? 'Mettre à jour' : 'Publier'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
