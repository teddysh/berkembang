// User Types
export type UserRole = 'ADMIN' | 'SELLER' | 'BUYER';
export type UserStatus = 'ACTIVE' | 'PENDING' | 'BANNED' | 'VERIFIED';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

// Product Types
export type ProductCategory = 'TANAMAN_DAUN' | 'TANAMAN_BERBUNGA' | 'SUKULEN_KAKTUS' | 'STARTER_KIT';
export type LightLevel = 'RENDAH' | 'SEDANG' | 'TINGGI' | 'LANGSUNG';
export type WaterNeed = 'RENDAH' | 'SEDANG' | 'TINGGI';
export type PlacementType = 'INDOOR' | 'OUTDOOR' | 'BOTH';
export type DifficultyLevel = 'MUDAH' | 'SEDANG' | 'SULIT';

export interface Product {
  id: string;
  sellerId: string;
  name: string;
  slug: string;
  category: ProductCategory;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  sold: number;
  images: string[];
  thumbnail?: string;
  lightLevel?: LightLevel;
  waterNeed?: WaterNeed;
  placementType?: PlacementType;
  difficultyLevel: DifficultyLevel;
  height?: string;
  potSize?: string;
  weight?: number;
  isActive: boolean;
  isFeatured: boolean;
  rating: number;
  totalReviews: number;
  seller?: Seller;
  createdAt: string;
}

// Seller Types
export interface Seller {
  id: string;
  userId: string;
  storeName: string;
  storeSlug: string;
  storeLogo?: string;
  storeBanner?: string;
  description?: string;
  province: string;
  city: string;
  district: string;
  fullAddress: string;
  phone: string;
  bankName?: string;
  bankAccount?: string;
  bankHolderName?: string;
  isVerified: boolean;
  totalSales: number;
  totalProducts: number;
  rating: number;
  totalReviews: number;
  user?: User;
}

// Cart Types
export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
}

export interface Cart {
  id: string;
  buyerId: string;
  items: CartItem[];
}

// Order Types
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'IN_TRANSIT' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED' | 'DISPUTE';
export type ShippingType = 'STANDARD' | 'INSTANT';
export type Expedition = 'JNE' | 'JNT' | 'SICEPAT' | 'ANTERAJA' | 'POS' | 'WAHANA' | 'TIKI' | 'GOSEND' | 'GRABEXPRESS';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  discount: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  buyerId?: string;
  sellerId: string;
  addressId?: string;
  shippingType: ShippingType;
  expedition?: Expedition;
  shippingCost: number;
  trackingNumber?: string;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  commissionRate: number;
  commissionTotal: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  items: OrderItem[];
  // Payment fields
  selectedBankName?: string;
  selectedBankAccount?: string;
  selectedHolderName?: string;
  paymentProof?: string;
  paymentVerifiedAt?: string;
  paymentVerifiedBy?: string;
  createdAt: string;
}

// Article Types
export type ArticleCategory = 'TIPS_PERAWATAN' | 'PANDUAN';
export type ArticleVerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Article {
  id: string;
  title: string;
  slug: string;
  category: ArticleCategory;
  content: string;
  thumbnail?: string;
  author?: string;
  authorId?: string;
  isPublished: boolean;
  verificationStatus: ArticleVerificationStatus;
  rejectionReason?: string;
  views: number;
  createdAt: string;
  updatedAt?: string;
}

// Banner Type
export interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
  isActive: boolean;
  order: number;
  startDate?: string;
  endDate?: string;
}

// Address Type
export interface Address {
  id: string;
  userId: string;
  label: string;
  recipient: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
}

// Review Type
export interface Review {
  id: string;
  userId: string;
  productId: string;
  orderId: string;
  rating: number;
  comment?: string;
  images?: string[];
  user?: User;
  createdAt: string;
}

// Category Info
export const CATEGORY_INFO: Record<ProductCategory, { label: string; description: string; icon: string }> = {
  TANAMAN_DAUN: {
    label: 'Tanaman Daun',
    description: 'Tanaman hias dengan dedaunan indah',
    icon: 'Leaf'
  },
  TANAMAN_BERBUNGA: {
    label: 'Tanaman Berbunga',
    description: 'Tanaman hias dengan bunga cantik',
    icon: 'Flower2'
  },
  SUKULEN_KAKTUS: {
    label: 'Sukulen & Kaktus',
    description: 'Tanaman rendah perawatan yang unik',
    icon: 'Sprout'
  },
  STARTER_KIT: {
    label: 'Starter Kit',
    description: 'Paket lengkap untuk pemula',
    icon: 'Package'
  }
};

// Difficulty Labels
export const DIFFICULTY_LABELS: Record<DifficultyLevel, { label: string; color: string }> = {
  MUDAH: { label: 'Mudah', color: 'text-green-600 bg-green-100' },
  SEDANG: { label: 'Sedang', color: 'text-yellow-600 bg-yellow-100' },
  SULIT: { label: 'Sulit', color: 'text-red-600 bg-red-100' }
};

// Light Level Labels
export const LIGHT_LABELS: Record<LightLevel, { label: string; icon: string }> = {
  RENDAH: { label: 'Cahaya Rendah', icon: '🌑' },
  SEDANG: { label: 'Cahaya Sedang', icon: '⛅' },
  TINGGI: { label: 'Cahaya Terang', icon: '🌤️' },
  LANGSUNG: { label: 'Sinarmat Langsung', icon: '☀️' }
};

// Water Need Labels
export const WATER_LABELS: Record<WaterNeed, { label: string; icon: string }> = {
  RENDAH: { label: 'Sedikit Air', icon: '💧' },
  SEDANG: { label: 'Sedang', icon: '💦' },
  TINGGI: { label: 'Banyak Air', icon: '🌊' }
};

// Placement Labels
export const PLACEMENT_LABELS: Record<PlacementType, { label: string }> = {
  INDOOR: { label: 'Dalam Ruangan' },
  OUTDOOR: { label: 'Luar Ruangan' },
  BOTH: { label: 'Indoor & Outdoor' }
};

// Expedition Labels
export const EXPEDITION_LABELS: Record<Expedition, { label: string; type: 'standard' | 'instant' }> = {
  JNE: { label: 'JNE', type: 'standard' },
  JNT: { label: 'J&T Express', type: 'standard' },
  SICEPAT: { label: 'SiCepat', type: 'standard' },
  ANTERAJA: { label: 'AnterAja', type: 'standard' },
  POS: { label: 'POS Indonesia', type: 'standard' },
  WAHANA: { label: 'Wahana', type: 'standard' },
  TIKI: { label: 'TIKI', type: 'standard' },
  GOSEND: { label: 'GoSend Instant', type: 'instant' },
  GRABEXPRESS: { label: 'GrabExpress', type: 'instant' }
};

// Order Status Labels
export const ORDER_STATUS_LABELS: Record<OrderStatus, { label: string; color: string }> = {
  PENDING: { label: 'Menunggu Pembayaran', color: 'bg-yellow-100 text-yellow-700' },
  CONFIRMED: { label: 'Pembayaran Dikonfirmasi', color: 'bg-blue-100 text-blue-700' },
  PROCESSING: { label: 'Diproses', color: 'bg-purple-100 text-purple-700' },
  SHIPPED: { label: 'Dikirim', color: 'bg-indigo-100 text-indigo-700' },
  IN_TRANSIT: { label: 'Dalam Pengiriman', color: 'bg-cyan-100 text-cyan-700' },
  DELIVERED: { label: 'Sampai', color: 'bg-green-100 text-green-700' },
  COMPLETED: { label: 'Selesai', color: 'bg-emerald-100 text-emerald-700' },
  CANCELLED: { label: 'Dibatalkan', color: 'bg-red-100 text-red-700' },
  DISPUTE: { label: 'Sengketa', color: 'bg-orange-100 text-orange-700' }
};
