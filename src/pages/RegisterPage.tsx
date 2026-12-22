import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Mail, MapPin, Store, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { UserRole } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { BrandName, Logo } from '../components/ui/Logo';
import { SeoHead } from '../components/seo/SeoHead';

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole: UserRole = searchParams.get('role') === 'seller' ? 'seller' : 'customer';

  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [city, setCity] = useState('Nabeul');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { notify } = useCart();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user } = await register({
        name,
        email,
        password,
        role,
        shopName: role === 'seller' ? shopName : undefined,
        city: role === 'seller' ? city : undefined,
      });
      notify('Compte créé avec succès !');
      if (user.role === 'seller') navigate('/seller/dashboard');
      else navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-10">
      <SeoHead title="Créer un compte — Artisan.tn" description="Inscrivez-vous sur Artisan.tn" noindex />
      <div className="w-full max-w-4xl bg-[#FFFDF9] border border-[#E6D8C8] rounded-3xl overflow-hidden shadow-lg grid grid-cols-1 md:grid-cols-12">
        {/* Left Visual Split */}
        <div className="md:col-span-5 relative min-h-[220px] bg-[#5E1D16]">
          <img
            src="/src/assets/images/product_blue_vase_1796151328222.jpg"
            alt="Céramique tunisienne"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#4A1610]/90 via-[#4A1610]/45 to-transparent" />
          <div className="relative z-10 h-full p-7 flex flex-col justify-end text-white space-y-2">
            <h2 className="font-display text-2xl font-bold leading-snug">
              Rejoignez <BrandName tone="light" />
            </h2>
            <p className="text-xs text-[#EBD8C5]">
              Achetez des créations authentiques ou ouvrez votre boutique d&apos;artisan en quelques minutes.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="md:col-span-7 p-7 sm:p-10 space-y-5">
          <div className="flex flex-col items-center text-center space-y-1.5">
            <Logo size="md" />
            <h1 className="font-display text-2xl font-bold text-[#2B1810] pt-2">
              Créer un compte
            </h1>
            <p className="text-xs text-[#6E564B]">Rejoignez notre communauté tunisienne</p>
          </div>

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F4EBDD] rounded-xl">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                role === 'customer'
                  ? 'bg-[#FFFDF9] text-[#2B1810] shadow-xs'
                  : 'text-[#6E564B]'
              }`}
            >
              Client
            </button>
            <button
              type="button"
              onClick={() => setRole('seller')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                role === 'seller'
                  ? 'bg-[#FFFDF9] text-[#2B1810] shadow-xs'
                  : 'text-[#6E564B]'
              }`}
            >
              Artisan Vendeur
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FCEAEA] border border-[#F4C4C4] text-xs text-[#8E2222] font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Nom complet"
              required
              placeholder="Votre nom et prénom"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User className="w-4 h-4" />}
            />
            <Input
              label="Adresse e-mail"
              type="email"
              required
              placeholder="vous@exemple.tn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-4 h-4" />}
            />
            <Input
              label="Mot de passe (6 caractères min.)"
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-4 h-4" />}
            />

            {role === 'seller' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Input
                  label="Nom de votre atelier"
                  required
                  placeholder="Atelier Poterie..."
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  icon={<Store className="w-4 h-4" />}
                />
                <Input
                  label="Ville"
                  required
                  placeholder="Nabeul, Kairouan..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  icon={<MapPin className="w-4 h-4" />}
                />
              </div>
            )}

            <Button type="submit" fullWidth size="lg" disabled={loading}>
              {loading ? 'Création...' : "S'inscrire"}
            </Button>
          </form>

          <p className="text-center text-xs text-[#6E564B]">
            Déjà un compte ?{' '}
            <Link to="/login" className="font-semibold text-[#9A3F23] hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
