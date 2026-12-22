import mongoose, { Schema } from 'mongoose';

const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'seller', 'admin'], default: 'customer' },
    avatar: String,
    phone: String,
    address: String,
    city: String,
    postalCode: String,
    active: { type: Boolean, default: true },
    artisanId: String,
  },
  { timestamps: true }
);

const ArtisanSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    shopName: { type: String, required: true },
    ownerName: { type: String, required: true },
    city: { type: String, required: true },
    region: String,
    specialty: String,
    bio: String,
    avatar: String,
    banner: String,
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    status: { type: String, enum: ['approved', 'pending', 'suspended'], default: 'pending' },
    commissionRate: { type: Number, default: 12 },
    phone: String,
    joinedAt: String,
  },
  { timestamps: true }
);

const CategorySchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: String,
    image: String,
  },
  { timestamps: true }
);

const ProductReviewSchema = new Schema({
  id: String,
  userId: String,
  userName: String,
  rating: Number,
  comment: String,
  createdAt: String,
});

const ProductSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    category: { type: String, required: true },
    categorySlug: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: Number,
    stock: { type: Number, default: 10 },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    description: String,
    materials: [String],
    dimensions: String,
    origin: String,
    images: [String],
    artisanId: { type: String, required: true },
    artisanName: { type: String, required: true },
    featured: { type: Boolean, default: false },
    isPromo: { type: Boolean, default: false },
    approved: { type: Boolean, default: true },
    reviews: [ProductReviewSchema],
  },
  { timestamps: true }
);

const OrderItemSchema = new Schema({
  productId: String,
  name: String,
  price: Number,
  quantity: Number,
  image: String,
  artisanId: String,
  artisanName: String,
  category: String,
});

const OrderSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    orderNumber: { type: String, required: true, unique: true },
    userId: String,
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    items: [OrderItemSchema],
    subtotal: Number,
    shippingFee: Number,
    total: Number,
    commissionRate: Number,
    commissionAmount: Number,
    deliveryMethod: { type: String, enum: ['home', 'pickup'], default: 'home' },
    paymentMethod: { type: String, enum: ['card', 'cod', 'edinar'], default: 'cod' },
    shippingAddress: {
      fullName: String,
      phone: String,
      address: String,
      city: String,
      postalCode: String,
    },
    status: {
      type: String,
      enum: ['En attente', 'En préparation', 'Expédiée', 'Livrée', 'Annulée'],
      default: 'En préparation',
    },
  },
  { timestamps: true }
);

const CommissionRuleSchema = new Schema({
  id: { type: String, required: true, unique: true },
  scope: { type: String, enum: ['global', 'category'], required: true },
  targetName: { type: String, required: true },
  rate: { type: Number, required: true },
  updatedAt: String,
});

const NewsletterSchema = new Schema({
  email: { type: String, required: true, unique: true },
  createdAt: String,
});

export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
export const ArtisanModel = mongoose.models.Artisan || mongoose.model('Artisan', ArtisanSchema);
export const CategoryModel = mongoose.models.Category || mongoose.model('Category', CategorySchema);
export const ProductModel = mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const OrderModel = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const CommissionRuleModel =
  mongoose.models.CommissionRule || mongoose.model('CommissionRule', CommissionRuleSchema);
export const NewsletterModel =
  mongoose.models.Newsletter || mongoose.model('Newsletter', NewsletterSchema);
