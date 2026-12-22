import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { BrandName, Logo } from '../components/ui/Logo';
import { SeoHead } from '../components/seo/SeoHead';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { notify } = useCart();
  const navigate = useNavigate();

  const submitLogin = async (loginEmail: string, loginPass: string) => {
    setError('');
    setLoading(true);
    try {
      const { user } = await login(loginEmail, loginPass);
      notify(`Bienvenue ${user.name} !`);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'seller') navigate('/seller/dashboard');
      else navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-10">
      <SeoHead title="Connexion — Artisan.tn" description="Connectez-vous à votre compte Artisan.tn" noindex />
      <div className="w-full max-w-4xl bg-[#FFFDF9] border border-[#E6D8C8] rounded-3xl overflow-hidden shadow-lg grid grid-cols-1 md:grid-cols-12">
        {/* Left Visual Split */}
        <div className="md:col-span-5 relative min-h-[220px] bg-[#5E1D16]">
          <img
            src="/src/assets/images/banner_artisan_potter_1796151329976.jpg"
            alt="Artisanat tunisien"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#4A1610]/90 via-[#4A1610]/45 to-transparent" />
          <div className="relative z-10 h-full p-7 flex flex-col justify-end text-white space-y-2">
            <h2 className="font-display text-2xl font-bold leading-snug">
              Bienvenue sur <BrandName tone="light" />
            </h2>
            <p className="text-xs text-[#EBD8C5]">
              Connectez-vous pour suivre vos commandes ou gérer votre atelier artisanal.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="md:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <Logo size="md" />
            <h1 className="font-display text-2xl font-bold text-[#2B1810] pt-2">
              Bienvenue !
            </h1>
            <p className="text-xs text-[#6E564B]">Connectez-vous à votre compte</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FCEAEA] border border-[#F4C4C4] text-xs text-[#8E2222] font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Adresse e-mail"
              type="email"
              required
              placeholder="exemple@artisan.tn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-4 h-4" />}
            />
            <Input
              label="Mot de passe"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-4 h-4" />}
            />

            <Button type="submit" fullWidth size="lg" disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </Button>
          </form>

          {/* Quick Demo Role Buttons */}
          <div className="pt-4 border-t border-[#EFE4D6] space-y-2.5">
            <p className="text-[11px] font-semibold text-[#6E564B] text-center uppercase tracking-wide">
              Accès rapide démonstration (mot de passe : Artisan2026!)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => submitLogin('client@artisan.tn', 'Artisan2026!')}
                className="px-2.5 py-2 rounded-xl border border-[#E6D8C8] bg-[#FAF5EE] hover:border-[#9A3F23] text-xs font-semibold text-[#2B1810] cursor-pointer transition-colors"
              >
                Client
              </button>
              <button
                type="button"
                onClick={() => submitLogin('vendeur@artisan.tn', 'Artisan2026!')}
                className="px-2.5 py-2 rounded-xl border border-[#E6D8C8] bg-[#FAF5EE] hover:border-[#9A3F23] text-xs font-semibold text-[#2B1810] cursor-pointer transition-colors"
              >
                Vendeur
              </button>
              <button
                type="button"
                onClick={() => submitLogin('admin@artisan.tn', 'Artisan2026!')}
                className="px-2.5 py-2 rounded-xl border border-[#E6D8C8] bg-[#FAF5EE] hover:border-[#9A3F23] text-xs font-semibold text-[#2B1810] cursor-pointer transition-colors"
              >
                Admin
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-[#6E564B]">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-semibold text-[#9A3F23] hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
