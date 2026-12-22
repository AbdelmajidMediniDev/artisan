import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import type { UserRole } from './types';

import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';

const StorefrontAiAgent = lazy(() =>
  import('./components/ai/StorefrontAiAgent').then((m) => ({ default: m.StorefrontAiAgent }))
);

const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ArtisansListPage = lazy(() =>
  import('./pages/ArtisansListPage').then((m) => ({ default: m.ArtisansListPage }))
);
const ArtisanStorePage = lazy(() =>
  import('./pages/ArtisanStorePage').then((m) => ({ default: m.ArtisanStorePage }))
);
const BlogListPage = lazy(() =>
  import('./pages/BlogPages').then((m) => ({ default: m.BlogListPage }))
);
const BlogDetailPage = lazy(() =>
  import('./pages/BlogPages').then((m) => ({ default: m.BlogDetailPage }))
);
const AboutPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.AboutPage }))
);
const FaqPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.ContactPage }))
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const PaymentPage = lazy(() =>
  import('./pages/PaymentPage').then((m) => ({ default: m.PaymentPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const AccountDashboardPage = lazy(() =>
  import('./pages/account/AccountDashboardPage').then((m) => ({ default: m.AccountDashboardPage }))
);
const AccountOrdersPage = lazy(() =>
  import('./pages/account/AccountOrdersPage').then((m) => ({ default: m.AccountOrdersPage }))
);
const AccountAddressPage = lazy(() =>
  import('./pages/account/AccountPagesExtra').then((m) => ({ default: m.AccountAddressPage }))
);
const AccountFavoritesPage = lazy(() =>
  import('./pages/account/AccountPagesExtra').then((m) => ({ default: m.AccountFavoritesPage }))
);
const AccountSettingsPage = lazy(() =>
  import('./pages/account/AccountPagesExtra').then((m) => ({ default: m.AccountSettingsPage }))
);

const SellerDashboardPage = lazy(() =>
  import('./pages/seller/SellerDashboardPage').then((m) => ({ default: m.SellerDashboardPage }))
);
const SellerProductsPage = lazy(() =>
  import('./pages/seller/SellerProductsPage').then((m) => ({ default: m.SellerProductsPage }))
);
const SellerOrdersPage = lazy(() =>
  import('./pages/seller/SellerOrdersPage').then((m) => ({ default: m.SellerOrdersPage }))
);
const SellerAnalyticsPage = lazy(() =>
  import('./pages/seller/SellerAnalyticsPage').then((m) => ({ default: m.SellerAnalyticsPage }))
);
const SellerSettingsPage = lazy(() =>
  import('./pages/seller/SellerSettingsPage').then((m) => ({ default: m.SellerSettingsPage }))
);

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminArtisansPage = lazy(() =>
  import('./pages/admin/AdminArtisansPage').then((m) => ({ default: m.AdminArtisansPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminCommissionsPage = lazy(() =>
  import('./pages/admin/AdminCommissionsPage').then((m) => ({ default: m.AdminCommissionsPage }))
);
const AdminReportsPage = lazy(() =>
  import('./pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);

function PageLoader() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="h-64 rounded-2xl bg-[#FFFDF9] border border-[#E6D8C8] animate-pulse" />
    </div>
  );
}

function StorefrontShell() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5EE] text-[#2B1810]">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <Suspense fallback={null}>
        <StorefrontAiAgent />
      </Suspense>
    </div>
  );
}

function ProtectedRoute({ allowedRoles }: { allowedRoles?: UserRole[] }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'seller') return <Navigate to="/seller/dashboard" replace />;
    return <Navigate to="/account" replace />;
  }
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  );
}

function renderStorefrontLocaleRoutes(prefix = '') {
  return (
    <>
      <Route path={prefix || '/'} element={<HomePage />} />
      <Route path={`${prefix}/products`} element={<ProductsPage />} />
      <Route path={`${prefix}/products/:id`} element={<ProductDetailPage />} />
      <Route path={`${prefix}/artisans`} element={<ArtisansListPage />} />
      <Route path={`${prefix}/artisans/:id`} element={<ArtisanStorePage />} />
      <Route path={`${prefix}/blog`} element={<BlogListPage />} />
      <Route path={`${prefix}/blog/:slug`} element={<BlogDetailPage />} />
      <Route path={`${prefix}/about`} element={<AboutPage />} />
      <Route path={`${prefix}/faq`} element={<FaqPage />} />
      <Route path={`${prefix}/contact`} element={<ContactPage />} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Public Storefront Routes (FR default, AR /ar/*, EN /en/*) */}
              <Route element={<StorefrontShell />}>
                {renderStorefrontLocaleRoutes('')}
                {renderStorefrontLocaleRoutes('/ar')}
                {renderStorefrontLocaleRoutes('/en')}
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/checkout/payment" element={<PaymentPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Customer Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['customer', 'seller', 'admin']} />}>
                <Route path="/account" element={<AccountDashboardPage />} />
                <Route path="/account/orders" element={<AccountOrdersPage />} />
                <Route path="/account/favorites" element={<AccountFavoritesPage />} />
                <Route path="/account/address" element={<AccountAddressPage />} />
                <Route path="/account/settings" element={<AccountSettingsPage />} />
              </Route>

              {/* Seller Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['seller', 'admin']} />}>
                <Route path="/seller/dashboard" element={<SellerDashboardPage />} />
                <Route path="/seller/products" element={<SellerProductsPage />} />
                <Route path="/seller/orders" element={<SellerOrdersPage />} />
                <Route path="/seller/analytics" element={<SellerAnalyticsPage />} />
                <Route path="/seller/settings" element={<SellerSettingsPage />} />
              </Route>

              {/* Admin Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/artisans" element={<AdminArtisansPage />} />
                <Route path="/admin/products" element={<AdminProductsPage />} />
                <Route path="/admin/orders" element={<AdminOrdersPage />} />
                <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                <Route path="/admin/commissions" element={<AdminCommissionsPage />} />
                <Route path="/admin/reports" element={<AdminReportsPage />} />
              </Route>
            </Routes>
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
