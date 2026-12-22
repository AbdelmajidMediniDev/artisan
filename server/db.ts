import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { createSeedData, type DatabaseState, type StoredUser } from './seed.js';
import {
  ArtisanModel,
  CategoryModel,
  CommissionRuleModel,
  NewsletterModel,
  OrderModel,
  ProductModel,
  UserModel,
} from './models/mongooseModels.js';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

let useMongo = false;
let state: DatabaseState = createSeedData();

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function saveLocalStore() {
  if (useMongo) return;
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

export async function initDatabase(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  const hasValidMongoScheme =
    Boolean(mongoUri) &&
    (mongoUri!.startsWith('mongodb://') || mongoUri!.startsWith('mongodb+srv://'));

  if (hasValidMongoScheme && mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      useMongo = true;
      const userCount = await UserModel.countDocuments();
      if (userCount === 0) {
        const seed = createSeedData();
        await UserModel.insertMany(seed.users);
        await ArtisanModel.insertMany(seed.artisans);
        await CategoryModel.insertMany(seed.categories);
        await ProductModel.insertMany(seed.products);
        await OrderModel.insertMany(seed.orders);
        await CommissionRuleModel.insertMany(seed.commissions);
        await NewsletterModel.insertMany(seed.newsletter);
      }
      return;
    } catch {
      console.log('MongoDB unreachable — using local persistent JSON store.');
      useMongo = false;
    }
  }

  ensureDataDir();
  if (fs.existsSync(DATA_FILE)) {
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.products)) {
        state = parsed;
        return;
      }
    } catch {
      // fall through to re-seed
    }
  }
  state = createSeedData();
  saveLocalStore();
}

export function sanitizeUser(u: StoredUser) {
  const { passwordHash: _ignored, ...safe } = u;
  return safe;
}

export const db = {
  isMongo: () => useMongo,

  // Users
  async getUsers(): Promise<StoredUser[]> {
    if (useMongo) {
      const docs = await UserModel.find().lean();
      return docs as unknown as StoredUser[];
    }
    return state.users;
  },
  async findUserByEmail(email: string): Promise<StoredUser | undefined> {
    const normalized = email.trim().toLowerCase();
    if (useMongo) {
      const doc = await UserModel.findOne({ email: normalized }).lean();
      return (doc as unknown as StoredUser) || undefined;
    }
    return state.users.find((u) => u.email.toLowerCase() === normalized);
  },
  async findUserById(id: string): Promise<StoredUser | undefined> {
    if (useMongo) {
      const doc = await UserModel.findOne({ id }).lean();
      return (doc as unknown as StoredUser) || undefined;
    }
    return state.users.find((u) => u.id === id);
  },
  async createUser(user: StoredUser): Promise<StoredUser> {
    if (useMongo) {
      await UserModel.create(user);
      return user;
    }
    state.users.push(user);
    saveLocalStore();
    return user;
  },
  async updateUser(id: string, patch: Partial<StoredUser>): Promise<StoredUser | undefined> {
    if (useMongo) {
      const updated = await UserModel.findOneAndUpdate({ id }, { $set: patch }, { new: true }).lean();
      return (updated as unknown as StoredUser) || undefined;
    }
    const idx = state.users.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    state.users[idx] = { ...state.users[idx], ...patch };
    saveLocalStore();
    return state.users[idx];
  },

  // Artisans
  async getArtisans() {
    if (useMongo) {
      return (await ArtisanModel.find().lean()) as unknown as DatabaseState['artisans'];
    }
    return state.artisans;
  },
  async findArtisanById(id: string) {
    if (useMongo) {
      return (await ArtisanModel.findOne({ id }).lean()) as unknown as DatabaseState['artisans'][0] | undefined;
    }
    return state.artisans.find((a) => a.id === id);
  },
  async createArtisan(artisan: DatabaseState['artisans'][0]) {
    if (useMongo) {
      await ArtisanModel.create(artisan);
      return artisan;
    }
    state.artisans.push(artisan);
    saveLocalStore();
    return artisan;
  },
  async updateArtisan(id: string, patch: Partial<DatabaseState['artisans'][0]>) {
    if (useMongo) {
      return (await ArtisanModel.findOneAndUpdate({ id }, { $set: patch }, { new: true }).lean()) as unknown as
        | DatabaseState['artisans'][0]
        | undefined;
    }
    const idx = state.artisans.findIndex((a) => a.id === id);
    if (idx === -1) return undefined;
    state.artisans[idx] = { ...state.artisans[idx], ...patch };
    saveLocalStore();
    return state.artisans[idx];
  },

  // Categories
  async getCategories() {
    if (useMongo) {
      return (await CategoryModel.find().lean()) as unknown as DatabaseState['categories'];
    }
    return state.categories;
  },
  async createCategory(cat: DatabaseState['categories'][0]) {
    if (useMongo) {
      await CategoryModel.create(cat);
      return cat;
    }
    state.categories.push(cat);
    saveLocalStore();
    return cat;
  },
  async updateCategory(id: string, patch: Partial<DatabaseState['categories'][0]>) {
    if (useMongo) {
      return (await CategoryModel.findOneAndUpdate({ id }, { $set: patch }, { new: true }).lean()) as unknown as
        | DatabaseState['categories'][0]
        | undefined;
    }
    const idx = state.categories.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;
    state.categories[idx] = { ...state.categories[idx], ...patch };
    saveLocalStore();
    return state.categories[idx];
  },
  async deleteCategory(id: string) {
    if (useMongo) {
      const res = await CategoryModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = state.categories.length;
    state.categories = state.categories.filter((c) => c.id !== id);
    saveLocalStore();
    return state.categories.length < before;
  },

  // Products
  async getProducts() {
    if (useMongo) {
      return (await ProductModel.find().lean()) as unknown as DatabaseState['products'];
    }
    return state.products;
  },
  async findProductById(id: string) {
    if (useMongo) {
      return (await ProductModel.findOne({ id }).lean()) as unknown as DatabaseState['products'][0] | undefined;
    }
    return state.products.find((p) => p.id === id);
  },
  async createProduct(prod: DatabaseState['products'][0]) {
    if (useMongo) {
      await ProductModel.create(prod);
      return prod;
    }
    state.products.unshift(prod);
    saveLocalStore();
    return prod;
  },
  async updateProduct(id: string, patch: Partial<DatabaseState['products'][0]>) {
    if (useMongo) {
      return (await ProductModel.findOneAndUpdate({ id }, { $set: patch }, { new: true }).lean()) as unknown as
        | DatabaseState['products'][0]
        | undefined;
    }
    const idx = state.products.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    state.products[idx] = { ...state.products[idx], ...patch };
    saveLocalStore();
    return state.products[idx];
  },
  async deleteProduct(id: string) {
    if (useMongo) {
      const res = await ProductModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = state.products.length;
    state.products = state.products.filter((p) => p.id !== id);
    saveLocalStore();
    return state.products.length < before;
  },

  // Orders
  async getOrders() {
    if (useMongo) {
      return (await OrderModel.find().sort({ createdAt: -1 }).lean()) as unknown as DatabaseState['orders'];
    }
    return [...state.orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
  async findOrderById(id: string) {
    if (useMongo) {
      return (await OrderModel.findOne({ id }).lean()) as unknown as DatabaseState['orders'][0] | undefined;
    }
    return state.orders.find((o) => o.id === id);
  },
  async createOrder(order: DatabaseState['orders'][0]) {
    if (useMongo) {
      await OrderModel.create(order);
      return order;
    }
    state.orders.unshift(order);
    saveLocalStore();
    return order;
  },
  async updateOrder(id: string, patch: Partial<DatabaseState['orders'][0]>) {
    if (useMongo) {
      return (await OrderModel.findOneAndUpdate({ id }, { $set: patch }, { new: true }).lean()) as unknown as
        | DatabaseState['orders'][0]
        | undefined;
    }
    const idx = state.orders.findIndex((o) => o.id === id);
    if (idx === -1) return undefined;
    state.orders[idx] = { ...state.orders[idx], ...patch };
    saveLocalStore();
    return state.orders[idx];
  },

  // Commissions
  async getCommissions() {
    if (useMongo) {
      return (await CommissionRuleModel.find().lean()) as unknown as DatabaseState['commissions'];
    }
    return state.commissions;
  },
  async upsertCommission(rule: DatabaseState['commissions'][0]) {
    if (useMongo) {
      await CommissionRuleModel.findOneAndUpdate({ id: rule.id }, { $set: rule }, { upsert: true });
      return rule;
    }
    const idx = state.commissions.findIndex((c) => c.id === rule.id);
    if (idx === -1) {
      state.commissions.push(rule);
    } else {
      state.commissions[idx] = rule;
    }
    saveLocalStore();
    return rule;
  },

  // Newsletter & Contact
  async addNewsletter(email: string) {
    const normalized = email.trim().toLowerCase();
    if (useMongo) {
      await NewsletterModel.findOneAndUpdate(
        { email: normalized },
        { $set: { email: normalized, createdAt: new Date().toISOString() } },
        { upsert: true }
      );
      return;
    }
    if (!state.newsletter.some((n) => n.email === normalized)) {
      state.newsletter.push({ email: normalized, createdAt: new Date().toISOString() });
      saveLocalStore();
    }
  },
  async addContactMessage(msg: DatabaseState['contactMessages'][0]) {
    state.contactMessages.push(msg);
    saveLocalStore();
    return msg;
  },
};
