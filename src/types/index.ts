export type UserRole = 'customer' | 'seller' | 'admin';

export type OrderStatus =
  | 'En attente'
  | 'En préparation'
  | 'Expédiée'
  | 'Livrée'
  | 'Annulée';

export type ArtisanStatus = 'approved' | 'pending' | 'suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  active: boolean;
  artisanId?: string;
  createdAt: string;
}

export interface Artisan {
  id: string;
  userId: string;
  shopName: string;
  ownerName: string;
  city: string;
  region: string;
  specialty: string;
  bio: string;
  avatar: string;
  banner: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  status: ArtisanStatus;
  commissionRate: number;
  phone: string;
  joinedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount?: number;
}

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  price: number;
  originalPrice?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  description: string;
  materials: string[];
  dimensions?: string;
  origin: string;
  images: string[];
  artisanId: string;
  artisanName: string;
  featured: boolean;
  isPromo?: boolean;
  approved: boolean;
  reviews: ProductReview[];
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  artisanId: string;
  artisanName: string;
  category: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  commissionRate: number;
  commissionAmount: number;
  deliveryMethod: 'home' | 'pickup';
  paymentMethod: 'card' | 'cod' | 'edinar';
  shippingAddress: ShippingAddress;
  status: OrderStatus;
  createdAt: string;
}

export interface CommissionRule {
  id: string;
  scope: 'global' | 'category';
  targetName: string;
  rate: number;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
