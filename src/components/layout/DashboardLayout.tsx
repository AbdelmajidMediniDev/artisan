import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandName, Logo } from '../ui/Logo';
import { SeoHead } from '../seo/SeoHead';

export interface SidebarItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

interface DashboardLayoutProps {
  variant: 'customer' | 'seller' | 'admin';
  title: string;
  subtitle?: React.ReactNode;
  items: SidebarItem[];
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardLayout({
  variant,
  title,
  subtitle,
  items,
  rightAction,
  children,
}: DashboardLayoutProps) {
  const { user, artisan, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkSidebar = variant === 'seller' || variant === 'admin';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-6 border-b border-white/10">
        {isDarkSidebar ? (
          <div className="space-y-3">
            <Link to="/" className="inline-block">
              <Logo variant="light" size="sm" showSubtitle={variant === 'seller'} />
            </Link>
            <div className="flex items-center gap-2.5 pt-1">
              {(variant === 'seller' ? artisan?.avatar || user?.avatar : user?.avatar) ? (
                <img
                  src={variant === 'seller' ? artisan?.avatar || user?.avatar : user?.avatar}
                  alt={variant === 'seller' ? artisan?.shopName || user?.name : user?.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-white/25 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-white/15 text-[#FAF5EE] text-xs font-bold flex items-center justify-center shrink-0">
                  {(variant === 'seller' ? artisan?.shopName : user?.name)?.charAt(0).toUpperCase() || 'A'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#FAF5EE] truncate">
                  {variant === 'admin'
                    ? user?.name || 'Administrateur'
                    : artisan?.shopName || 'Espace Vendeur'}
                </p>
                <p className="text-[11px] text-[#EBD8C5]/75 truncate">
                  {variant === 'admin' ? 'Administration Marketplace' : artisan?.city || 'Artisan vérifié'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center gap-2 pb-2">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border-2 border-[#E6D8C8] shadow-sm"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#9A3F23] text-white font-display text-xl font-bold flex items-center justify-center shadow-sm">
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
            )}
            <div>
              <p className="font-semibold text-sm text-[#2B1810]">{user?.name || 'Client'}</p>
              <p className="text-xs text-[#6E564B]">
                Client <BrandName />
              </p>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                isDarkSidebar
                  ? active
                    ? 'bg-white/18 text-white shadow-xs'
                    : 'text-[#EBD8C5]/85 hover:bg-white/10 hover:text-white'
                  : active
                  ? 'bg-[#9A3F23] text-white shadow-xs'
                  : 'text-[#4E382E] hover:bg-[#F4EBDD]'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div
        className={`p-3 space-y-1 border-t ${
          isDarkSidebar ? 'border-white/10' : 'border-[#E6D8C8]'
        }`}
      >
        <Link
          to="/"
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            isDarkSidebar
              ? 'text-[#EBD8C5]/85 hover:bg-white/10 hover:text-white'
              : 'text-[#4E382E] hover:bg-[#F4EBDD]'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          Boutique publique
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            isDarkSidebar
              ? 'text-[#F6C8C3] hover:bg-white/10'
              : 'text-[#8E2222] hover:bg-[#FCEAEA]'
          }`}
        >
          <LogOut className="w-4 h-4" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF5EE] flex">
      <SeoHead
        title={`${title} — Artisan.tn`}
        description={typeof subtitle === 'string' ? subtitle : `${title} — Espace privé Artisan.tn`}
        noindex
      />
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block w-64 shrink-0 ${
          variant === 'admin'
            ? 'bg-[#4A1610]'
            : variant === 'seller'
            ? 'bg-[#5E1D16]'
            : 'bg-[#FFFDF9] border-r border-[#E6D8C8]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#2B1810]/50"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className={`w-68 h-full ${
              variant === 'admin'
                ? 'bg-[#4A1610]'
                : variant === 'seller'
                ? 'bg-[#5E1D16]'
                : 'bg-[#FFFDF9]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-3">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className={`p-1.5 rounded-lg ${isDarkSidebar ? 'text-white' : 'text-[#2B1810]'}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-[#FFFDF9] border-b border-[#E6D8C8] px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              className="lg:hidden p-2 rounded-xl border border-[#E6D8C8] text-[#2B1810] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#2B1810] truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-[#6E564B] truncate mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {rightAction && <div className="shrink-0">{rightAction}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
