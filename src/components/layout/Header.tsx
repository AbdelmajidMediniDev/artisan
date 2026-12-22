import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Headphones,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useLanguage, type AppLang } from '../../context/LanguageContext';
import { Logo } from '../ui/Logo';

const NAV_CATEGORIES: { slug: string; labels: Record<AppLang, string> }[] = [
  { slug: 'poterie', labels: { fr: 'Poterie', ar: 'الفخار', en: 'Pottery' } },
  { slug: 'bijoux', labels: { fr: 'Bijoux', ar: 'المجوهرات', en: 'Jewelry' } },
  { slug: 'tapis', labels: { fr: 'Tapis', ar: 'الزرابي', en: 'Rugs' } },
  { slug: 'decoration', labels: { fr: 'Décoration', ar: 'الديكور', en: 'Home Decor' } },
  { slug: 'textiles', labels: { fr: 'Textiles', ar: 'المنسوجات', en: 'Textiles' } },
  { slug: 'ceramique', labels: { fr: 'Céramique', ar: 'الخزف', en: 'Ceramics' } },
  { slug: 'accessoires', labels: { fr: 'Accessoires', ar: 'الأكسسوارات', en: 'Accessories' } },
  { slug: 'artisanat-divers', labels: { fr: 'Artisanat divers', ar: 'صناعات متنوعة', en: 'Other Crafts' } },
];

export function Header() {
  const { user, artisan, isAuthenticated, logout } = useAuth();
  const profilePhoto =
    user?.role === 'seller' ? artisan?.avatar || user?.avatar : user?.avatar || artisan?.avatar;
  const { totalItems, favorites } = useCart();
  const { lang, t, localePath, switchLanguage } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(localePath(q ? `/products?q=${encodeURIComponent(q)}` : '/products'));
    setMobileMenuOpen(false);
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'seller') return '/seller/dashboard';
    return '/account';
  };

  const isActive = (path: string) => location.pathname === localePath(path);
  const startsWithLocale = (path: string) => {
    const localized = localePath(path);
    return location.pathname === localized || location.pathname.startsWith(`${localized}/`);
  };
  const headerSearchParams = new URLSearchParams(location.search);
  const isProductsPath = startsWithLocale('/products');
  const isPromoActive = isProductsPath && headerSearchParams.get('promo') === 'true';
  const isFavoritesActive = isProductsPath && headerSearchParams.get('favorites') === 'true';
  const isCategoriesActive = isProductsPath && !isPromoActive && !isFavoritesActive;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF5EE] border-b border-[#E6D8C8]">
      {/* Top Announcement Bar */}
      <div className="bg-[#5E1D16] text-[#FAF5EE] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 sm:gap-8 overflow-x-auto no-scrollbar">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Truck className="w-3.5 h-3.5 text-[#EBD8C5]" />
              {t.announcement.delivery}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 text-[#EBD8C5]" />
              {t.announcement.securePay}
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap">
              <Headphones className="w-3.5 h-3.5 text-[#EBD8C5]" />
              {t.announcement.support}
            </span>
          </div>
          <div className="flex items-center gap-1.5 font-medium text-[#EBD8C5] whitespace-nowrap shrink-0">
            {(['fr', 'ar', 'en'] as AppLang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => switchLanguage(code)}
                aria-label={`Switch language to ${code.toUpperCase()}`}
                aria-pressed={lang === code}
                className={`px-1.5 py-0.5 rounded text-[11px] uppercase transition-colors cursor-pointer ${
                  lang === code
                    ? 'bg-white/20 text-white font-bold'
                    : 'text-[#EBD8C5]/80 hover:text-white'
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
            <span aria-hidden="true" className="text-[#EBD8C5]/50">
              ·
            </span>
            <span>DT</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          {/* Mobile menu toggle + Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-[#2B1810] hover:bg-[#F4EBDD] cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to={localePath('/')} className="min-w-0 shrink">
              <Logo size="md" />
            </Link>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-xl items-center bg-white border border-[#E6D8C8] rounded-full p-1 ps-4 shadow-2xs focus-within:border-[#9A3F23] focus-within:ring-2 focus-within:ring-[#9A3F23]/15"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              aria-label={t.nav.searchLabel}
              className="flex-1 bg-transparent text-sm text-[#2B1810] placeholder:text-[#9A8579] focus:outline-none"
            />
            <button
              type="submit"
              aria-label={t.nav.searchLabel}
              className="w-9 h-9 rounded-full bg-[#6B2118] hover:bg-[#9A3F23] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Right Actions: Compte, Favoris, Panier */}
          <div className="flex items-center gap-1 sm:gap-4 shrink-0">
            {/* Account */}
            <div className="relative">
              {isAuthenticated && user ? (
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-xl hover:bg-[#F4EBDD] text-[#2B1810] transition-colors cursor-pointer"
                >
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover border border-[#DFCBB5] shadow-2xs shrink-0"
                    />
                  ) : (
                    <User className="w-5 h-5 text-[#5E1D16]" />
                  )}
                  <span className="hidden sm:inline text-xs font-semibold max-w-[96px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6E564B]" />
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-xl hover:bg-[#F4EBDD] text-[#2B1810] transition-colors"
                >
                  <User className="w-5 h-5 text-[#5E1D16]" />
                  <span className="hidden sm:inline text-xs font-semibold">{t.nav.account}</span>
                </Link>
              )}

              {accountMenuOpen && isAuthenticated && user && (
                <div
                  className="absolute end-0 mt-2 w-56 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl shadow-xl py-2 z-50"
                  onMouseLeave={() => setAccountMenuOpen(false)}
                >
                  <div className="px-4 py-2.5 border-b border-[#EFE4D6] flex items-center gap-2.5">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover border border-[#E6D8C8] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#F4EBDD] text-[#9A3F23] font-bold text-xs flex items-center justify-center shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#2B1810] truncate">{user.name}</p>
                      <p className="text-[11px] text-[#6E564B] capitalize">
                        {user.role === 'seller'
                          ? 'Artisan Vendeur'
                          : user.role === 'admin'
                          ? 'Administrateur'
                          : 'Client'}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={getDashboardPath()}
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#2B1810] hover:bg-[#FAF5EE]"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#9A3F23]" />
                    {t.nav.mySpace}
                  </Link>
                  {user.role === 'customer' && (
                    <Link
                      to="/account/orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#2B1810] hover:bg-[#FAF5EE]"
                    >
                      <ShoppingCart className="w-4 h-4 text-[#9A3F23]" />
                      {t.nav.myOrders}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setAccountMenuOpen(false);
                      navigate(localePath('/'));
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#8E2222] hover:bg-[#FCEAEA]/60 cursor-pointer text-start"
                  >
                    <LogOut className="w-4 h-4" />
                    {t.nav.logout}
                  </button>
                </div>
              )}
            </div>

            {/* Favorites */}
            <Link
              to={localePath('/products?favorites=true')}
              className="relative flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl hover:bg-[#F4EBDD] text-[#2B1810] transition-colors"
              aria-label={t.nav.favorites}
            >
              <div className="relative">
                <Heart className="w-5 h-5 text-[#5E1D16]" />
                {favorites.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#9A3F23] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {favorites.length}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-xs font-semibold">{t.nav.favorites}</span>
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 pl-2 pr-2.5 sm:px-2.5 py-1.5 rounded-xl hover:bg-[#F4EBDD] text-[#2B1810] transition-colors"
              aria-label={t.nav.cart}
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-[#5E1D16]" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#5E1D16] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-xs font-semibold">{t.nav.cart}</span>
            </Link>
          </div>
        </div>

        {/* Desktop Nav Row */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center justify-center gap-6 pt-3 mt-1 text-[13.5px] font-medium text-[#4E382E]"
        >
          <Link
            to={localePath('/')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0 ${
              isActive('/')
                ? 'bg-[#8B3A24] text-white shadow-xs'
                : 'hover:text-[#9A3F23]'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            {t.nav.home}
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCatMenuOpen(true)}
            onMouseLeave={() => setCatMenuOpen(false)}
          >
            <Link
              to={localePath('/products')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0 ${
                isCategoriesActive
                  ? 'bg-[#8B3A24] text-white'
                  : 'hover:text-[#9A3F23]'
              }`}
            >
              {t.nav.categories}
              <ChevronDown className="w-3.5 h-3.5" />
            </Link>
            {catMenuOpen && (
              <div className="absolute start-0 top-full pt-1 z-50">
                <div className="w-52 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl shadow-xl py-2">
                  <Link
                    to={localePath('/products')}
                    onClick={() => setCatMenuOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-[#9A3F23] hover:bg-[#FAF5EE]"
                  >
                    {t.nav.allShop}
                  </Link>
                  {NAV_CATEGORIES.map((c) => (
                    <Link
                      key={c.slug}
                      to={localePath(`/products?category=${c.slug}`)}
                      onClick={() => setCatMenuOpen(false)}
                      className="block px-4 py-1.5 text-sm text-[#2B1810] hover:bg-[#FAF5EE] hover:text-[#9A3F23]"
                    >
                      {c.labels[lang]}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to={localePath('/artisans')}
            className={`px-2 py-1.5 transition-colors whitespace-nowrap shrink-0 ${
              startsWithLocale('/artisans')
                ? 'text-[#9A3F23] font-semibold underline underline-offset-4'
                : 'hover:text-[#9A3F23]'
            }`}
          >
            {t.nav.artisans}
          </Link>
          <Link
            to={localePath('/products?promo=true')}
            className={`px-3 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0 ${
              isPromoActive
                ? 'bg-[#8B3A24] text-white shadow-xs'
                : 'hover:text-[#9A3F23]'
            }`}
          >
            {t.nav.promos}
          </Link>
          <Link
            to={localePath('/blog')}
            className={`px-2 py-1.5 transition-colors whitespace-nowrap shrink-0 ${
              startsWithLocale('/blog') ? 'text-[#9A3F23] font-semibold underline underline-offset-4' : 'hover:text-[#9A3F23]'
            }`}
          >
            {t.nav.blog}
          </Link>
          <Link
            to={localePath('/about')}
            className={`px-2 py-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isActive('/about') ? 'text-[#9A3F23] font-semibold' : 'hover:text-[#9A3F23]'
            }`}
          >
            {t.nav.about}
          </Link>
          <Link
            to={localePath('/contact')}
            className={`px-2 py-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isActive('/contact') ? 'text-[#9A3F23] font-semibold' : 'hover:text-[#9A3F23]'
            }`}
          >
            {t.nav.contact}
          </Link>
        </nav>

        {/* Mobile Search + Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-[#E6D8C8] space-y-3">
            <form
              onSubmit={handleSearch}
              className="flex items-center bg-white border border-[#E6D8C8] rounded-full p-1 ps-4"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                aria-label={t.nav.searchLabel}
                className="flex-1 bg-transparent text-sm text-[#2B1810] focus:outline-none"
              />
              <button
                type="submit"
                aria-label={t.nav.searchLabel}
                className="w-8 h-8 rounded-full bg-[#6B2118] text-white flex items-center justify-center"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <Link to={localePath('/')} onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-[#F4EBDD] text-[#2B1810]">
                {t.nav.home}
              </Link>
              <Link
                to={localePath('/products')}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-xl ${
                  isCategoriesActive ? 'bg-[#8B3A24] text-white' : 'bg-[#F4EBDD] text-[#2B1810]'
                }`}
              >
                {t.nav.shopBtn}
              </Link>
              <Link to={localePath('/artisans')} onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-[#F4EBDD] text-[#2B1810]">
                {t.nav.artisans}
              </Link>
              <Link
                to={localePath('/products?promo=true')}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-xl ${
                  isPromoActive ? 'bg-[#8B3A24] text-white' : 'bg-[#F4EBDD] text-[#2B1810]'
                }`}
              >
                {t.nav.promos}
              </Link>
              <Link to={localePath('/blog')} onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-[#F4EBDD] text-[#2B1810]">
                {t.nav.blog}
              </Link>
              <Link to={localePath('/about')} onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-[#F4EBDD] text-[#2B1810]">
                {t.nav.about}
              </Link>
              <Link to={localePath('/contact')} onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-[#F4EBDD] text-[#2B1810]">
                {t.nav.contact}
              </Link>
              <Link to={localePath('/faq')} onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-[#F4EBDD] text-[#2B1810]">
                {t.nav.faq}
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
