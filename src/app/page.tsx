'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  Leaf,
  Flower2,
  Sprout,
  Package,
  ChevronRight,
  Star,
  MapPin,
  Truck,
  Shield,
  Clock,
  ArrowRight,
  BookOpen,
  TrendingUp,
  Users,
  ShoppingBag,
  Sparkles,
  Heart,
  Plus,
  Check,
  Loader2,
  Search,
  Filter,
  Grid,
  List,
  Eye,
  Edit,
  Trash2,
  Ban,
  CheckCircle,
  XCircle,
  AlertTriangle,
  DollarSign,
  PackageOpen,
  Settings,
  Bell,
  FileText,
  BarChart3,
  UserCheck,
  Store,
  Wallet,
  Send,
  MessageSquare,
  Camera,
  Sun,
  Droplets,
  Home,
  ArrowLeft,
  Minus,
  X,
  CreditCard,
  MapPinned,
  Phone,
  Mail,
  Calendar,
  Box,
  User,
  Image as ImageIcon,
  ChevronDown,
  Copy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import AuthModal from '@/components/auth/AuthModal';
import { useCartStore, useAuthStore, useAddressStore } from '@/store';
import { CATEGORY_INFO, DIFFICULTY_LABELS, LIGHT_LABELS, WATER_LABELS, PLACEMENT_LABELS, EXPEDITION_LABELS, ORDER_STATUS_LABELS } from '@/types';
import type { ProductCategory, Product, Article, User, Order, Review } from '@/types';

// Types
type ViewType = 'home' | 'kategori' | 'edukasi' | 'artikel' | 'produk' | 'search' | 'checkout' | 'admin-dashboard' | 'seller-dashboard' | 'buyer-dashboard';

// Category icons
const CATEGORY_ICONS = {
  TANAMAN_DAUN: Leaf,
  TANAMAN_BERBUNGA: Flower2,
  SUKULEN_KAKTUS: Sprout,
  STARTER_KIT: Package,
};

const FEATURES = [
  { icon: MapPin, title: 'Asli Petani Lokal', description: 'Tanaman langsung dari petani Bandung Barat' },
  { icon: Truck, title: 'Pengiriman Aman', description: 'Packing khusus agar tanaman sampai dengan selamat' },
  { icon: Shield, title: 'Garansi Sehat', description: 'Jaminan tanaman sehat atau uang kembali' },
  { icon: Clock, title: 'Pengiriman Cepat', description: 'Instant delivery untuk wilayah Bandung' },
];

const STATS = [
  { icon: ShoppingBag, value: '10,000+', label: 'Tanaman Terjual' },
  { icon: Users, value: '500+', label: 'Petani Mitra' },
  { icon: Star, value: '4.8/5', label: 'Rating Pelanggan' },
  { icon: TrendingUp, value: '50+', label: 'Kecamatan Terjangkau' },
];

export default function HomePage() {
  // View state
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [viewParams, setViewParams] = useState<Record<string, string>>({});
  
  // Data states
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    difficulty: '',
    placement: '',
  });

  // UI states
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [addingToCart, setAddingToCart] = useState<string | null>(null);

  // Dashboard states
  const [dashboardData, setDashboardData] = useState<Record<string, unknown>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [buyerOrders, setBuyerOrders] = useState<Order[]>([]);

  const { addItem, items: cartItems, totalItems, totalPrice, updateQuantity, removeItem, clearCart } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { toast } = useToast();

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  // Navigate to view
  const navigateTo = (view: ViewType, params: Record<string, string> = {}) => {
    setCurrentView(view);
    setViewParams(params);
    // Update URL hash for bookmarkable navigation
    const hash = Object.keys(params).length > 0
      ? `#${view}?${new URLSearchParams(params).toString()}`
      : `#${view}`;
    window.history.pushState(null, '', hash);
    window.scrollTo(0, 0);
  };

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      const productsRes = await fetch('/api/products?featured=true&limit=8');
      const productsData = await productsRes.json();
      if (productsData.success) setProducts(productsData.data);

      const articlesRes = await fetch('/api/articles?limit=3');
      const articlesData = await articlesRes.json();
      if (articlesData.success) setArticles(articlesData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch articles for public views (home/edukasi)
  const fetchPublicArticles = useCallback(async () => {
    try {
      const articlesRes = await fetch('/api/articles?limit=3');
      const articlesData = await articlesRes.json();
      if (articlesData.success) setArticles(articlesData.data);
    } catch (error) {
      console.error('Error fetching articles:', error);
    }
  }, []);

  // Seed database
  const seedDatabase = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch('/api/seed');
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Database diinisialisasi', description: 'Data demo telah berhasil dimuat' });
        fetchData();
      }
    } catch (error) {
      console.error('Seed error:', error);
    } finally {
      setIsSeeding(false);
    }
  };

  // Handle add to cart
  const handleAddToCart = async (product: Product) => {
    if (!isAuthenticated) {
      setIsAuthOpen(true);
      setAuthTab('login');
      return;
    }
    setAddingToCart(product.id);
    addItem(product, 1);
    toast({ title: 'Ditambahkan ke keranjang', description: `${product.name} telah ditambahkan` });
    setTimeout(() => setAddingToCart(null), 500);
  };

  // Fetch dashboard data based on role
  const fetchDashboardData = async () => {
    if (!user) return;
    
    try {
      const type = user.role === 'ADMIN' ? 'admin' : user.role === 'SELLER' ? 'seller' : 'buyer';
      const res = await fetch(`/api/analytics?type=${type}&userId=${user.id}`);
      const data = await res.json();
      if (data.success) setDashboardData(data.data);

      if (user.role === 'ADMIN') {
        const usersRes = await fetch('/api/users?limit=50');
        const usersData = await usersRes.json();
        if (usersData.success) setUsers(usersData.data);
      }

      if (user.role === 'SELLER') {
        const ordersRes = await fetch(`/api/orders?userId=${user.id}&role=SELLER`);
        const ordersData = await ordersRes.json();
        if (ordersData.success) setSellerOrders(ordersData.data);
        
        // Also fetch buyer orders for sellers (they can be buyers too)
        const buyerOrdersRes = await fetch(`/api/orders?userId=${user.id}&role=BUYER`);
        const buyerOrdersData = await buyerOrdersRes.json();
        if (buyerOrdersData.success) setBuyerOrders(buyerOrdersData.data);
      }

      if (user.role === 'BUYER') {
        const ordersRes = await fetch(`/api/orders?userId=${user.id}&role=BUYER`);
        const ordersData = await ordersRes.json();
        if (ordersData.success) setBuyerOrders(ordersData.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  // Validate user session on mount - check if user still exists in database
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetch(`/api/users/${user.id}/buyer`)
        .then(res => res.json())
        .then(data => {
          // If buyer profile not found, check if user itself exists
          if (!data.success) {
            // API error means user likely doesn't exist
            logout();
            toast({ title: 'Sesi expired', description: 'Silakan login kembali', variant: 'destructive' });
          } else if (data.data) {
            // Buyer profile found with user data - user exists
            const userExists = data.data.user;
            if (!userExists) {
              // Buyer profile exists but no user reference - stale data
              logout();
              toast({ title: 'Sesi expired', description: 'Silakan login kembali', variant: 'destructive' });
            }
          }
          // If data.data is null, buyer profile doesn't exist but user might (e.g., seller role)
          // Don't logout in this case
        })
        .catch(() => {});
    }
  }, []);

  // Handle view change for dashboard
  useEffect(() => {
    if (currentView.includes('dashboard') && isAuthenticated) {
      fetchDashboardData();
    }
  }, [currentView, isAuthenticated, user]);

  // Fetch product detail when viewing product page
  useEffect(() => {
    if (currentView === 'produk' && viewParams.id) {
      fetchProductDetail(viewParams.id);
    }
  }, [currentView, viewParams.id]);

  // Fetch article detail when viewing article page
  useEffect(() => {
    if (currentView === 'artikel' && viewParams.id) {
      fetchArticleDetail(viewParams.id);
    }
  }, [currentView, viewParams.id]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Re-fetch articles when navigating to home or edukasi
  useEffect(() => {
    if (currentView === 'home' || currentView === 'edukasi') {
      fetchPublicArticles();
    }
  }, [currentView, fetchPublicArticles]);

  // Handle URL hash for navigation
  useEffect(() => {
    const handleHash = () => {
      const fullHash = window.location.hash.slice(1);
      const hashParts = fullHash.split('?');
      const hash = hashParts[0];

      // Parse query params from hash (e.g., #kategori?category=TANAMAN_DAUN)
      const queryParams: Record<string, string> = {};
      if (hashParts[1]) {
        const searchParams = new URLSearchParams(hashParts[1]);
        searchParams.forEach((value, key) => {
          queryParams[key] = value;
        });
      }

      if (hash && ['home', 'kategori', 'edukasi', 'admin-dashboard', 'seller-dashboard', 'buyer-dashboard'].includes(hash)) {
        if (hash.includes('dashboard') && !isAuthenticated) {
          setIsAuthOpen(true);
          return;
        }
        setCurrentView(hash as ViewType);
        if (Object.keys(queryParams).length > 0) {
          setViewParams(queryParams);
        }
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    window.addEventListener('popstate', handleHash);
    return () => {
      window.removeEventListener('hashchange', handleHash);
      window.removeEventListener('popstate', handleHash);
    };
  }, [isAuthenticated]);

  // Fetch products for category/search
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (viewParams.category || filters.category) params.append('category', viewParams.category || filters.category);
      if (searchQuery) params.append('search', searchQuery);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.difficulty) params.append('difficulty', filters.difficulty);
      if (filters.placement) params.append('placement', filters.placement);

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      if (data.success) setProducts(data.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch product detail
  const fetchProductDetail = async (productId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/products?id=${productId}`);
      const data = await res.json();
      if (data.success) setSelectedProduct(data.data);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle product click
  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    navigateTo('produk', { id: product.id });
  };

  // Fetch article detail
  const fetchArticleDetail = async (articleId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/articles?id=${articleId}`);
      const data = await res.json();
      if (data.success) setSelectedArticle(data.data);
    } catch (error) {
      console.error('Error fetching article:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle article click
  const handleArticleClick = (article: Article) => {
    setSelectedArticle(article);
    navigateTo('artikel', { id: article.id });
  };

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigateTo('search', { q: searchQuery });
      fetchProducts();
    }
  };

  // Redirect to dashboard based on role
  useEffect(() => {
    if (isAuthenticated && user) {
      // Update URL hash for dashboard
      if (currentView === 'home' && window.location.hash.includes('dashboard')) {
        const hash = window.location.hash.slice(1);
        if (hash === 'admin-dashboard' && user.role === 'ADMIN') {
          setCurrentView('admin-dashboard');
        } else if (hash === 'seller-dashboard' && user.role === 'SELLER') {
          setCurrentView('seller-dashboard');
        } else if (hash === 'buyer-dashboard' && user.role === 'BUYER') {
          setCurrentView('buyer-dashboard');
        }
      }
    }
  }, [isAuthenticated, user, currentView]);

  const categories: ProductCategory[] = ['TANAMAN_DAUN', 'TANAMAN_BERBUNGA', 'SUKULEN_KAKTUS', 'STARTER_KIT'];

  return (
    <div className="min-h-screen flex flex-col">
      <Header onNavigate={navigateTo} onOpenAuth={(tab) => { setIsAuthOpen(true); setAuthTab(tab); }} />
      
      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            products={products}
            articles={articles}
            isLoading={isLoading}
            isSeeding={isSeeding}
            onSeed={seedDatabase}
            onProductClick={handleProductClick}
            onAddToCart={handleAddToCart}
            addingToCart={addingToCart}
            onNavigate={navigateTo}
            onOpenAuth={() => { setIsAuthOpen(true); setAuthTab('register'); }}
            formatPrice={formatPrice}
            onArticleClick={handleArticleClick}
          />
        )}

        {currentView === 'kategori' && (
          <CategoryView
            category={viewParams.category as ProductCategory || filters.category as ProductCategory}
            products={products}
            isLoading={isLoading}
            filters={filters}
            onFilterChange={setFilters}
            onFetchProducts={fetchProducts}
            onProductClick={handleProductClick}
            onAddToCart={handleAddToCart}
            addingToCart={addingToCart}
            onNavigate={navigateTo}
            formatPrice={formatPrice}
          />
        )}

        {currentView === 'edukasi' && (
          <EducationView
            articles={articles}
            onNavigate={navigateTo}
            onArticleClick={handleArticleClick}
          />
        )}

        {currentView === 'artikel' && (
          <ArticleDetailView
            article={selectedArticle}
            isLoading={isLoading}
            onNavigate={navigateTo}
          />
        )}

        {currentView === 'produk' && (
          <ProductDetailView
            product={selectedProduct}
            isLoading={isLoading}
            onAddToCart={handleAddToCart}
            addingToCart={addingToCart}
            onNavigate={navigateTo}
            formatPrice={formatPrice}
            user={user}
            isAuthenticated={isAuthenticated}
            onOpenAuth={() => { setIsAuthOpen(true); setAuthTab('login'); }}
          />
        )}

        {currentView === 'search' && (
          <SearchView
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            products={products}
            isLoading={isLoading}
            filters={filters}
            onFilterChange={setFilters}
            onSearch={handleSearch}
            onProductClick={handleProductClick}
            onAddToCart={handleAddToCart}
            addingToCart={addingToCart}
            formatPrice={formatPrice}
          />
        )}

        {currentView === 'checkout' && (
          <CheckoutView
            cartItems={cartItems}
            totalPrice={totalPrice}
            onClearCart={clearCart}
            onNavigate={navigateTo}
            formatPrice={formatPrice}
            user={user}
          />
        )}

        {currentView === 'admin-dashboard' && user?.role === 'ADMIN' && (
          <AdminDashboard
            data={dashboardData}
            users={users}
            onRefresh={fetchDashboardData}
            formatPrice={formatPrice}
          />
        )}

        {currentView === 'seller-dashboard' && user?.role === 'SELLER' && (
          <SellerDashboard
            data={dashboardData}
            orders={sellerOrders}
            onRefresh={fetchDashboardData}
            formatPrice={formatPrice}
            user={user}
          />
        )}

        {currentView === 'buyer-dashboard' && user && (user.role === 'BUYER' || user.role === 'SELLER') && (
          <BuyerDashboard
            data={dashboardData}
            orders={buyerOrders}
            onRefresh={fetchDashboardData}
            formatPrice={formatPrice}
            user={user}
          />
        )}
      </main>

      <Footer />
      <CartDrawer 
        onNavigate={navigateTo}
        onOpenAuth={() => { setIsAuthOpen(true); setAuthTab('login'); }}
      />
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        defaultTab={authTab}
      />
    </div>
  );
}

// ==================== HOME VIEW ====================
interface HomeViewProps {
  products: Product[];
  articles: Article[];
  isLoading: boolean;
  isSeeding: boolean;
  onSeed: () => void;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  addingToCart: string | null;
  onNavigate: (view: ViewType, params?: Record<string, string>) => void;
  onOpenAuth: () => void;
  formatPrice: (price: number) => string;
  onArticleClick: (article: Article) => void;
}

function HomeView({ products, articles, isLoading, isSeeding, onSeed, onProductClick, onAddToCart, addingToCart, onNavigate, onOpenAuth, formatPrice, onArticleClick }: HomeViewProps) {
  const categories: ProductCategory[] = ['TANAMAN_DAUN', 'TANAMAN_BERBUNGA', 'SUKULEN_KAKTUS', 'STARTER_KIT'];
  const [heroSearchQuery, setHeroSearchQuery] = useState('');
  const [banners, setBanners] = useState<{ id: string; title: string; image: string; link: string | null; isActive: boolean; order: number }[]>([]);

  // Fetch active banners
  useEffect(() => {
    fetch('/api/banners?activeOnly=true').then(res => res.json()).then(data => {
      if (data.success) setBanners(data.data);
    }).catch(() => {});
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearchQuery.trim()) {
      onNavigate('search', { q: heroSearchQuery });
    }
  };

  return (
    <>
      {/* Hero Section - New Design */}
      <section className="relative overflow-hidden min-h-[600px] md:min-h-[700px] bg-gradient-to-br from-green-50 via-green-100/50 to-emerald-50 dark:from-green-950 dark:via-green-900/50 dark:to-emerald-950">
        {/* Background Decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-green-200/40 to-transparent rounded-full blur-3xl transform translate-x-1/4 -translate-y-1/4" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-emerald-200/30 to-transparent rounded-full blur-3xl transform -translate-x-1/4 translate-y-1/4" />
          {/* Decorative Leaves Pattern */}
          <div className="absolute top-20 left-10 opacity-10">
            <Leaf className="w-24 h-24 text-green-600 rotate-12" />
          </div>
          <div className="absolute bottom-32 right-20 opacity-10">
            <Leaf className="w-16 h-16 text-green-600 -rotate-45" />
          </div>
        </div>

        <div className="container mx-auto px-4 py-12 md:py-20 relative">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6 md:space-y-8 order-2 lg:order-1">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-full shadow-lg shadow-green-600/20">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-medium">Marketplace Terpercaya</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white leading-tight">
                Marketplace Tanaman Hias dari{' '}
                <span className="text-green-600 dark:text-green-400 relative">
                  Petani Bandung Barat
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                    <path d="M2 10C50 4 150 4 198 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-green-300 dark:text-green-600"/>
                  </svg>
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-base md:text-lg text-gray-600 dark:text-gray-300 max-w-lg leading-relaxed">
                Temukan tanaman hias berkualitas langsung dari petani lokal. 
                <span className="text-green-700 dark:text-green-400 font-medium"> Segar, terpercaya, dan siap mempercantik rumahmu.</span>
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-3 md:gap-4">
                <Button 
                  size="lg" 
                  className="bg-green-600 hover:bg-green-700 text-white px-6 md:px-8 py-6 text-base md:text-lg shadow-lg shadow-green-600/30 hover:shadow-xl hover:shadow-green-600/40 transition-all duration-300"
                  onClick={() => onNavigate('kategori', { category: '' })}
                >
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Belanja Sekarang
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-2 border-green-600 text-green-700 hover:bg-green-50 dark:text-green-400 dark:border-green-500 dark:hover:bg-green-900/50 px-6 md:px-8 py-6 text-base md:text-lg transition-all duration-300"
                  onClick={onOpenAuth}
                >
                  <Store className="mr-2 h-5 w-5" />
                  Jadi Seller
                </Button>
              </div>

              {/* Search Bar */}
              <form onSubmit={handleHeroSearch} className="relative max-w-md">
                <div className="flex items-center bg-white dark:bg-green-900 rounded-full shadow-lg shadow-gray-200/50 dark:shadow-green-900/50 border border-gray-100 dark:border-green-700 overflow-hidden">
                  <div className="pl-5 pr-2">
                    <Search className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    type="text"
                    placeholder="Cari tanaman hias..."
                    value={heroSearchQuery}
                    onChange={(e) => setHeroSearchQuery(e.target.value)}
                    className="flex-1 py-4 pr-2 bg-transparent border-none outline-none text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
                  />
                  <Button 
                    type="submit"
                    className="m-1.5 bg-green-600 hover:bg-green-700 text-white rounded-full px-6 py-3 transition-all duration-300"
                  >
                    Cari
                  </Button>
                </div>
              </form>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-4 md:gap-6 pt-2">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                    <Truck className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <span>Pengiriman Aman</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                    <Shield className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <span>Garansi Sehat</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                    <Star className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <span>4.8/5 Rating</span>
                </div>
              </div>
            </div>

            {/* Right Content - Hero Image */}
            <div className="relative order-1 lg:order-2 flex justify-center lg:justify-end">
              {/* Main Image Container */}
              <div className="relative w-full max-w-[500px] aspect-square">
                {/* Decorative Circle Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-green-600 rounded-full opacity-20 blur-2xl scale-110" />
                
                {/* Main Product Image */}
                <div className="relative z-10 w-full h-full rounded-3xl overflow-hidden shadow-2xl">
                  <Image
                    src="https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=600"
                    alt="Tanaman hias berkualitas"
                    fill
                    className="object-cover"
                    priority
                  />
                  {/* Image Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-green-900/20 to-transparent" />
                </div>

                {/* Floating Badge - 100% Petani Lokal */}
                <div className="absolute -top-2 -right-2 md:top-4 md:right-4 z-20">
                  <div className="relative">
                    <div className="w-20 h-20 md:w-24 md:h-24 bg-green-600 rounded-full flex flex-col items-center justify-center text-white shadow-xl shadow-green-600/30">
                      <span className="text-lg md:text-xl font-bold">100%</span>
                      <span className="text-[8px] md:text-[10px] font-medium uppercase tracking-wide">Asli</span>
                    </div>
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-yellow-500 text-green-900 text-[10px] md:text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-md">
                      Dari Petani Lokal
                    </div>
                  </div>
                </div>

                {/* Floating Card - Rating */}
                <div className="absolute bottom-8 -left-4 md:left-0 z-20 bg-white dark:bg-green-800 rounded-2xl shadow-xl p-3 md:p-4 animate-float">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                      <Star className="h-5 w-5 md:h-6 md:w-6 text-yellow-500 fill-yellow-500" />
                    </div>
                    <div>
                      <div className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">4.8/5</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">500+ Reviews</div>
                    </div>
                  </div>
                </div>

                {/* Floating Card - Petani Mitra */}
                <div className="absolute top-1/3 -right-4 md:right-0 z-20 bg-white dark:bg-green-800 rounded-2xl shadow-xl p-3 md:p-4 animate-float" style={{ animationDelay: '1s' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-green-100 dark:bg-green-700 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 md:h-6 md:w-6 text-green-600 dark:text-green-300" />
                    </div>
                    <div>
                      <div className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">500+</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Petani Mitra</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-white dark:bg-green-950 border-y border-green-100 dark:border-green-800">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map((feature, index) => (
              <div key={index} className="flex flex-col items-center text-center p-4">
                <div className="w-14 h-14 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mb-3">
                  <feature.icon className="h-7 w-7 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{feature.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gradient-to-b from-white to-green-50 dark:from-green-950 dark:to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Kategori Tanaman</h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Temukan tanaman impian Anda dari berbagai kategori yang tersedia
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat];
              const info = CATEGORY_INFO[cat];
              return (
                <Card
                  key={cat}
                  className="h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-green-200 dark:border-green-800 bg-white dark:bg-green-900 cursor-pointer"
                  onClick={() => onNavigate('kategori', { category: cat })}
                >
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center">
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{info.label}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{info.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Tanaman Unggulan</h2>
              <p className="text-gray-600 dark:text-gray-300">Pilihan tanaman terbaik dari petani kami</p>
            </div>
            {products.length === 0 && !isLoading && (
              <Button onClick={onSeed} disabled={isSeeding} className="bg-green-600 hover:bg-green-700">
                {isSeeding ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {isSeeding ? 'Memuat Data...' : 'Muat Data Demo'}
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-square" />
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onProductClick={onProductClick}
                  onAddToCart={onAddToCart}
                  addingToCart={addingToCart}
                  formatPrice={formatPrice}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Leaf className="h-16 w-16 mx-auto text-green-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Belum ada produk</h3>
              <p className="text-gray-500 mb-4">Klik tombol di atas untuk memuat data demo</p>
            </div>
          )}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          {banners.length > 0 ? (
            <div className="grid gap-4">
              {banners.map((banner) => (
                <div
                  key={banner.id}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-600 to-green-700 cursor-pointer"
                  onClick={() => {
                    if (banner.link) {
                      window.open(banner.link, '_blank');
                    }
                  }}
                >
                  {banner.image && (
                    <div className="absolute inset-0">
                      <img src={banner.image} alt={banner.title} className="w-full h-full object-cover opacity-20" />
                    </div>
                  )}
                  <div className="relative z-10 p-8 md:p-12">
                    <div className="max-w-2xl">
                      <Badge className="bg-white text-green-700 mb-4">Promo Spesial</Badge>
                      <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">{banner.title}</h2>
                      {banner.link && (
                        <Button size="lg" className="bg-white text-green-700 hover:bg-green-50 mt-2">
                          Lihat Detail
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-600 to-green-700 p-8 md:p-12">
              <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
                <Leaf className="w-full h-full text-white" />
              </div>
              <div className="relative z-10 max-w-2xl">
                <Badge className="bg-white text-green-700 mb-4">Promo Spesial</Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Diskon Hingga 30% untuk Starter Kit
                </h2>
                <p className="text-green-100 mb-6">
                  Mulai perjalanan berkebun Anda dengan paket lengkap untuk pemula. Berlaku hingga akhir bulan ini!
                </p>
                <Button size="lg" className="bg-white text-green-700 hover:bg-green-50" onClick={() => onNavigate('kategori', { category: 'STARTER_KIT' })}>
                  Beli Sekarang
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Education Section */}
      <section className="py-16 bg-green-50 dark:bg-green-950">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100 mb-4">
              <BookOpen className="h-3 w-3 mr-1" />
              Edukasi
            </Badge>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Pelajari Cara Merawat Tanaman</h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Tips dan panduan lengkap untuk merawat tanaman hias kesayangan Anda
            </p>
          </div>

          {articles.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {articles.map((article) => (
                <Card key={article.id} className="overflow-hidden h-full hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onArticleClick(article)}>
                  <div className="aspect-video relative bg-green-50">
                    {article.thumbnail ? (
                      <Image src={article.thumbnail} alt={article.title} fill className="object-cover" unoptimized />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200">
                        <BookOpen className="h-12 w-12 text-green-400" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <Badge variant="outline" className="mb-2 border-green-500 text-green-700">
                      {article.category === 'TIPS_PERAWATAN' ? 'Tips Perawatan' : 'Panduan'}
                    </Badge>
                    <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2">{article.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{article.views.toLocaleString()} views</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">Belum ada artikel</div>
          )}
          
          <div className="text-center mt-8">
            <Button variant="outline" className="border-green-600 text-green-700" onClick={() => onNavigate('edukasi', {})}>
              Lihat Semua Artikel
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Siap Menjadi Bagian dari BerKembang?</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              Bergabung sebagai penjual dan jangkau ribuan pecinta tanaman di seluruh Indonesia. Gratis dan mudah untuk memulai!
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white" onClick={onOpenAuth}>
                Daftar Sebagai Penjual
              </Button>
              <Button size="lg" variant="outline" className="border-green-600 text-green-700">
                Pelajari Lebih Lanjut
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// ==================== PRODUCT CARD ====================
interface ProductCardProps {
  product: Product;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  addingToCart: string | null;
  formatPrice: (price: number) => string;
}

function ProductCard({ product, onProductClick, onAddToCart, addingToCart, formatPrice }: ProductCardProps) {
  const discount = product.discountPrice ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

  return (
    <Card className="h-full overflow-hidden group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-green-200 dark:border-green-800">
      <div className="relative aspect-square overflow-hidden bg-green-50 dark:bg-green-900 cursor-pointer" onClick={() => onProductClick(product)}>
        <Image
          src={product.thumbnail || product.images[0]}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {discount > 0 && (
          <Badge className="absolute top-2 left-2 bg-red-500 text-white">-{discount}%</Badge>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <Badge className="absolute top-2 right-2 bg-yellow-500 text-white">Tersisa {product.stock}</Badge>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
          className="absolute bottom-2 right-2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-green-50"
        >
          {addingToCart === product.id ? <Check className="h-5 w-5 text-green-600" /> : <Plus className="h-5 w-5 text-green-600" />}
        </button>
      </div>
      <CardContent className="p-3 md:p-4">
        <div className="text-xs text-green-600 dark:text-green-400 mb-1">{product.seller?.storeName}</div>
        <h3 className="font-medium text-sm md:text-base text-gray-900 dark:text-white line-clamp-2 mb-2 cursor-pointer hover:text-green-600" onClick={() => onProductClick(product)}>
          {product.name}
        </h3>
        
        <div className="flex items-center gap-1 mb-2">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs text-gray-600 dark:text-gray-300">{product.rating} ({product.totalReviews})</span>
          <span className="text-xs text-gray-400 ml-auto">Terjual {product.sold}</span>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          {product.discountPrice ? (
            <>
              <span className="font-bold text-green-600 dark:text-green-400">{formatPrice(product.discountPrice)}</span>
              <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
            </>
          ) : (
            <span className="font-bold text-green-600 dark:text-green-400">{formatPrice(product.price)}</span>
          )}
        </div>
        
        {product.difficultyLevel && (
          <Badge variant="outline" className={`mt-2 text-xs ${DIFFICULTY_LABELS[product.difficultyLevel].color}`}>
            {DIFFICULTY_LABELS[product.difficultyLevel].label}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}

// ==================== CATEGORY VIEW ====================
interface CategoryViewProps {
  category: ProductCategory | undefined;
  products: Product[];
  isLoading: boolean;
  filters: Record<string, string>;
  onFilterChange: (filters: Record<string, string>) => void;
  onFetchProducts: () => void;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  addingToCart: string | null;
  onNavigate: (view: ViewType, params?: Record<string, string>) => void;
  formatPrice: (price: number) => string;
}

function CategoryView({ category, products, isLoading, filters, onFilterChange, onFetchProducts, onProductClick, onAddToCart, addingToCart, onNavigate, formatPrice }: CategoryViewProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    onFetchProducts();
  }, [category, filters]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <button onClick={() => onNavigate('home', {})} className="hover:text-green-600">Beranda</button>
        <ChevronRight className="h-4 w-4" />
        <span className="text-green-600 font-medium">{category ? CATEGORY_INFO[category].label : 'Semua Tanaman'}</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters Sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filter
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium mb-2 block">Kategori</Label>
                <Select value={filters.category || 'ALL'} onValueChange={(v) => onFilterChange({ ...filters, category: v === 'ALL' ? '' : v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Kategori</SelectItem>
                    {(['TANAMAN_DAUN', 'TANAMAN_BERBUNGA', 'SUKULEN_KAKTUS', 'STARTER_KIT'] as ProductCategory[]).map((cat) => (
                      <SelectItem key={cat} value={cat}>{CATEGORY_INFO[cat].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Harga</Label>
                <div className="flex gap-2">
                  <Input placeholder="Min" type="number" value={filters.minPrice} onChange={(e) => onFilterChange({ ...filters, minPrice: e.target.value })} />
                  <Input placeholder="Max" type="number" value={filters.maxPrice} onChange={(e) => onFilterChange({ ...filters, maxPrice: e.target.value })} />
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Tingkat Kesulitan</Label>
                <Select value={filters.difficulty || 'ALL'} onValueChange={(v) => onFilterChange({ ...filters, difficulty: v === 'ALL' ? '' : v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua</SelectItem>
                    <SelectItem value="MUDAH">Mudah</SelectItem>
                    <SelectItem value="SEDANG">Sedang</SelectItem>
                    <SelectItem value="SULIT">Sulit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Penempatan</Label>
                <Select value={filters.placement || 'ALL'} onValueChange={(v) => onFilterChange({ ...filters, placement: v === 'ALL' ? '' : v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua</SelectItem>
                    <SelectItem value="INDOOR">Indoor</SelectItem>
                    <SelectItem value="OUTDOOR">Outdoor</SelectItem>
                    <SelectItem value="BOTH">Keduanya</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={onFetchProducts} className="w-full bg-green-600 hover:bg-green-700">
                Terapkan Filter
              </Button>
            </CardContent>
          </Card>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {category ? CATEGORY_INFO[category].label : 'Semua Tanaman'}
            </h1>
            <div className="flex items-center gap-2">
              <Button variant={viewMode === 'grid' ? 'default' : 'outline'} size="icon" onClick={() => setViewMode('grid')}>
                <Grid className="h-4 w-4" />
              </Button>
              <Button variant={viewMode === 'list' ? 'default' : 'outline'} size="icon" onClick={() => setViewMode('list')}>
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}><Skeleton className="aspect-square" /></Card>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 gap-4' : 'space-y-4'}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onProductClick={onProductClick} onAddToCart={onAddToCart} addingToCart={addingToCart} formatPrice={formatPrice} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Leaf className="h-16 w-16 mx-auto text-green-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Tidak ada produk ditemukan</h3>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== EDUCATION VIEW ====================
interface EducationViewProps {
  articles: Article[];
  onNavigate: (view: ViewType, params?: Record<string, string>) => void;
  onArticleClick: (article: Article) => void;
}

function EducationView({ articles, onNavigate, onArticleClick }: EducationViewProps) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <button onClick={() => onNavigate('home', {})} className="hover:text-green-600">Beranda</button>
        <ChevronRight className="h-4 w-4" />
        <span className="text-green-600 font-medium">Edukasi</span>
      </div>

      <div className="text-center mb-12">
        <Badge className="bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100 mb-4">
          <BookOpen className="h-3 w-3 mr-1" />
          Edukasi
        </Badge>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Pelajari Cara Merawat Tanaman</h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Tips dan panduan lengkap untuk merawat tanaman hias kesayangan Anda
        </p>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="all">Semua</TabsTrigger>
          <TabsTrigger value="TIPS_PERAWATAN">Tips Perawatan</TabsTrigger>
          <TabsTrigger value="PANDUAN">Panduan</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} onClick={() => onArticleClick(article)} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="TIPS_PERAWATAN">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.filter(a => a.category === 'TIPS_PERAWATAN').map((article) => (
              <ArticleCard key={article.id} article={article} onClick={() => onArticleClick(article)} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="PANDUAN">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.filter(a => a.category === 'PANDUAN').map((article) => (
              <ArticleCard key={article.id} article={article} onClick={() => onArticleClick(article)} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ArticleCard({ article, onClick }: { article: Article; onClick: () => void }) {
  return (
    <Card className="overflow-hidden h-full hover:shadow-lg transition-shadow cursor-pointer" onClick={onClick}>
      <div className="aspect-video relative bg-green-50">
        {article.thumbnail ? (
          <Image src={article.thumbnail} alt={article.title} fill className="object-cover" unoptimized />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200">
            <BookOpen className="h-12 w-12 text-green-400" />
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <Badge variant="outline" className="mb-2 border-green-500 text-green-700">
          {article.category === 'TIPS_PERAWATAN' ? 'Tips Perawatan' : 'Panduan'}
        </Badge>
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2">{article.title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{article.views.toLocaleString()} views</p>
      </CardContent>
    </Card>
  );
}

// ==================== ARTICLE DETAIL VIEW ====================
interface ArticleDetailViewProps {
  article: Article | null;
  isLoading: boolean;
  onNavigate: (view: ViewType, params?: Record<string, string>) => void;
}

function ArticleDetailView({ article, isLoading, onNavigate }: ArticleDetailViewProps) {
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        <Skeleton className="h-12 w-3/4 mb-4" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <BookOpen className="h-16 w-16 mx-auto text-green-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Artikel tidak ditemukan</h3>
          <Button onClick={() => onNavigate('edukasi', {})} className="mt-4 bg-green-600 hover:bg-green-700">
            Kembali ke Edukasi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <button onClick={() => onNavigate('home', {})} className="hover:text-green-600">Beranda</button>
        <ChevronRight className="h-4 w-4" />
        <button onClick={() => onNavigate('edukasi', {})} className="hover:text-green-600">Edukasi</button>
        <ChevronRight className="h-4 w-4" />
        <span className="text-green-600 font-medium line-clamp-1">{article.title}</span>
      </div>

      <article className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="outline" className="border-green-500 text-green-700">
              {article.category === 'TIPS_PERAWATAN' ? 'Tips Perawatan' : 'Panduan'}
            </Badge>
            <span className="text-sm text-gray-500">{article.views.toLocaleString()} views</span>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {article.title}
          </h1>
          
          {article.author && (
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{article.author}</p>
                <p className="text-sm">{new Date(article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
          )}
        </header>

        {/* Thumbnail */}
        {article.thumbnail && (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-8 shadow-lg">
            <Image src={article.thumbnail} alt={article.title} fill className="object-cover" unoptimized />
          </div>
        )}

        {/* Content */}
        <div className="prose prose-lg prose-green dark:prose-invert max-w-none">
          <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 leading-relaxed text-base md:text-lg">
            {article.content}
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <Button 
            variant="outline" 
            className="border-green-600 text-green-700 dark:text-green-400"
            onClick={() => onNavigate('edukasi', {})}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke Daftar Artikel
          </Button>
        </div>
      </article>
    </div>
  );
}

// ==================== PRODUCT DETAIL VIEW ====================
interface ProductDetailViewProps {
  product: Product | null;
  isLoading: boolean;
  onAddToCart: (product: Product) => void;
  addingToCart: string | null;
  onNavigate: (view: ViewType, params?: Record<string, string>) => void;
  formatPrice: (price: number) => string;
  user: User | null;
  isAuthenticated: boolean;
  onOpenAuth: () => void;
}

interface ProductReview {
  id: string;
  rating: number;
  comment: string | null;
  images: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatar: string | null;
  };
}

function ProductDetailView({ product, isLoading, onAddToCart, addingToCart, onNavigate, formatPrice, user, isAuthenticated, onOpenAuth }: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewSummary, setReviewSummary] = useState({ total: 0, average: 0 });
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  
  // Chat states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Array<{ id: string; content: string; createdAt: string; sender: { id: string; name: string; avatar: string | null } }>>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const messagesEndRef = useState<HTMLDivElement | null>(null)[0];
  const messagesEndCallbackRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      node.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Fetch reviews when product changes
  useEffect(() => {
    const fetchReviews = async () => {
      if (!product) return;
      
      setIsLoadingReviews(true);
      try {
        const res = await fetch(`/api/reviews?productId=${product.id}`);
        const data = await res.json();
        if (data.success) {
          setReviews(data.data);
          setReviewSummary(data.summary);
        }
      } catch (error) {
        console.error('Failed to fetch reviews:', error);
      } finally {
        setIsLoadingReviews(false);
      }
    };
    
    fetchReviews();
  }, [product?.id]);

  // Chat functions
  const handleOpenChat = async () => {
    if (!isAuthenticated) {
      onOpenAuth();
      return;
    }
    
    if (!product?.seller?.userId) return;
    
    setIsLoadingChat(true);
    setIsChatOpen(true);
    
    try {
      // Create or get existing chat
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          userId: user?.id,
          sellerId: product.seller.userId,
          productId: product.id
        })
      });
      
      const data = await res.json();
      if (data.success) {
        setChatId(data.data.id);
        setMessages(data.data.messages || []);
      }
    } catch (error) {
      console.error('Error opening chat:', error);
    } finally {
      setIsLoadingChat(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !chatId || !user) return;
    
    setIsSending(true);
    try {
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          chatId,
          userId: user.id,
          content: newMessage.trim()
        })
      });
      
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, data.data]);
        setNewMessage('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const formatChatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <Skeleton className="aspect-square" />
          <div className="space-y-4"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Leaf className="h-16 w-16 mx-auto text-green-300 mb-4" />
        <h2 className="text-xl font-semibold mb-4">Produk tidak ditemukan</h2>
        <Button onClick={() => onNavigate('home', {})} className="bg-green-600 hover:bg-green-700">Kembali ke Beranda</Button>
      </div>
    );
  }

  const discount = product.discountPrice ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <button onClick={() => onNavigate('home', {})} className="flex items-center gap-2 text-gray-600 hover:text-green-600 mb-6">
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-green-50 dark:bg-green-900">
            <Image src={product.thumbnail || product.images[0]} alt={product.name} fill className="object-cover" />
            {discount > 0 && <Badge className="absolute top-4 left-4 bg-red-500 text-white text-lg px-3 py-1">-{discount}%</Badge>}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 border-green-200 dark:border-green-700">
                <Image src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="border-green-500 text-green-700">
                {CATEGORY_INFO[product.category].label}
              </Badge>
              {product.difficultyLevel && (
                <Badge variant="outline" className={DIFFICULTY_LABELS[product.difficultyLevel].color}>
                  {DIFFICULTY_LABELS[product.difficultyLevel].label}
                </Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{product.name}</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{product.rating}</span>
                <span className="text-gray-500">({product.totalReviews} ulasan)</span>
              </div>
              <span className="text-gray-500">Terjual {product.sold}</span>
            </div>
          </div>

          {/* Price */}
          <div className="bg-green-50 dark:bg-green-900 rounded-xl p-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-green-600 dark:text-green-400">
                {formatPrice(product.discountPrice || product.price)}
              </span>
              {product.discountPrice && (
                <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>
              )}
            </div>
          </div>

          {/* Custom Plant Fields */}
          {(product.lightLevel || product.waterNeed || product.placementType) && (
            <div className="grid grid-cols-3 gap-4">
              {product.lightLevel && (
                <div className="text-center p-3 bg-gray-50 dark:bg-green-900 rounded-lg">
                  <Sun className="h-6 w-6 mx-auto text-yellow-500 mb-1" />
                  <div className="text-xs text-gray-500">Cahaya</div>
                  <div className="text-sm font-medium">{LIGHT_LABELS[product.lightLevel].label}</div>
                </div>
              )}
              {product.waterNeed && (
                <div className="text-center p-3 bg-gray-50 dark:bg-green-900 rounded-lg">
                  <Droplets className="h-6 w-6 mx-auto text-blue-500 mb-1" />
                  <div className="text-xs text-gray-500">Air</div>
                  <div className="text-sm font-medium">{WATER_LABELS[product.waterNeed].label}</div>
                </div>
              )}
              {product.placementType && (
                <div className="text-center p-3 bg-gray-50 dark:bg-green-900 rounded-lg">
                  <Home className="h-6 w-6 mx-auto text-green-500 mb-1" />
                  <div className="text-xs text-gray-500">Penempatan</div>
                  <div className="text-sm font-medium">{PLACEMENT_LABELS[product.placementType].label}</div>
                </div>
              )}
            </div>
          )}

          {/* Plant Dimensions */}
          {(product.height || product.potSize) && (
            <div className="flex gap-4 text-sm text-gray-600">
              {product.height && <span>Tinggi: {product.height}</span>}
              {product.potSize && <span>Pot: {product.potSize}</span>}
            </div>
          )}

          {/* Description */}
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Deskripsi</h3>
            <p className="text-gray-600 dark:text-gray-300 whitespace-pre-line">{product.description}</p>
          </div>

          {/* Seller Info */}
          {product.seller && (
            <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-green-900 rounded-xl">
              <div className="w-12 h-12 bg-green-200 dark:bg-green-700 rounded-full flex items-center justify-center">
                <Store className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">{product.seller.storeName}</div>
                <div className="text-sm text-gray-500">{product.seller.city}, {product.seller.district}</div>
              </div>
              {product.seller.isVerified && (
                <Badge className="ml-auto bg-green-100 text-green-700">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Terverifikasi
                </Badge>
              )}
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="flex items-center gap-4">
            <div className="flex items-center border border-green-200 dark:border-green-700 rounded-lg">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center text-green-600 hover:bg-green-50 rounded-l-lg">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="w-10 h-10 flex items-center justify-center text-green-600 hover:bg-green-50 rounded-r-lg">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className="text-sm text-gray-500">Stok: {product.stock}</span>
          </div>

          <div className="flex gap-4">
            <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => onAddToCart(product)} disabled={product.stock === 0}>
              {addingToCart === product.id ? <Check className="h-5 w-5 mr-2" /> : <ShoppingBag className="h-5 w-5 mr-2" />}
              {product.stock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
            </Button>
            <Button variant="outline" className="border-green-600 text-green-700" onClick={handleOpenChat}>
              <MessageSquare className="h-5 w-5 mr-2" />
              Chat Toko
            </Button>
            <Button variant="outline" className="border-green-600 text-green-700">
              <Heart className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Chat Dialog */}
      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-green-600" />
              Chat dengan {product?.seller?.storeName || 'Toko'}
            </DialogTitle>
            <DialogDescription>
              Tanyakan tentang produk ini
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col h-80">
            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4 border rounded-lg mb-4">
              {isLoadingChat ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-6 w-6 animate-spin text-green-600" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <MessageSquare className="h-12 w-12 mb-2 text-gray-300" />
                  <p>Mulai percakapan dengan toko</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender.id === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          msg.sender.id === user?.id
                            ? 'bg-green-600 text-white rounded-br-none'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <span className={`text-xs ${msg.sender.id === user?.id ? 'text-green-100' : 'text-gray-500'}`}>
                          {formatChatTime(msg.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndCallbackRef} />
                </div>
              )}
            </ScrollArea>
            
            {/* Input Area */}
            <div className="flex gap-2">
              <Input
                placeholder="Ketik pesan..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isSending}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || isSending}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reviews Section */}
      <div className="mt-12">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-green-600" />
                  Ulasan Pembeli
                </CardTitle>
                <CardDescription className="mt-1">
                  {reviewSummary.total > 0 
                    ? `${reviewSummary.total} ulasan · Rata-rata ${reviewSummary.average.toFixed(1)} dari 5`
                    : 'Belum ada ulasan untuk produk ini'}
                </CardDescription>
              </div>
              {reviewSummary.total > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-5 w-5 ${
                          star <= Math.round(reviewSummary.average)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-bold text-lg">{reviewSummary.average.toFixed(1)}</span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingReviews ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4 p-4 border rounded-lg">
                    <Skeleton className="w-12 h-12 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : reviews.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {reviews.map((review) => (
                  <div key={review.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center overflow-hidden">
                        {review.user.avatar ? (
                          <img src={review.user.avatar} alt={review.user.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="h-5 w-5 text-green-600 dark:text-green-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900 dark:text-white">{review.user.name}</span>
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-3 w-3 ${
                                  star <= review.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-gray-600 dark:text-gray-300 text-sm">{review.comment}</p>
                        )}
                        {review.images && (
                          <div className="flex gap-2 mt-2">
                            {JSON.parse(review.images).map((img: string, i: number) => (
                              <div key={i} className="relative w-16 h-16 rounded overflow-hidden">
                                <img src={img} alt={`Review image ${i + 1}`} className="w-full h-full object-cover" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">Belum ada ulasan untuk produk ini</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ==================== SEARCH VIEW ====================
interface SearchViewProps {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  products: Product[];
  isLoading: boolean;
  filters: Record<string, string>;
  onFilterChange: (filters: Record<string, string>) => void;
  onSearch: (e: React.FormEvent) => void;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  addingToCart: string | null;
  formatPrice: (price: number) => string;
}

function SearchView({ searchQuery, onSearchQueryChange, products, isLoading, filters, onFilterChange, onSearch, onProductClick, onAddToCart, addingToCart, formatPrice }: SearchViewProps) {
  return (
    <div className="container mx-auto px-4 py-8">
      <form onSubmit={onSearch} className="mb-8">
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            type="search"
            placeholder="Cari tanaman hias..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="pl-12 pr-4 h-12 text-lg border-green-200 focus:border-green-500"
          />
        </div>
      </form>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {searchQuery ? `Hasil pencarian "${searchQuery}"` : 'Cari Tanaman'}
        </h1>
        <p className="text-gray-500">{products.length} produk ditemukan</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}><Skeleton className="aspect-square" /></Card>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onProductClick={onProductClick} onAddToCart={onAddToCart} addingToCart={addingToCart} formatPrice={formatPrice} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Search className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Tidak ada hasil</h3>
          <p className="text-gray-500">Coba kata kunci lain</p>
        </div>
      )}
    </div>
  );
}

// ==================== CHECKOUT VIEW ====================
interface CheckoutViewProps {
  cartItems: Array<{ id: string; productId: string; quantity: number; product: Product }>;
  totalPrice: number;
  onClearCart: () => void;
  onNavigate: (view: ViewType, params?: Record<string, string>) => void;
  formatPrice: (price: number) => string;
  user: User | null;
}

function CheckoutView({ cartItems, totalPrice, onClearCart, onNavigate, formatPrice, user }: CheckoutViewProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [shippingType, setShippingType] = useState<'STANDARD' | 'INSTANT'>('STANDARD');
  const [expedition, setExpedition] = useState<string>('JNE');
  const [recipientName, setRecipientName] = useState(user?.name || '');
  const [recipientPhone, setRecipientPhone] = useState(user?.phone || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  
  // Address integration
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);

  // Payment integration
  const [createdOrders, setCreatedOrders] = useState<Array<{ id: string; orderNumber: string; total: number }>>([]);
  const [paymentAccounts, setPaymentAccounts] = useState<Array<{ id: string; bankName: string; bankAccount: string; holderName: string; isDefault: boolean }>>([]);
  const [selectedPaymentAccount, setSelectedPaymentAccount] = useState<string>('');
  const [paymentProof, setPaymentProof] = useState('');
  const [isUploadingPayment, setIsUploadingPayment] = useState(false);
  const [paymentUploaded, setPaymentUploaded] = useState(false);
  const [showPaymentSection, setShowPaymentSection] = useState(false);

  const shippingCost = shippingType === 'INSTANT' ? 25000 : 15000;
  const grandTotal = totalPrice + shippingCost;

  // Fetch user addresses on mount
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!user) return;
      
      setIsLoadingAddresses(true);
      try {
        const res = await fetch(`/api/addresses?userId=${user.id}`);
        const data = await res.json();
        if (data.success && data.data.length > 0) {
          setAddresses(data.data);
          // Auto-select default address or first address
          const defaultAddress = data.data.find((a: Address) => a.isDefault) || data.data[0];
          setSelectedAddressId(defaultAddress.id);
          // Populate recipient info from default address
          setRecipientName(defaultAddress.recipient);
          setRecipientPhone(defaultAddress.phone);
          setShippingAddress(`${defaultAddress.fullAddress}, ${defaultAddress.district}, ${defaultAddress.city}, ${defaultAddress.province} ${defaultAddress.postalCode}`);
        }
      } catch (err) {
        console.error('Failed to fetch addresses:', err);
      } finally {
        setIsLoadingAddresses(false);
      }
    };
    
    fetchAddresses();
  }, [user]);

  // Fetch payment accounts when showing payment section
  useEffect(() => {
    const fetchPaymentAccounts = async () => {
      if (!showPaymentSection) return;
      
      try {
        const res = await fetch('/api/payment?type=accounts');
        const data = await res.json();
        if (data.success && data.data.length > 0) {
          setPaymentAccounts(data.data);
          const defaultAccount = data.data.find((a: { isDefault: boolean }) => a.isDefault) || data.data[0];
          setSelectedPaymentAccount(defaultAccount.id);
        }
      } catch (err) {
        console.error('Failed to fetch payment accounts:', err);
      }
    };
    
    fetchPaymentAccounts();
  }, [showPaymentSection]);

  // Handle address selection
  const handleAddressSelect = (addressId: string) => {
    setSelectedAddressId(addressId);
    const selected = addresses.find(a => a.id === addressId);
    if (selected) {
      setRecipientName(selected.recipient);
      setRecipientPhone(selected.phone);
      setShippingAddress(`${selected.fullAddress}, ${selected.district}, ${selected.city}, ${selected.province} ${selected.postalCode}`);
    }
  };

  // Handle payment proof upload
  const handleUploadPayment = async () => {
    if (!paymentProof || !selectedPaymentAccount) {
      setError('Pilih rekening pembayaran dan upload bukti pembayaran');
      return;
    }

    const selectedAccount = paymentAccounts.find(a => a.id === selectedPaymentAccount);
    if (!selectedAccount) return;

    setIsUploadingPayment(true);
    setError('');

    try {
      // Upload payment proof for all orders
      const uploadPromises = createdOrders.map(order => 
        fetch('/api/payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: order.id,
            paymentProof,
            bankName: selectedAccount.bankName,
            bankAccount: selectedAccount.bankAccount,
            holderName: selectedAccount.holderName,
          }),
        })
      );

      const results = await Promise.all(uploadPromises);
      const allSuccess = results.every(r => r.ok);

      if (allSuccess) {
        setPaymentUploaded(true);
        toast({ title: 'Bukti Pembayaran Terkirim', description: 'Menunggu verifikasi admin' });
      } else {
        setError('Gagal mengupload bukti pembayaran. Silakan coba lagi.');
      }
    } catch (err) {
      console.error('Upload payment error:', err);
      setError('Terjadi kesalahan saat mengupload bukti pembayaran.');
    } finally {
      setIsUploadingPayment(false);
    }
  };

  const handleCheckout = async () => {
    setError('');
    
    if (!recipientName || !recipientPhone || !shippingAddress) {
      setError('Mohon lengkapi semua data pengiriman');
      return;
    }

    if (!user) {
      setError('Silakan login terlebih dahulu');
      return;
    }

    if (cartItems.length === 0) {
      setError('Keranjang belanja kosong');
      return;
    }

    setIsLoading(true);

    try {
      // Get buyer profile
      const buyerRes = await fetch(`/api/users/${user.id}/buyer`);
      const buyerData = await buyerRes.json();
      
      let buyerId = buyerData.data?.id;
      
      // Create buyer profile if not exists
      if (!buyerId) {
        const createBuyerRes = await fetch('/api/users/buyer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id }),
        });
        const createBuyerData = await createBuyerRes.json();
        buyerId = createBuyerData.data?.id;
      }

      if (!buyerId) {
        setError('Gagal membuat profil pembeli');
        setIsLoading(false);
        return;
      }

      // Group items by seller
      const itemsBySeller: Record<string, typeof cartItems> = {};
      cartItems.forEach(item => {
        const sellerId = item.product.sellerId;
        if (!itemsBySeller[sellerId]) {
          itemsBySeller[sellerId] = [];
        }
        itemsBySeller[sellerId].push(item);
      });

      // Create orders for each seller
      const orderPromises = Object.entries(itemsBySeller).map(async ([sellerId, items]) => {
        const orderItems = items.map(item => ({
          productId: item.productId,
          productName: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
          discount: item.product.discountPrice || 0,
          subtotal: (item.product.discountPrice || item.product.price) * item.quantity,
        }));

        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            buyerId,
            sellerId,
            items: orderItems,
            shippingType,
            expedition: shippingType === 'STANDARD' ? expedition : 'INSTANT',
            shippingCost,
            recipientName,
            recipientPhone,
            shippingAddress,
            notes,
          }),
        });

        return response.json();
      });

      const results = await Promise.all(orderPromises);
      const allSuccess = results.every(r => r.success);

      if (allSuccess) {
        // Store created orders for payment
        const orders = results.map(r => ({
          id: r.data.id,
          orderNumber: r.data.orderNumber,
          total: r.data.total,
        }));
        setCreatedOrders(orders);
        setOrderNumber(orders[0]?.orderNumber || `BK${Date.now().toString(36).toUpperCase()}`);
        setOrderSuccess(true);
        setShowPaymentSection(true);
        onClearCart();
      } else {
        // Check for specific errors
        const failedResult = results.find(r => !r.success);
        const errorMsg = failedResult?.error || '';
        if (errorMsg.includes('not found')) {
          setError('Produk di keranjang sudah tidak tersedia. Keranjang akan dikosongkan, silakan tambahkan produk ulang.');
          onClearCart();
        } else {
          setError('Gagal membuat pesanan. Silakan coba lagi.');
        }
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  // Success View with Payment Section
  if (orderSuccess) {
    // Calculate total for all orders
    const totalPayment = createdOrders.reduce((sum, o) => sum + o.total, 0);
    const selectedAccount = paymentAccounts.find(a => a.id === selectedPaymentAccount);

    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-6">
              {paymentUploaded ? (
                <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
              ) : (
                <CreditCard className="h-10 w-10 text-green-600 dark:text-green-400" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {paymentUploaded ? 'Pembayaran Terkirim!' : 'Pesanan Berhasil!'}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              {paymentUploaded 
                ? 'Menunggu verifikasi admin. Anda akan diinformasikan setelah pembayaran dikonfirmasi.'
                : 'Silakan lakukan pembayaran sesuai instruksi di bawah ini.'}
            </p>
          </div>

          {/* Order Numbers */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Nomor Pesanan</p>
              {createdOrders.map((order, idx) => (
                <p key={order.id} className="font-bold text-green-600">{order.orderNumber}{idx < createdOrders.length - 1 ? ', ' : ''}</p>
              ))}
            </CardContent>
          </Card>

          {/* Payment Section - Show if not yet uploaded */}
          {!paymentUploaded && (
            <>
              {/* Payment Amount */}
              <Card className="mb-6 border-2 border-green-500">
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Pembayaran</p>
                    <p className="text-3xl font-bold text-green-600">{formatPrice(totalPayment)}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Bank Account Selection */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-green-600" />
                    Pilih Rekening Pembayaran
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {paymentAccounts.map((account) => (
                    <div
                      key={account.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedPaymentAccount === account.id
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                          : 'border-gray-200 hover:border-green-300 dark:border-gray-700'
                      }`}
                      onClick={() => setSelectedPaymentAccount(account.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900 dark:text-white">{account.bankName}</span>
                            {account.isDefault && (
                              <Badge className="bg-green-100 text-green-700 text-xs">Rekomendasi</Badge>
                            )}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                            No. Rekening: <span className="font-mono font-medium">{account.bankAccount}</span>
                          </div>
                          <div className="text-sm text-gray-500">a.n. {account.holderName}</div>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedPaymentAccount === account.id
                            ? 'border-green-500 bg-green-500'
                            : 'border-gray-300'
                        }`}>
                          {selectedPaymentAccount === account.id && (
                            <Check className="h-3 w-3 text-white" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Copy Instructions */}
                  {selectedAccount && (
                    <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        <strong>Instruksi Pembayaran:</strong><br />
                        1. Transfer sebesar <strong>{formatPrice(totalPayment)}</strong><br />
                        2. Ke rekening <strong>{selectedAccount.bankName}</strong> a.n. <strong>{selectedAccount.holderName}</strong><br />
                        3. No. Rekening: <strong className="font-mono">{selectedAccount.bankAccount}</strong><br />
                        4. Upload bukti transfer di bawah ini
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Upload Payment Proof */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-green-600" />
                    Upload Bukti Pembayaran
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>URL Bukti Pembayaran</Label>
                    <Input
                      placeholder="Paste URL gambar bukti transfer..."
                      value={paymentProof}
                      onChange={(e) => setPaymentProof(e.target.value)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Upload gambar ke layanan hosting (seperti imgur, Google Drive) dan paste linknya di sini
                    </p>
                  </div>
                  
                  {paymentProof && (
                    <div className="border rounded-lg p-2">
                      <img 
                        src={paymentProof} 
                        alt="Bukti Pembayaran" 
                        className="max-h-48 mx-auto rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
                    </div>
                  )}

                  <Button
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={handleUploadPayment}
                    disabled={isUploadingPayment || !paymentProof || !selectedPaymentAccount}
                  >
                    {isUploadingPayment ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Mengirim Bukti...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Kirim Bukti Pembayaran
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </>
          )}

          {/* Payment Uploaded Status */}
          {paymentUploaded && (
            <Card className="mb-6 border-2 border-yellow-500">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                    <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Menunggu Verifikasi Admin</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Bukti pembayaran Anda sedang diverifikasi oleh admin.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 justify-center">
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => onNavigate('buyer-dashboard', {})}
            >
              Lihat Pesanan
            </Button>
            <Button 
              variant="outline"
              className="border-green-600 text-green-700"
              onClick={() => onNavigate('home', {})}
            >
              Kembali Belanja
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Redirect if not logged in
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold mb-4">Silakan login untuk melanjutkan checkout</h2>
        <Button onClick={() => onNavigate('home', {})} className="bg-green-600 hover:bg-green-700">Kembali ke Beranda</Button>
      </div>
    );
  }

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold mb-4">Keranjang belanja kosong</h2>
        <Button onClick={() => onNavigate('home', {})} className="bg-green-600 hover:bg-green-700">Mulai Belanja</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <button onClick={() => onNavigate('home', {})} className="flex items-center gap-2 text-gray-600 hover:text-green-600 mb-6">
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </button>

      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Checkout</h1>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <span className="text-red-700 dark:text-red-300">{error}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recipient Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPinned className="h-5 w-5 text-green-600" />
                Informasi Penerima
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Address Selector */}
              {addresses.length > 0 && (
                <div className="space-y-3">
                  <Label>Pilih Alamat Tersimpan</Label>
                  {isLoadingAddresses ? (
                    <div className="flex items-center gap-2 text-gray-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memuat alamat...
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-all ${
                            selectedAddressId === address.id
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                              : 'border-gray-200 hover:border-green-300 dark:border-gray-700'
                          }`}
                          onClick={() => handleAddressSelect(address.id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900 dark:text-white">{address.recipient}</span>
                                {address.isDefault && (
                                  <Badge className="bg-green-100 text-green-700 text-xs">Utama</Badge>
                                )}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">{address.phone}</div>
                              <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                {address.fullAddress}, {address.district}, {address.city}, {address.province} {address.postalCode}
                              </div>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selectedAddressId === address.id
                                ? 'border-green-500 bg-green-500'
                                : 'border-gray-300'
                            }`}>
                              {selectedAddressId === address.id && (
                                <Check className="h-3 w-3 text-white" />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="text-xs text-gray-500">* Edit field di bawah jika ingin mengubah data</div>
                </div>
              )}
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Nama Penerima</Label>
                  <Input placeholder="Nama lengkap" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
                </div>
                <div>
                  <Label>No. Telepon</Label>
                  <Input placeholder="08xxxxxxxxxx" value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Alamat Pengiriman</Label>
                <Textarea placeholder="Alamat lengkap dengan kode pos" value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} rows={3} />
              </div>
              <div>
                <Label>Catatan (Opsional)</Label>
                <Input placeholder="Catatan untuk penjual" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {/* Shipping Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-green-600" />
                Metode Pengiriman
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <button
                  className={`p-4 border rounded-xl text-left transition-all ${shippingType === 'STANDARD' ? 'border-green-500 bg-green-50 dark:bg-green-900' : 'border-gray-200 hover:border-green-300'}`}
                  onClick={() => setShippingType('STANDARD')}
                >
                  <div className="font-medium">Ekspedisi Reguler</div>
                  <div className="text-sm text-gray-500">3-5 hari kerja</div>
                  <div className="text-green-600 font-medium mt-2">{formatPrice(15000)}</div>
                </button>
                <button
                  className={`p-4 border rounded-xl text-left transition-all ${shippingType === 'INSTANT' ? 'border-green-500 bg-green-50 dark:bg-green-900' : 'border-gray-200 hover:border-green-300'}`}
                  onClick={() => setShippingType('INSTANT')}
                >
                  <div className="font-medium">Instant Delivery</div>
                  <div className="text-sm text-gray-500">Khusus wilayah Bandung</div>
                  <div className="text-green-600 font-medium mt-2">{formatPrice(25000)}</div>
                </button>
              </div>

              {shippingType === 'STANDARD' && (
                <div>
                  <Label>Pilih Ekspedisi</Label>
                  <Select value={expedition} onValueChange={setExpedition}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(EXPEDITION_LABELS).filter(([, v]) => v.type === 'standard').map(([key, value]) => (
                        <SelectItem key={key} value={key}>{value.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-green-600" />
                Ringkasan Pesanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.productId} className="flex gap-4">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-green-50">
                      <Image src={item.product.thumbnail || item.product.images[0]} alt={item.product.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{item.product.name}</div>
                      <div className="text-sm text-gray-500">{item.quantity} x {formatPrice(item.product.discountPrice || item.product.price)}</div>
                    </div>
                    <div className="font-medium">{formatPrice((item.product.discountPrice || item.product.price) * item.quantity)}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Ringkasan Pembayaran</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Ongkos Kirim</span>
                <span>{formatPrice(shippingCost)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-green-600">{formatPrice(grandTotal)}</span>
              </div>
              <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleCheckout} disabled={isLoading || cartItems.length === 0}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CreditCard className="h-4 w-4 mr-2" />}
                {isLoading ? 'Memproses...' : 'Bayar Sekarang'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ==================== ADMIN DASHBOARD ====================
interface AdminDashboardProps {
  data: Record<string, unknown>;
  users: User[];
  onRefresh: () => void;
  formatPrice: (price: number) => string;
}

// Payment verification type
interface PendingPayment {
  id: string;
  orderNumber: string;
  total: number;
  paymentProof: string;
  selectedBankName: string;
  selectedBankAccount: string;
  selectedHolderName: string;
  createdAt: string;
  buyer: {
    user: { id: string; name: string; email: string; phone: string };
  } | null;
  seller: { id: string; storeName: string; phone: string };
  items: Array<{ productName: string; quantity: number; subtotal: number }>;
}

function AdminDashboard({ data, users, onRefresh, formatPrice }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [userList, setUserList] = useState<User[]>(users);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isCommissionDialogOpen, setIsCommissionDialogOpen] = useState(false);
  const [commissionRate, setCommissionRate] = useState(5);
  const [isUpdatingUser, setIsUpdatingUser] = useState(false);
  const [isSavingCommission, setIsSavingCommission] = useState(false);
  
  // Content management states
  const [isBannerDialogOpen, setIsBannerDialogOpen] = useState(false);
  const [isArticleDialogOpen, setIsArticleDialogOpen] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(false);
  const [articleForm, setArticleForm] = useState({
    title: '',
    category: 'TIPS_PERAWATAN',
    content: '',
    thumbnail: '',
  });
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [isSavingArticle, setIsSavingArticle] = useState(false);

  // Banner management states
  const [banners, setBanners] = useState<{ id: string; title: string; image: string; link: string | null; isActive: boolean; order: number }[]>([]);
  const [isLoadingBanners, setIsLoadingBanners] = useState(false);
  const [bannerForm, setBannerForm] = useState({
    id: '',
    title: '',
    image: '',
    link: '',
    isActive: true,
    order: 0,
  });
  const [isSavingBanner, setIsSavingBanner] = useState(false);
  const [isAddBannerMode, setIsAddBannerMode] = useState(true);

  // Payment verification states
  const [pendingPayments, setPendingPayments] = useState<PendingPayment[]>([]);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PendingPayment | null>(null);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminUserId, setAdminUserId] = useState<string | null>(null);

  const { toast } = useToast();

  // Get admin user ID from auth store - use reactive subscription
  const authUser = useAuthStore((state) => state.user);

  useEffect(() => {
    if (authUser && authUser.role === 'ADMIN') {
      setAdminUserId(authUser.id);
    }
  }, [authUser]);

  const analyticsData = data as {
    users?: { total: number; sellers: number; buyers: number; active: number; pending: number; banned: number };
    products?: { total: number; active: number };
    orders?: { total: number; totalSales: number; totalCommission: number; pending: number; processing: number; shipped: number; completed: number };
  };

  // Fetch commission settings
  useEffect(() => {
    const fetchCommissionSettings = async () => {
      try {
        const res = await fetch('/api/commission-settings');
        const data = await res.json();
        if (data.success && data.data) {
          setCommissionRate(Math.round(data.data.rate * 100));
        }
      } catch (error) {
        console.error('Error fetching commission settings:', error);
      }
    };
    fetchCommissionSettings();
  }, []);

  // Update user list when prop changes
  useEffect(() => {
    setUserList(users);
  }, [users]);

  // Handle verify user
  const handleVerifyUser = async (userId: string) => {
    setIsUpdatingUser(true);
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status: 'VERIFIED' }),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Pengguna berhasil diverifikasi' });
        setUserList(prev => prev.map(u => u.id === userId ? { ...u, status: 'VERIFIED' } : u));
        onRefresh();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal memverifikasi pengguna', variant: 'destructive' });
    } finally {
      setIsUpdatingUser(false);
    }
  };

  // Handle ban user
  const handleBanUser = async (userId: string) => {
    if (!confirm('Apakah Anda yakin ingin memblokir pengguna ini?')) return;
    
    setIsUpdatingUser(true);
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status: 'BANNED' }),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Pengguna berhasil diblokir' });
        setUserList(prev => prev.map(u => u.id === userId ? { ...u, status: 'BANNED' } : u));
        onRefresh();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal memblokir pengguna', variant: 'destructive' });
    } finally {
      setIsUpdatingUser(false);
    }
  };

  // Handle unban user
  const handleUnbanUser = async (userId: string) => {
    setIsUpdatingUser(true);
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status: 'VERIFIED' }),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Pengguna berhasil diaktifkan kembali' });
        setUserList(prev => prev.map(u => u.id === userId ? { ...u, status: 'VERIFIED' } : u));
        onRefresh();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal mengaktifkan pengguna', variant: 'destructive' });
    } finally {
      setIsUpdatingUser(false);
    }
  };

  // Handle update user status (general function)
  const handleUpdateUserStatus = async (userId: string, newStatus: string) => {
    setIsUpdatingUser(true);
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status: newStatus }),
      });
      const result = await res.json();
      if (result.success) {
        const statusLabels: Record<string, string> = {
          'VERIFIED': 'terverifikasi',
          'PENDING': 'menunggu verifikasi',
          'BANNED': 'diblokir',
          'ACTIVE': 'diaktifkan'
        };
        toast({ title: 'Berhasil', description: `Status pengguna berhasil diubah menjadi ${statusLabels[newStatus] || newStatus}` });
        setUserList(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus as User['status'] } : u));
        onRefresh();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal mengubah status pengguna', variant: 'destructive' });
    } finally {
      setIsUpdatingUser(false);
    }
  };

  // Fetch articles for content management
  const fetchArticles = async () => {
    setIsLoadingArticles(true);
    try {
      const res = await fetch('/api/articles?limit=100&includeUnpublished=true');
      const data = await res.json();
      if (data.success) {
        setArticles(data.data);
      }
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setIsLoadingArticles(false);
    }
  };

  // Handle save article
  const handleSaveArticle = async () => {
    if (!articleForm.title || !articleForm.content) {
      toast({ title: 'Error', description: 'Judul dan konten harus diisi', variant: 'destructive' });
      return;
    }
    
    setIsSavingArticle(true);
    try {
      const isEditing = !!editingArticleId;
      const url = '/api/articles';
      const method = isEditing ? 'PUT' : 'POST';
      const body = isEditing 
        ? { 
            id: editingArticleId, 
            title: articleForm.title, 
            category: articleForm.category, 
            content: articleForm.content, 
            thumbnail: articleForm.thumbnail || null 
          }
        : { ...articleForm, isPublished: true };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: isEditing ? 'Artikel berhasil diperbarui' : 'Artikel berhasil disimpan' });
        setIsArticleDialogOpen(false);
        setArticleForm({ title: '', category: 'TIPS_PERAWATAN', content: '', thumbnail: '' });
        setEditingArticleId(null);
        fetchArticles();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menyimpan artikel', variant: 'destructive' });
    } finally {
      setIsSavingArticle(false);
    }
  };

  // Handle delete article
  const handleDeleteArticle = async (articleId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus artikel ini?')) return;
    
    try {
      const res = await fetch(`/api/articles?id=${articleId}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Artikel berhasil dihapus' });
        fetchArticles();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menghapus artikel', variant: 'destructive' });
    }
  };

  // Handle approve article
  const handleApproveArticle = async (articleId: string) => {
    try {
      const res = await fetch('/api/articles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: articleId, 
          verificationStatus: 'APPROVED',
          isPublished: true 
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Artikel berhasil disetujui dan dipublikasikan' });
        fetchArticles();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menyetujui artikel', variant: 'destructive' });
    }
  };

  // Handle reject article
  const handleRejectArticle = async (articleId: string) => {
    const reason = prompt('Masukkan alasan penolakan:');
    if (!reason) return;
    
    try {
      const res = await fetch('/api/articles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: articleId, 
          verificationStatus: 'REJECTED',
          rejectionReason: reason 
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Artikel telah ditolak' });
        fetchArticles();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menolak artikel', variant: 'destructive' });
    }
  };

  // Fetch articles when content tab is opened
  useEffect(() => {
    if (activeTab === 'content') {
      fetchArticles();
      fetchBanners();
    }
  }, [activeTab]);

  // Fetch banners for banner management
  const fetchBanners = async () => {
    setIsLoadingBanners(true);
    try {
      const res = await fetch('/api/banners');
      const data = await res.json();
      if (data.success) {
        setBanners(data.data);
      }
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setIsLoadingBanners(false);
    }
  };

  // Fetch pending payments for verification
  const fetchPendingPayments = async () => {
    setIsLoadingPayments(true);
    try {
      const res = await fetch('/api/payment?type=pending-orders');
      const data = await res.json();
      if (data.success) {
        setPendingPayments(data.data);
      }
    } catch (error) {
      console.error('Error fetching pending payments:', error);
    } finally {
      setIsLoadingPayments(false);
    }
  };

  // Handle verify payment
  const handleVerifyPayment = async (verified: boolean) => {
    if (!selectedPayment || !adminUserId) return;
    
    setIsVerifyingPayment(true);
    try {
      const res = await fetch('/api/payment', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedPayment.id,
          verified,
          adminId: adminUserId,
          rejectionReason: verified ? undefined : rejectionReason,
        }),
      });
      
      const result = await res.json();
      if (result.success) {
        toast({ 
          title: 'Berhasil', 
          description: verified 
            ? 'Pembayaran diverifikasi. Pesanan diteruskan ke penjual.' 
            : 'Bukti pembayaran ditolak.' 
        });
        setIsPaymentDialogOpen(false);
        setSelectedPayment(null);
        setRejectionReason('');
        fetchPendingPayments();
        onRefresh();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Gagal memverifikasi pembayaran';
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  // Handle quick verify payment (without dialog)
  const handleQuickVerifyPayment = async (payment: PendingPayment, verified: boolean) => {
    if (!adminUserId) return;

    setIsVerifyingPayment(true);
    try {
      const res = await fetch('/api/payment', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: payment.id,
          verified,
          adminId: adminUserId,
          rejectionReason: verified ? undefined : 'Ditolak oleh admin',
        }),
      });

      const result = await res.json();
      if (result.success) {
        toast({
          title: 'Berhasil',
          description: verified
            ? 'Pembayaran diverifikasi. Pesanan diteruskan ke penjual.'
            : 'Bukti pembayaran ditolak.'
        });
        fetchPendingPayments();
        onRefresh();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Gagal memverifikasi pembayaran';
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  // Fetch pending payments when tab changes
  useEffect(() => {
    if (activeTab === 'payment') {
      fetchPendingPayments();
    }
  }, [activeTab]);

  // Handle save banner
  const handleSaveBanner = async () => {
    if (!bannerForm.title || !bannerForm.image) {
      toast({ title: 'Error', description: 'Judul dan gambar harus diisi', variant: 'destructive' });
      return;
    }

    setIsSavingBanner(true);
    try {
      const method = isAddBannerMode ? 'POST' : 'PUT';
      const body = isAddBannerMode
        ? {
            title: bannerForm.title,
            image: bannerForm.image,
            link: bannerForm.link || null,
            isActive: bannerForm.isActive,
            order: bannerForm.order,
          }
        : {
            id: bannerForm.id,
            title: bannerForm.title,
            image: bannerForm.image,
            link: bannerForm.link || null,
            isActive: bannerForm.isActive,
            order: bannerForm.order,
          };

      const res = await fetch('/api/banners', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: isAddBannerMode ? 'Banner berhasil ditambahkan' : 'Banner berhasil diperbarui' });
        resetBannerForm();
        fetchBanners();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menyimpan banner', variant: 'destructive' });
    } finally {
      setIsSavingBanner(false);
    }
  };

  // Handle delete banner
  const handleDeleteBanner = async (bannerId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus banner ini?')) return;

    try {
      const res = await fetch(`/api/banners?id=${bannerId}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Banner berhasil dihapus' });
        fetchBanners();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menghapus banner', variant: 'destructive' });
    }
  };

  // Handle toggle banner active status
  const handleToggleBannerActive = async (bannerId: string, currentStatus: boolean) => {
    try {
      const res = await fetch('/api/banners', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: bannerId, isActive: !currentStatus }),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: `Banner ${!currentStatus ? 'diaktifkan' : 'dinonaktifkan'}` });
        fetchBanners();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal mengubah status banner', variant: 'destructive' });
    }
  };

  // Reset banner form
  const resetBannerForm = () => {
    setBannerForm({
      id: '',
      title: '',
      image: '',
      link: '',
      isActive: true,
      order: 0,
    });
    setIsAddBannerMode(true);
  };

  // Open edit banner mode
  const openEditBanner = (banner: { id: string; title: string; image: string; link: string | null; isActive: boolean; order: number }) => {
    setBannerForm({
      id: banner.id,
      title: banner.title,
      image: banner.image,
      link: banner.link || '',
      isActive: banner.isActive,
      order: banner.order,
    });
    setIsAddBannerMode(false);
  };

  // Handle save commission
  const handleSaveCommission = async () => {
    setIsSavingCommission(true);
    try {
      const res = await fetch('/api/commission-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rate: commissionRate / 100 }),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Pengaturan komisi berhasil diperbarui' });
        setIsCommissionDialogOpen(false);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menyimpan pengaturan komisi', variant: 'destructive' });
    } finally {
      setIsSavingCommission(false);
    }
  };

  // Open user detail dialog
  const openUserDialog = (user: User) => {
    setSelectedUser(user);
    setIsUserDialogOpen(true);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Admin</h1>
          <p className="text-gray-500">Kelola marketplace BerKembang</p>
        </div>
        <Button onClick={onRefresh} variant="outline" className="border-green-600 text-green-700">
          <ArrowRight className="h-4 w-4 mr-2 rotate-180" />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Pengguna</TabsTrigger>
          <TabsTrigger value="commission">Komisi</TabsTrigger>
          <TabsTrigger value="payment">Pembayaran</TabsTrigger>
          <TabsTrigger value="content">Konten</TabsTrigger>
          <TabsTrigger value="disputes">Sengketa</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm">Total Penjualan</p>
                    <p className="text-2xl font-bold">{formatPrice(analyticsData.orders?.totalSales || 0)}</p>
                  </div>
                  <DollarSign className="h-10 w-10 text-green-200" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Pengguna</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.users?.total || 0}</p>
                  </div>
                  <Users className="h-10 w-10 text-green-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Produk</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.products?.total || 0}</p>
                  </div>
                  <Package className="h-10 w-10 text-green-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Pesanan</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.orders?.total || 0}</p>
                  </div>
                  <ShoppingBag className="h-10 w-10 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Statistik Pengguna</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Penjual</span>
                    <Badge className="bg-green-100 text-green-700">{analyticsData.users?.sellers || 0}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Pembeli</span>
                    <Badge className="bg-blue-100 text-blue-700">{analyticsData.users?.buyers || 0}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Menunggu Verifikasi</span>
                    <Badge className="bg-yellow-100 text-yellow-700">{analyticsData.users?.pending || 0}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Diblokir</span>
                    <Badge className="bg-red-100 text-red-700">{analyticsData.users?.banned || 0}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status Pesanan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Menunggu</span>
                    <Badge className="bg-yellow-100 text-yellow-700">{analyticsData.orders?.pending || 0}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Diproses</span>
                    <Badge className="bg-blue-100 text-blue-700">{analyticsData.orders?.processing || 0}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Dikirim</span>
                    <Badge className="bg-purple-100 text-purple-700">{analyticsData.orders?.shipped || 0}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Selesai</span>
                    <Badge className="bg-green-100 text-green-700">{analyticsData.orders?.completed || 0}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Commission Info */}
          <Card className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900 dark:to-green-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 dark:text-green-400 font-medium">Total Komisi Diperoleh</p>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-300">{formatPrice(analyticsData.orders?.totalCommission || 0)}</p>
                </div>
                <div className="w-16 h-16 bg-green-200 dark:bg-green-700 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sales by Category */}
          <Card>
            <CardHeader>
              <CardTitle>Penjualan per Kategori</CardTitle>
              <CardDescription>Statistik penjualan berdasarkan kategori produk</CardDescription>
            </CardHeader>
            <CardContent>
              {(() => {
                const salesByCategory = (data as Record<string, unknown>).salesByCategory as Record<string, { quantity: number; revenue: number }> | undefined;
                const categories: ProductCategory[] = ['TANAMAN_DAUN', 'TANAMAN_BERBUNGA', 'SUKULEN_KAKTUS', 'STARTER_KIT'];
                const totalRevenue = salesByCategory ? Object.values(salesByCategory).reduce((sum, cat) => sum + cat.revenue, 0) : 0;

                return (
                  <div className="space-y-4">
                    {categories.map((cat) => {
                      const catData = salesByCategory?.[cat] || { quantity: 0, revenue: 0 };
                      const percentage = totalRevenue > 0 ? (catData.revenue / totalRevenue) * 100 : 0;
                      const Icon = CATEGORY_ICONS[cat];
                      const info = CATEGORY_INFO[cat];

                      return (
                        <div key={cat} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center">
                                <Icon className="h-4 w-4 text-green-600 dark:text-green-400" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{info.label}</p>
                                <p className="text-xs text-gray-500">{catData.quantity} terjual</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-green-600 dark:text-green-400">{formatPrice(catData.revenue)}</p>
                              <p className="text-xs text-gray-500">{percentage.toFixed(1)}%</p>
                            </div>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Manajemen Pengguna</CardTitle>
              <CardDescription>Kelola semua pengguna marketplace</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userList.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={u.role === 'ADMIN' ? 'border-purple-500 text-purple-700' : u.role === 'SELLER' ? 'border-green-500 text-green-700' : 'border-blue-500 text-blue-700'}>
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={u.status}
                          onValueChange={(value) => handleUpdateUserStatus(u.id, value)}
                          disabled={isUpdatingUser || u.role === 'ADMIN'}
                        >
                          <SelectTrigger className="w-36">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="VERIFIED">
                              <div className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                Terverifikasi
                              </div>
                            </SelectItem>
                            <SelectItem value="PENDING">
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-yellow-600" />
                                Pending
                              </div>
                            </SelectItem>
                            <SelectItem value="BANNED">
                              <div className="flex items-center gap-2">
                                <Ban className="h-4 w-4 text-red-600" />
                                Diblokir
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-blue-600"
                            onClick={() => openUserDialog(u)}
                            title="Lihat Detail"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {u.status === 'PENDING' && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-green-600"
                              onClick={() => handleVerifyUser(u.id)}
                              disabled={isUpdatingUser}
                              title="Verifikasi"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                          {u.status !== 'BANNED' && u.role !== 'ADMIN' && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-red-600"
                              onClick={() => handleBanUser(u.id)}
                              disabled={isUpdatingUser}
                              title="Blokir"
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          )}
                          {u.status === 'BANNED' && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-green-600"
                              onClick={() => handleUnbanUser(u.id)}
                              disabled={isUpdatingUser}
                              title="Aktifkan"
                            >
                              <UserCheck className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commission">
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan Komisi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Komisi Standar</div>
                  <div className="text-2xl font-bold text-green-600">{commissionRate}%</div>
                  <p className="text-xs text-gray-400 mt-1">Diterapkan untuk semua transaksi</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-gray-500">Total Komisi Bulan Ini</div>
                  <div className="text-2xl font-bold text-green-600">{formatPrice(analyticsData.orders?.totalCommission || 0)}</div>
                </div>
              </div>
              <Button 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => setIsCommissionDialogOpen(true)}
              >
                <Settings className="h-4 w-4 mr-2" />
                Ubah Pengaturan Komisi
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <div className="space-y-6">
            {/* Payment Verification Section */}
            <Card className="border-yellow-200 dark:border-yellow-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                      <CreditCard className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <CardTitle>Verifikasi Pembayaran</CardTitle>
                      <CardDescription>Bukti pembayaran yang menunggu verifikasi admin</CardDescription>
                    </div>
                  </div>
                  {pendingPayments.length > 0 && (
                    <Badge className="bg-yellow-100 text-yellow-700">{pendingPayments.length} menunggu</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingPayments ? (
                  <div className="space-y-4">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="flex gap-4 p-4 border rounded-lg">
                        <Skeleton className="w-24 h-24 rounded" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="h-3 w-1/3" />
                          <Skeleton className="h-3 w-2/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : pendingPayments.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {pendingPayments.map((payment) => (
                      <div key={payment.id} className="p-4 border border-yellow-200 dark:border-yellow-800 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                        <div className="flex gap-4">
                          <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            <img 
                              src={payment.paymentProof} 
                              alt="Bukti Pembayaran" 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/placeholder-image.png';
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-900 dark:text-white">#{payment.orderNumber}</span>
                              <Badge className="bg-green-100 text-green-700">{formatPrice(payment.total)}</Badge>
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                              <p><span className="text-gray-500">Pembeli:</span> {payment.buyer?.user?.name || '-'} ({payment.buyer?.user?.email || '-'})</p>
                              <p><span className="text-gray-500">Penjual:</span> {payment.seller?.storeName || '-'}</p>
                              <p><span className="text-gray-500">Rekening Tujuan:</span> {payment.selectedBankName} - {payment.selectedBankAccount} a.n. {payment.selectedHolderName}</p>
                              <p><span className="text-gray-500">Tanggal:</span> {new Date(payment.createdAt).toLocaleString('id-ID')}</p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 self-center">
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-blue-500 text-blue-600 hover:bg-blue-50"
                              onClick={() => {
                                setSelectedPayment(payment);
                                setIsPaymentDialogOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Lihat Bukti Bayar
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleQuickVerifyPayment(payment, false)}
                              disabled={isVerifyingPayment}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Tolak
                            </Button>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleQuickVerifyPayment(payment, true)}
                              disabled={isVerifyingPayment}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Verifikasi
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                    <p>Tidak ada pembayaran menunggu verifikasi</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Accounts Section */}
            <PaymentAccountsTab />
          </div>
        </TabsContent>

        <TabsContent value="content">
          <div className="space-y-6">
            {/* Pending Articles for Verification */}
            <Card className="border-yellow-200 dark:border-yellow-800">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <CardTitle>Artikel Menunggu Verifikasi</CardTitle>
                    <CardDescription>Artikel dari penjual yang perlu disetujui sebelum dipublikasikan</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingArticles ? (
                  <div className="space-y-4">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="flex gap-4 p-4 border rounded-lg">
                        <Skeleton className="w-20 h-14 rounded" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : articles.filter(a => a.verificationStatus === 'PENDING').length > 0 ? (
                  <div className="space-y-4 max-h-80 overflow-y-auto">
                    {articles.filter(a => a.verificationStatus === 'PENDING').map((article) => (
                      <div key={article.id} className="p-4 border border-yellow-200 dark:border-yellow-800 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                        <div className="flex gap-4">
                          <div className="w-20 h-14 bg-green-100 dark:bg-green-900 rounded flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                            {article.thumbnail ? (
                              <Image src={article.thumbnail} alt={article.title} fill className="object-cover" unoptimized />
                            ) : (
                              <BookOpen className="h-6 w-6 text-green-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 dark:text-white">{article.title}</h4>
                            <div className="flex items-center gap-2 mt-1 text-sm">
                              <Badge variant="outline" className="text-xs">
                                {article.category === 'TIPS_PERAWATAN' ? 'Tips Perawatan' : 'Panduan'}
                              </Badge>
                              <span className="text-gray-500">oleh {article.author || 'Penjual'}</span>
                              <span className="text-gray-400">• {new Date(article.createdAt).toLocaleDateString('id-ID')}</span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">{article.content.substring(0, 150)}...</p>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-4 justify-end">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => handleRejectArticle(article.id)}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Tolak
                          </Button>
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleApproveArticle(article.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Setujui
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                    <p>Tidak ada artikel menunggu verifikasi</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Aksi Cepat</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col border-green-200 hover:border-green-500 hover:bg-green-50"
                    onClick={() => setIsBannerDialogOpen(true)}
                  >
                    <ImageIcon className="h-6 w-6 mb-2 text-green-600" />
                    Kelola Banner Promo
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col border-green-200 hover:border-green-500 hover:bg-green-50"
                    onClick={() => {
                      setArticleForm({ title: '', category: 'TIPS_PERAWATAN', content: '', thumbnail: '' });
                      setIsArticleDialogOpen(true);
                    }}
                  >
                    <Plus className="h-6 w-6 mb-2 text-green-600" />
                    Tambah Artikel Edukasi
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Articles List */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Semua Artikel</CardTitle>
                    <CardDescription>Kelola artikel tips dan panduan perawatan tanaman</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingArticles ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                        <Skeleton className="w-20 h-14 rounded" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : articles.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {articles.map((article) => (
                      <div key={article.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                        <div className="w-20 h-14 bg-green-100 dark:bg-green-900 rounded flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                          {article.thumbnail ? (
                            <Image src={article.thumbnail} alt={article.title} fill className="object-cover" unoptimized />
                          ) : (
                            <BookOpen className="h-6 w-6 text-green-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 dark:text-white truncate">{article.title}</h4>
                          <div className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
                            <Badge variant="outline" className="text-xs">
                              {article.category === 'TIPS_PERAWATAN' ? 'Tips Perawatan' : 'Panduan'}
                            </Badge>
                            <Badge className={
                              article.verificationStatus === 'APPROVED' ? 'bg-green-100 text-green-700' :
                              article.verificationStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }>
                              {article.verificationStatus === 'APPROVED' ? 'Disetujui' :
                               article.verificationStatus === 'PENDING' ? 'Menunggu' : 'Ditolak'}
                            </Badge>
                            {article.author && <span className="text-xs">oleh {article.author}</span>}
                            <span>{article.views.toLocaleString()} views</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setEditingArticleId(article.id);
                              setArticleForm({
                                title: article.title,
                                category: article.category,
                                content: article.content,
                                thumbnail: article.thumbnail || '',
                              });
                              setIsArticleDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteArticle(article.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Belum ada artikel</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="disputes">
          <Card>
            <CardHeader>
              <CardTitle>Pusat Resolusi Sengketa</CardTitle>
              <CardDescription>Tangani sengketa antara penjual dan pembeli</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
                <p>Belum ada sengketa yang perlu ditangani</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* User Detail Dialog */}
      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detail Pengguna</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{selectedUser.name}</h3>
                  <p className="text-gray-500">{selectedUser.email}</p>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">Role</Label>
                  <Badge variant="outline" className={selectedUser.role === 'ADMIN' ? 'border-purple-500 text-purple-700' : selectedUser.role === 'SELLER' ? 'border-green-500 text-green-700' : 'border-blue-500 text-blue-700'}>
                    {selectedUser.role}
                  </Badge>
                </div>
                <div>
                  <Label className="text-gray-500">Status</Label>
                  <Badge className={selectedUser.status === 'VERIFIED' ? 'bg-green-100 text-green-700' : selectedUser.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}>
                    {selectedUser.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-gray-500">Telepon</Label>
                  <p>{selectedUser.phone || '-'}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Terdaftar</Label>
                  <p>{new Date(selectedUser.createdAt).toLocaleDateString('id-ID')}</p>
                </div>
              </div>
              <Separator />
              <div className="flex gap-2 justify-end">
                {selectedUser.status === 'PENDING' && (
                  <Button 
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      handleVerifyUser(selectedUser.id);
                      setIsUserDialogOpen(false);
                    }}
                    disabled={isUpdatingUser}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Verifikasi
                  </Button>
                )}
                {selectedUser.status !== 'BANNED' && selectedUser.role !== 'ADMIN' && (
                  <Button 
                    variant="destructive"
                    onClick={() => {
                      handleBanUser(selectedUser.id);
                      setIsUserDialogOpen(false);
                    }}
                    disabled={isUpdatingUser}
                  >
                    <Ban className="h-4 w-4 mr-2" />
                    Blokir
                  </Button>
                )}
                {selectedUser.status === 'BANNED' && (
                  <Button 
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      handleUnbanUser(selectedUser.id);
                      setIsUserDialogOpen(false);
                    }}
                    disabled={isUpdatingUser}
                  >
                    <UserCheck className="h-4 w-4 mr-2" />
                    Aktifkan
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Commission Settings Dialog */}
      <Dialog open={isCommissionDialogOpen} onOpenChange={setIsCommissionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pengaturan Komisi</DialogTitle>
            <DialogDescription>Atur persentase komisi untuk semua transaksi</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Persentase Komisi (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={commissionRate}
                onChange={(e) => setCommissionRate(parseInt(e.target.value) || 0)}
              />
              <p className="text-xs text-gray-500 mt-1">Komisi akan diambil dari total transaksi penjual</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Contoh: Jika komisi {commissionRate}% dan transaksi Rp 100.000, maka:
              </p>
              <ul className="text-sm mt-2 space-y-1">
                <li>- Penjual menerima: Rp {(100000 * (100 - commissionRate) / 100).toLocaleString('id-ID')}</li>
                <li>- Platform mendapat: Rp {(100000 * commissionRate / 100).toLocaleString('id-ID')}</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCommissionDialogOpen(false)}>Batal</Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={handleSaveCommission}
              disabled={isSavingCommission}
            >
              {isSavingCommission && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Banner Management Dialog */}
      <Dialog open={isBannerDialogOpen} onOpenChange={(open) => {
        setIsBannerDialogOpen(open);
        if (!open) resetBannerForm();
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Banner Promo</DialogTitle>
            <DialogDescription>Tambah dan atur banner promosi untuk halaman utama</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {/* Add/Edit Banner Form */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{isAddBannerMode ? 'Tambah Banner Baru' : 'Edit Banner'}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Judul Banner</Label>
                    <Input
                      placeholder="Contoh: Promo Akhir Tahun"
                      value={bannerForm.title}
                      onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Link (opsional)</Label>
                    <Input
                      placeholder="https://example.com/promo"
                      value={bannerForm.link}
                      onChange={(e) => setBannerForm({ ...bannerForm, link: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label>URL Gambar Banner</Label>
                  <Input
                    placeholder="https://example.com/banner.jpg"
                    value={bannerForm.image}
                    onChange={(e) => setBannerForm({ ...bannerForm, image: e.target.value })}
                  />
                  <p className="text-xs text-gray-500 mt-1">Gunakan URL gambar dari hosting gambar (seperti Imgur, Cloudinary, dll)</p>
                </div>
                {/* Image Preview */}
                {bannerForm.image && (
                  <div className="relative w-full h-40 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                    <Image
                      src={bannerForm.image}
                      alt="Preview"
                      fill
                      className="object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Urutan</Label>
                    <Input
                      type="number"
                      min="0"
                      value={bannerForm.order}
                      onChange={(e) => setBannerForm({ ...bannerForm, order: parseInt(e.target.value) || 0 })}
                    />
                    <p className="text-xs text-gray-500 mt-1">Banner dengan urutan lebih kecil ditampilkan lebih dulu</p>
                  </div>
                  <div className="flex items-center space-x-2 pt-6">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={bannerForm.isActive}
                      onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="isActive" className="cursor-pointer">Banner Aktif</Label>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={handleSaveBanner}
                    disabled={isSavingBanner}
                  >
                    {isSavingBanner && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                    {isAddBannerMode ? 'Tambah Banner' : 'Simpan Perubahan'}
                  </Button>
                  {!isAddBannerMode && (
                    <Button variant="outline" onClick={resetBannerForm}>
                      Batal Edit
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Banner List */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Daftar Banner ({banners.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingBanners ? (
                  <div className="space-y-4">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="flex gap-4 p-4 border rounded-lg">
                        <Skeleton className="w-32 h-20 rounded" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="h-3 w-1/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : banners.length > 0 ? (
                  <div className="space-y-4 max-h-80 overflow-y-auto">
                    {banners.map((banner) => (
                      <div key={banner.id} className="flex gap-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                        <div className="w-32 h-20 bg-gray-100 dark:bg-gray-700 rounded overflow-hidden flex-shrink-0 relative">
                          <Image
                            src={banner.image}
                            alt={banner.title}
                            fill
                            className="object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-gray-900 dark:text-white truncate">{banner.title}</h4>
                            <Badge variant="outline" className="text-xs">Urutan: {banner.order}</Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={banner.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}>
                              {banner.isActive ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                            {banner.link && (
                              <span className="text-xs text-gray-500 truncate">{banner.link}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleBannerActive(banner.id, banner.isActive)}
                          >
                            {banner.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </Button>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditBanner(banner)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteBanner(banner.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <ImageIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Belum ada banner</p>
                    <p className="text-sm mt-1">Tambahkan banner pertama Anda di form atas</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tips */}
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">Tips Banner Efektif:</h4>
              <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                <li>• Gunakan gambar beresolusi tinggi (minimal 1200x400px)</li>
                <li>• Sertakan promo menarik dengan CTA yang jelas</li>
                <li>• Update banner sesuai musim atau event khusus</li>
                <li>• Upload gambar ke Imgur, Cloudinary, atau layanan hosting gambar lainnya</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsBannerDialogOpen(false);
              resetBannerForm();
            }}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Article Dialog */}
      <Dialog open={isArticleDialogOpen} onOpenChange={(open) => {
        setIsArticleDialogOpen(open);
        if (!open) {
          setArticleForm({ title: '', category: 'TIPS_PERAWATAN', content: '', thumbnail: '' });
          setEditingArticleId(null);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingArticleId ? 'Edit Artikel Edukasi' : 'Tambah Artikel Edukasi'}</DialogTitle>
            <DialogDescription>{editingArticleId ? 'Perbarui informasi artikel' : 'Buat artikel tips perawatan atau panduan untuk pengguna'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Judul Artikel</Label>
              <Input
                placeholder="Contoh: Cara Merawat Monstera di Dalam Ruangan"
                value={articleForm.title}
                onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
              />
            </div>
            <div>
              <Label>Kategori</Label>
              <Select
                value={articleForm.category}
                onValueChange={(v) => setArticleForm({ ...articleForm, category: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TIPS_PERAWATAN">Tips Perawatan</SelectItem>
                  <SelectItem value="PANDUAN">Panduan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>URL Thumbnail (opsional)</Label>
              <Input
                placeholder="https://example.com/image.jpg"
                value={articleForm.thumbnail}
                onChange={(e) => setArticleForm({ ...articleForm, thumbnail: e.target.value })}
              />
              {articleForm.thumbnail && (
                <div className="mt-2 relative w-full h-32 rounded-lg overflow-hidden border">
                  <Image src={articleForm.thumbnail} alt="Preview" fill className="object-cover" unoptimized />
                </div>
              )}
            </div>
            <div>
              <Label>Konten Artikel</Label>
              <Textarea
                placeholder="Tulis konten artikel di sini..."
                className="min-h-48"
                value={articleForm.content}
                onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
              />
              <p className="text-xs text-gray-500 mt-1">Tip: Gunakan paragraf pendek untuk kemudahan baca</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsArticleDialogOpen(false);
              setArticleForm({ title: '', category: 'TIPS_PERAWATAN', content: '', thumbnail: '' });
              setEditingArticleId(null);
            }}>Batal</Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={handleSaveArticle}
              disabled={isSavingArticle}
            >
              {isSavingArticle && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editingArticleId ? 'Perbarui Artikel' : 'Simpan Artikel'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Verification Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Verifikasi Pembayaran</DialogTitle>
            <DialogDescription>
              Periksa bukti pembayaran dan detail pesanan sebelum memverifikasi
            </DialogDescription>
          </DialogHeader>
          
          {selectedPayment && (
            <div className="space-y-4">
              {/* Payment Proof Image */}
              <div className="border rounded-lg overflow-hidden">
                <img 
                  src={selectedPayment.paymentProof} 
                  alt="Bukti Pembayaran"
                  className="w-full max-h-64 object-contain bg-gray-50"
                />
              </div>
              
              {/* Order Details */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Detail Pesanan</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-gray-500">No. Pesanan:</span> {selectedPayment.orderNumber}</p>
                      <p><span className="text-gray-500">Total:</span> <span className="font-bold text-green-600">{formatPrice(selectedPayment.total)}</span></p>
                      <p><span className="text-gray-500">Tanggal:</span> {new Date(selectedPayment.createdAt).toLocaleString('id-ID')}</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Info Pembayaran</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-gray-500">Bank:</span> {selectedPayment.selectedBankName}</p>
                      <p><span className="text-gray-500">No. Rekening:</span> {selectedPayment.selectedBankAccount}</p>
                      <p><span className="text-gray-500">Atas Nama:</span> {selectedPayment.selectedHolderName}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Buyer & Seller Info */}
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Pembeli & Penjual</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Pembeli:</p>
                      <p className="font-medium">{selectedPayment.buyer?.user?.name || '-'}</p>
                      <p className="text-gray-600">{selectedPayment.buyer?.user?.email || '-'}</p>
                      <p className="text-gray-600">{selectedPayment.buyer?.user?.phone || '-'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Penjual:</p>
                      <p className="font-medium">{selectedPayment.seller?.storeName || '-'}</p>
                      <p className="text-gray-600">{selectedPayment.seller?.phone || '-'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Items */}
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Item Pesanan</h4>
                  <div className="space-y-2 text-sm">
                    {selectedPayment.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.productName} x{item.quantity}</span>
                        <span className="text-gray-600">{formatPrice(item.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              {/* Rejection Reason */}
              <div>
                <Label>Alasan Penolakan (opsional)</Label>
                <Textarea
                  placeholder="Isi jika menolak pembayaran..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={2}
                />
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                setIsPaymentDialogOpen(false);
                setSelectedPayment(null);
                setRejectionReason('');
              }}
            >
              Batal
            </Button>
            <Button 
              variant="destructive"
              onClick={() => handleVerifyPayment(false)}
              disabled={isVerifyingPayment}
            >
              {isVerifyingPayment && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Tolak
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => handleVerifyPayment(true)}
              disabled={isVerifyingPayment}
            >
              {isVerifyingPayment && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Verifikasi & Teruskan ke Penjual
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ==================== PAYMENT ACCOUNTS TAB ====================
interface PaymentAccount {
  id: string;
  bankName: string;
  bankAccount: string;
  holderName: string;
  isDefault: boolean;
  isActive: boolean;
}

function PaymentAccountsTab() {
  const [accounts, setAccounts] = useState<PaymentAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<PaymentAccount | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [accountForm, setAccountForm] = useState({
    bankName: '',
    bankAccount: '',
    holderName: '',
    isDefault: false,
  });
  const { toast } = useToast();

  const fetchAccounts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/payment-accounts');
      const data = await res.json();
      if (data.success) {
        setAccounts(data.data);
      }
    } catch (error) {
      console.error('Error fetching payment accounts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const openNewAccountDialog = () => {
    setEditingAccount(null);
    setAccountForm({
      bankName: '',
      bankAccount: '',
      holderName: '',
      isDefault: accounts.length === 0,
    });
    setIsDialogOpen(true);
  };

  const openEditAccountDialog = (account: PaymentAccount) => {
    setEditingAccount(account);
    setAccountForm({
      bankName: account.bankName,
      bankAccount: account.bankAccount,
      holderName: account.holderName,
      isDefault: account.isDefault,
    });
    setIsDialogOpen(true);
  };

  const handleSaveAccount = async () => {
    if (!accountForm.bankName || !accountForm.bankAccount || !accountForm.holderName) {
      toast({ title: 'Error', description: 'Semua field harus diisi', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    try {
      if (editingAccount) {
        const res = await fetch('/api/payment-accounts', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingAccount.id,
            ...accountForm,
          }),
        });
        const data = await res.json();
        if (data.success) {
          toast({ title: 'Berhasil', description: 'Rekening berhasil diperbarui' });
          fetchAccounts();
          setIsDialogOpen(false);
        } else {
          toast({ title: 'Error', description: data.error, variant: 'destructive' });
        }
      } else {
        const res = await fetch('/api/payment-accounts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(accountForm),
        });
        const data = await res.json();
        if (data.success) {
          toast({ title: 'Berhasil', description: 'Rekening berhasil ditambahkan' });
          fetchAccounts();
          setIsDialogOpen(false);
        } else {
          toast({ title: 'Error', description: data.error, variant: 'destructive' });
        }
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus rekening ini?')) return;
    
    try {
      const res = await fetch(`/api/payment-accounts?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Berhasil', description: 'Rekening berhasil dihapus' });
        fetchAccounts();
      } else {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' });
    }
  };

  const handleSetDefault = async (account: PaymentAccount) => {
    try {
      const res = await fetch('/api/payment-accounts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: account.id,
          bankName: account.bankName,
          bankAccount: account.bankAccount,
          holderName: account.holderName,
          isDefault: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Berhasil', description: 'Rekening utama berhasil diubah' });
        fetchAccounts();
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' });
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Rekening Pembayaran</CardTitle>
            <CardDescription>Kelola rekening bank untuk menerima pembayaran dari pembeli</CardDescription>
          </div>
          <Button onClick={openNewAccountDialog} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Tambah Rekening
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : accounts.length === 0 ? (
            <div className="text-center py-12">
              <Wallet className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Belum ada rekening</h3>
              <p className="text-gray-500 mb-4">Tambahkan rekening bank untuk menerima pembayaran</p>
              <Button onClick={openNewAccountDialog} className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Tambah Rekening
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className={`p-4 border rounded-lg flex items-center justify-between ${
                    account.isDefault ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                      <Wallet className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{account.bankName}</span>
                        {account.isDefault && (
                          <Badge className="bg-green-600 text-white text-xs">Utama</Badge>
                        )}
                      </div>
                      <div className="text-lg font-mono">{account.bankAccount}</div>
                      <div className="text-sm text-gray-500">a.n. {account.holderName}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!account.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetDefault(account)}
                        className="border-green-600 text-green-700"
                      >
                        Jadikan Utama
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditAccountDialog(account)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500"
                      onClick={() => handleDeleteAccount(account.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAccount ? 'Edit Rekening' : 'Tambah Rekening Baru'}</DialogTitle>
            <DialogDescription>
              {editingAccount ? 'Perbarui informasi rekening bank' : 'Masukkan informasi rekening bank untuk menerima pembayaran'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nama Bank</Label>
              <Input
                placeholder="BCA, Mandiri, BRI, dll"
                value={accountForm.bankName}
                onChange={(e) => setAccountForm({ ...accountForm, bankName: e.target.value })}
              />
            </div>
            <div>
              <Label>Nomor Rekening</Label>
              <Input
                placeholder="1234567890"
                value={accountForm.bankAccount}
                onChange={(e) => setAccountForm({ ...accountForm, bankAccount: e.target.value })}
              />
            </div>
            <div>
              <Label>Nama Pemilik Rekening</Label>
              <Input
                placeholder="John Doe"
                value={accountForm.holderName}
                onChange={(e) => setAccountForm({ ...accountForm, holderName: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={accountForm.isDefault}
                onChange={(e) => setAccountForm({ ...accountForm, isDefault: e.target.checked })}
                className="w-4 h-4"
              />
              <Label htmlFor="isDefault">Jadikan rekening utama</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSaveAccount} disabled={isSaving} className="bg-green-600 hover:bg-green-700">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ==================== SELLER DASHBOARD ====================
interface SellerDashboardProps {
  data: Record<string, unknown>;
  orders: Order[];
  onRefresh: () => void;
  formatPrice: (price: number) => string;
  user: User | null;
}

interface SellerProduct extends Product {
  sellerId: string;
}

function SellerDashboard({ data, orders, onRefresh, formatPrice, user }: SellerDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  
  // Order management states
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [isUpdatingOrder, setIsUpdatingOrder] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [selectedExpedition, setSelectedExpedition] = useState<string>('');
  
  // Expedition options
  const EXPEDITION_OPTIONS = [
    { value: 'JNE', label: 'JNE' },
    { value: 'JNT', label: 'J&T Express' },
    { value: 'SICEPAT', label: 'SiCepat' },
    { value: 'ANTERAJA', label: 'AnterAja' },
    { value: 'POS', label: 'POS Indonesia' },
    { value: 'WAHANA', label: 'Wahana' },
    { value: 'TIKI', label: 'TIKI' },
    { value: 'GOSEND', label: 'GoSend (Instant)' },
    { value: 'GRABEXPRESS', label: 'GrabExpress (Instant)' },
  ];
  
  // Withdrawal states
  const [isWithdrawalDialogOpen, setIsWithdrawalDialogOpen] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [withdrawalForm, setWithdrawalForm] = useState({
    bankName: '',
    bankAccount: '',
    holderName: '',
  });
  const [isSubmittingWithdrawal, setIsSubmittingWithdrawal] = useState(false);
  const [withdrawals, setWithdrawals] = useState<{ id: string; amount: number; status: string; createdAt: string; bankName: string; bankAccount: string }[]>([]);

  // Article states
  const [sellerArticles, setSellerArticles] = useState<Article[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(false);
  const [isArticleDialogOpen, setIsArticleDialogOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [isSavingArticle, setIsSavingArticle] = useState(false);
  const [articleForm, setArticleForm] = useState({
    title: '',
    category: 'TIPS_PERAWATAN' as 'TIPS_PERAWATAN' | 'PANDUAN',
    content: '',
    thumbnail: '',
  });

  // Chat states
  const [sellerChats, setSellerChats] = useState<Array<{
    id: string;
    userId: string;
    sellerId: string;
    productId: string | null;
    createdAt: string;
    updatedAt: string;
    user: { id: string; name: string; avatar: string | null };
    messages: Array<{ id: string; content: string; createdAt: string; sender: { id: string; name: string } }>;
    _count?: { messages: number };
  }>>([]);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [selectedChat, setSelectedChat] = useState<typeof sellerChats[0] | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{ id: string; content: string; createdAt: string; sender: { id: string; name: string; avatar: string | null } }>>([]);
  const [newChatMessage, setNewChatMessage] = useState('');
  const [isSendingChatMessage, setIsSendingChatMessage] = useState(false);

  const { toast } = useToast();
  
  const sellerData = data as {
    store?: {
      id: string;
      storeName: string;
      storeSlug: string;
      isVerified: boolean;
      totalSales: number;
      totalProducts: number;
      rating: number;
    };
    products?: { total: number; topProducts: Product[] };
    orders?: { total: number; totalSales: number; totalRevenue: number; pending: number; processing: number; shipping: number; completed: number; itemsInCheckout: number; itemsInShipping: number };
  };

  const [productForm, setProductForm] = useState({
    name: '',
    category: 'TANAMAN_DAUN' as ProductCategory,
    description: '',
    price: '',
    discountPrice: '',
    stock: '',
    images: '',
    lightLevel: 'SEDANG' as 'RENDAH' | 'SEDANG' | 'TINGGI' | 'LANGSUNG' | null,
    waterNeed: 'SEDANG' as 'RENDAH' | 'SEDANG' | 'TINGGI' | null,
    placementType: 'INDOOR' as 'INDOOR' | 'OUTDOOR' | 'BOTH' | null,
    difficultyLevel: 'MUDAH' as 'MUDAH' | 'SEDANG' | 'SULIT',
    height: '',
    potSize: '',
    weight: '',
  });

  // Fetch seller's products
  const fetchProducts = async () => {
    if (!user) return;
    setIsLoadingProducts(true);
    try {
      // First get the seller profile to get the correct sellerId
      const sellerRes = await fetch(`/api/users/${user.id}/seller`);
      const sellerData = await sellerRes.json();
      const sellerId = sellerData.data?.id;
      if (!sellerId) {
        setProducts([]);
        setIsLoadingProducts(false);
        return;
      }
      const res = await fetch(`/api/products?sellerId=${sellerId}&includeInactive=true&limit=100`);
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // Load products when tab changes to products
  useEffect(() => {
    if (activeTab === 'products' && user) {
      fetchProducts();
    }
  }, [activeTab, user]);

  // Fetch seller's articles
  const fetchSellerArticles = async () => {
    if (!user) return;
    setIsLoadingArticles(true);
    try {
      const res = await fetch(`/api/articles?authorId=${user.id}&includeUnpublished=true&limit=100`);
      const data = await res.json();
      if (data.success) {
        setSellerArticles(data.data);
      }
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setIsLoadingArticles(false);
    }
  };

  // Load articles when tab changes to articles
  useEffect(() => {
    if (activeTab === 'articles' && user) {
      fetchSellerArticles();
    }
  }, [activeTab, user]);

  // Fetch seller's chats
  const fetchSellerChats = async () => {
    if (!user) return;
    setIsLoadingChats(true);
    try {
      const res = await fetch(`/api/chats?sellerId=${user.id}`);
      const data = await res.json();
      if (data.success) {
        setSellerChats(data.data);
      }
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setIsLoadingChats(false);
    }
  };

  // Load chats when tab changes to chat
  useEffect(() => {
    if (activeTab === 'chat' && user) {
      fetchSellerChats();
    }
  }, [activeTab, user]);

  // Fetch chat messages when a chat is selected
  const fetchChatMessages = async (chatId: string) => {
    try {
      const res = await fetch(`/api/chats?chatId=${chatId}`);
      const data = await res.json();
      if (data.success) {
        setChatMessages(data.data.messages || []);
        // Mark messages as read
        await fetch('/api/chats', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chatId, userId: user?.id }),
        });
      }
    } catch (error) {
      console.error('Error fetching chat messages:', error);
    }
  };

  // Handle send chat message
  const handleSendChatMessage = async () => {
    if (!newChatMessage.trim() || !selectedChat || !user) return;

    setIsSendingChatMessage(true);
    try {
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          chatId: selectedChat.id,
          userId: user.id,
          content: newChatMessage.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(prev => [...prev, data.data]);
        setNewChatMessage('');
        // Update chat list
        fetchSellerChats();
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast({ title: 'Error', description: 'Gagal mengirim pesan', variant: 'destructive' });
    } finally {
      setIsSendingChatMessage(false);
    }
  };

  // Handle save article
  const handleSaveArticle = async () => {
    if (!user || !articleForm.title || !articleForm.content) {
      toast({ title: 'Error', description: 'Judul dan konten harus diisi', variant: 'destructive' });
      return;
    }

    setIsSavingArticle(true);
    try {
      const isEditing = !!editingArticleId;
      const method = isEditing ? 'PUT' : 'POST';
      const body = isEditing
        ? {
            id: editingArticleId,
            title: articleForm.title,
            category: articleForm.category,
            content: articleForm.content,
            thumbnail: articleForm.thumbnail || null,
          }
        : {
            title: articleForm.title,
            category: articleForm.category,
            content: articleForm.content,
            thumbnail: articleForm.thumbnail || null,
            authorId: user.id,
            author: user.name,
            isPublished: false,
          };

      const res = await fetch('/api/articles', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: isEditing ? 'Artikel berhasil diperbarui' : 'Artikel berhasil dikirim untuk verifikasi admin' });
        setIsArticleDialogOpen(false);
        setArticleForm({ title: '', category: 'TIPS_PERAWATAN', content: '', thumbnail: '' });
        setEditingArticleId(null);
        fetchSellerArticles();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menyimpan artikel', variant: 'destructive' });
    } finally {
      setIsSavingArticle(false);
    }
  };

  // Handle delete article
  const handleDeleteArticle = async (articleId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus artikel ini?')) return;

    try {
      const res = await fetch(`/api/articles?id=${articleId}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Artikel berhasil dihapus' });
        fetchSellerArticles();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menghapus artikel', variant: 'destructive' });
    }
  };

  // Open dialog for new product
  const openNewProductDialog = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: 'TANAMAN_DAUN',
      description: '',
      price: '',
      discountPrice: '',
      stock: '',
      images: '',
      lightLevel: 'SEDANG',
      waterNeed: 'SEDANG',
      placementType: 'INDOOR',
      difficultyLevel: 'MUDAH',
      height: '',
      potSize: '',
      weight: '',
    });
    setIsProductDialogOpen(true);
  };

  // Open dialog for editing product
  const openEditProductDialog = (product: SellerProduct) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price.toString(),
      discountPrice: product.discountPrice?.toString() || '',
      stock: product.stock.toString(),
      images: product.images.join(', '),
      lightLevel: product.lightLevel || 'SEDANG',
      waterNeed: product.waterNeed || 'SEDANG',
      placementType: product.placementType || 'INDOOR',
      difficultyLevel: product.difficultyLevel,
      height: product.height || '',
      potSize: product.potSize || '',
      weight: product.weight?.toString() || '',
    });
    setIsProductDialogOpen(true);
  };

  // Save product (create or update)
  const handleSaveProduct = async () => {
    if (!user || !productForm.name || !productForm.price || !productForm.stock) {
      toast({ title: 'Error', description: 'Mohon lengkapi nama, harga, dan stok', variant: 'destructive' });
      return;
    }

    // Get seller profile
    let sellerId = '';
    try {
      const sellerRes = await fetch(`/api/users/${user.id}/seller`);
      const sellerData = await sellerRes.json();
      if (!sellerData.success || !sellerData.data) {
        toast({ title: 'Error', description: 'Profil penjual tidak ditemukan. Silakan lengkapi profil toko terlebih dahulu.', variant: 'destructive' });
        return;
      }
      sellerId = sellerData.data.id;
    } catch (error) {
      console.error('Error fetching seller profile:', error);
      toast({ title: 'Error', description: 'Gagal mengambil data penjual. Periksa koneksi internet Anda.', variant: 'destructive' });
      return;
    }

    setIsSavingProduct(true);
    try {
      const imagesArray = productForm.images
        .split(',')
        .map((url) => url.trim())
        .filter((url) => url.length > 0);

      const productData = {
        sellerId,
        name: productForm.name,
        category: productForm.category,
        description: productForm.description || productForm.name,
        price: parseFloat(productForm.price),
        discountPrice: productForm.discountPrice ? parseFloat(productForm.discountPrice) : null,
        stock: parseInt(productForm.stock),
        images: imagesArray,
        lightLevel: productForm.lightLevel,
        waterNeed: productForm.waterNeed,
        placementType: productForm.placementType,
        difficultyLevel: productForm.difficultyLevel,
        height: productForm.height || null,
        potSize: productForm.potSize || null,
        weight: productForm.weight ? parseFloat(productForm.weight) : null,
      };

      if (editingProduct) {
        // Update existing product
        const res = await fetch('/api/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: editingProduct.id,
            ...productData,
          }),
        });
        const data = await res.json();
        if (data.success) {
          toast({ title: 'Berhasil', description: 'Produk berhasil diperbarui' });
          fetchProducts();
          setIsProductDialogOpen(false);
        } else {
          toast({ title: 'Error', description: data.error || 'Gagal memperbarui produk', variant: 'destructive' });
        }
      } else {
        // Create new product
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData),
        });
        const data = await res.json();
        if (data.success) {
          toast({ title: 'Berhasil', description: 'Produk berhasil ditambahkan' });
          fetchProducts();
          onRefresh();
          setIsProductDialogOpen(false);
        } else {
          toast({ title: 'Error', description: data.error || 'Gagal menambahkan produk', variant: 'destructive' });
        }
      }
    } catch (error) {
      console.error('Save product error:', error);
      toast({ title: 'Error', description: 'Gagal menyimpan produk. Periksa koneksi internet Anda.', variant: 'destructive' });
    } finally {
      setIsSavingProduct(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus produk ini?')) return;
    
    setDeletingProductId(productId);
    try {
      const res = await fetch(`/api/products?productId=${productId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Berhasil', description: 'Produk berhasil dihapus' });
        fetchProducts();
        onRefresh();
      } else {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' });
    } finally {
      setDeletingProductId(null);
    }
  };

  // Fetch seller's withdrawals
  const fetchWithdrawals = async () => {
    if (!user) return;
    try {
      const sellerRes = await fetch(`/api/users/${user.id}/seller`);
      const sellerData = await sellerRes.json();
      if (sellerData.success && sellerData.data) {
        const res = await fetch(`/api/withdrawals?sellerId=${sellerData.data.id}`);
        const data = await res.json();
        if (data.success) {
          setWithdrawals(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching withdrawals:', error);
    }
  };

  // Load withdrawals when tab changes
  useEffect(() => {
    if (activeTab === 'withdrawal' && user) {
      fetchWithdrawals();
    }
  }, [activeTab, user]);

  // Open order detail dialog
  const openOrderDialog = (order: Order) => {
    setSelectedOrder(order);
    setTrackingNumber('');
    setSelectedExpedition((order as Order & { expedition?: string }).expedition || 'JNE');
    setIsOrderDialogOpen(true);
  };

  // Update order status
  const handleUpdateOrderStatus = async (newStatus: string) => {
    if (!selectedOrder) return;
    
    setIsUpdatingOrder(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          status: newStatus,
          trackingNumber: trackingNumber || undefined,
          expedition: selectedExpedition || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Berhasil', description: `Status pesanan diperbarui ke ${ORDER_STATUS_LABELS[newStatus as keyof typeof ORDER_STATUS_LABELS]?.label || newStatus}` });
        setIsOrderDialogOpen(false);
        onRefresh();
      } else {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' });
    } finally {
      setIsUpdatingOrder(false);
    }
  };

  // Open withdrawal dialog
  const openWithdrawalDialog = async () => {
    if (!user) return;
    
    // Get seller profile for default bank info
    try {
      const sellerRes = await fetch(`/api/users/${user.id}/seller`);
      const sellerData = await sellerRes.json();
      if (sellerData.success && sellerData.data) {
        setWithdrawalForm({
          bankName: sellerData.data.bankName || '',
          bankAccount: sellerData.data.bankAccount || '',
          holderName: sellerData.data.bankHolderName || '',
        });
      }
    } catch {
      // Ignore errors
    }
    
    setWithdrawalAmount('');
    setIsWithdrawalDialogOpen(true);
  };

  // Submit withdrawal request
  const handleSubmitWithdrawal = async () => {
    if (!user) return;
    if (!withdrawalAmount || parseFloat(withdrawalAmount) <= 0) {
      toast({ title: 'Error', description: 'Masukkan jumlah pencairan yang valid', variant: 'destructive' });
      return;
    }
    if (!withdrawalForm.bankName || !withdrawalForm.bankAccount || !withdrawalForm.holderName) {
      toast({ title: 'Error', description: 'Lengkapi informasi rekening bank', variant: 'destructive' });
      return;
    }

    setIsSubmittingWithdrawal(true);
    try {
      // Get seller profile
      const sellerRes = await fetch(`/api/users/${user.id}/seller`);
      const sellerData = await sellerRes.json();
      if (!sellerData.success || !sellerData.data) {
        toast({ title: 'Error', description: 'Profil penjual tidak ditemukan', variant: 'destructive' });
        return;
      }

      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sellerId: sellerData.data.id,
          amount: parseFloat(withdrawalAmount),
          bankName: withdrawalForm.bankName,
          bankAccount: withdrawalForm.bankAccount,
          holderName: withdrawalForm.holderName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Berhasil', description: 'Permintaan pencairan telah diajukan' });
        setIsWithdrawalDialogOpen(false);
        fetchWithdrawals();
        onRefresh();
      } else {
        toast({ title: 'Error', description: data.error || 'Gagal mengajukan pencairan', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' });
    } finally {
      setIsSubmittingWithdrawal(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Penjual</h1>
          <p className="text-gray-500">Kelola toko dan produk Anda</p>
        </div>
        <Button onClick={onRefresh} variant="outline" className="border-green-600 text-green-700">
          <ArrowRight className="h-4 w-4 mr-2 rotate-180" />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="products">Produk</TabsTrigger>
          <TabsTrigger value="orders">Pesanan</TabsTrigger>
          <TabsTrigger value="articles">Artikel</TabsTrigger>
          <TabsTrigger value="withdrawal">Pencairan</TabsTrigger>
          <TabsTrigger value="chat">Chat</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm">Total Penjualan</p>
                    <p className="text-2xl font-bold">{formatPrice(sellerData.orders?.totalSales || 0)}</p>
                  </div>
                  <DollarSign className="h-10 w-10 text-green-200" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-emerald-100 text-sm">Pendapatan Bersih</p>
                    <p className="text-2xl font-bold">{formatPrice(sellerData.orders?.totalRevenue || 0)}</p>
                    <p className="text-xs text-emerald-200 mt-1">Setelah potongan komisi</p>
                  </div>
                  <Wallet className="h-10 w-10 text-emerald-200" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Dalam Pengiriman</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{sellerData.orders?.itemsInShipping || 0}</p>
                  </div>
                  <Truck className="h-10 w-10 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Produk</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{sellerData.products?.total || 0}</p>
                  </div>
                  <Package className="h-10 w-10 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Status */}
          <Card>
            <CardHeader>
              <CardTitle>Status Pesanan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-center">
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{sellerData.orders?.pending || 0}</div>
                  <div className="text-sm text-gray-500">Menunggu</div>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{sellerData.orders?.processing || 0}</div>
                  <div className="text-sm text-gray-500">Diproses</div>
                </div>
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{sellerData.orders?.shipping || 0}</div>
                  <div className="text-sm text-gray-500">Dikirim</div>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{sellerData.orders?.completed || 0}</div>
                  <div className="text-sm text-gray-500">Selesai</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle>Pesanan Terbaru</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-green-900 rounded-lg">
                    <div>
                      <div className="font-medium">{order.orderNumber}</div>
                      <div className="text-sm text-gray-500">{order.recipientName}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-green-600">{formatPrice(order.total)}</div>
                      <Badge className={ORDER_STATUS_LABELS[order.status].color}>{ORDER_STATUS_LABELS[order.status].label}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Sales by Category */}
          <Card>
            <CardHeader>
              <CardTitle>Penjualan per Kategori</CardTitle>
              <CardDescription>Statistik penjualan toko Anda berdasarkan kategori produk</CardDescription>
            </CardHeader>
            <CardContent>
              {(() => {
                const salesByCategory = (data as Record<string, unknown>).salesByCategory as Record<string, { quantity: number; revenue: number }> | undefined;
                const categories: ProductCategory[] = ['TANAMAN_DAUN', 'TANAMAN_BERBUNGA', 'SUKULEN_KAKTUS', 'STARTER_KIT'];
                const totalRevenue = salesByCategory ? Object.values(salesByCategory).reduce((sum, cat) => sum + cat.revenue, 0) : 0;

                if (!salesByCategory || totalRevenue === 0) {
                  return (
                    <div className="text-center py-8 text-gray-500">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>Belum ada data penjualan</p>
                      <p className="text-sm mt-1">Statistik akan muncul setelah ada penjualan</p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {categories.map((cat) => {
                      const catData = salesByCategory[cat] || { quantity: 0, revenue: 0 };
                      if (catData.revenue === 0) return null;
                      const percentage = (catData.revenue / totalRevenue) * 100;
                      const Icon = CATEGORY_ICONS[cat];
                      const info = CATEGORY_INFO[cat];

                      return (
                        <div key={cat} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center">
                                <Icon className="h-4 w-4 text-green-600 dark:text-green-400" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{info.label}</p>
                                <p className="text-xs text-gray-500">{catData.quantity} terjual</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-green-600 dark:text-green-400">{formatPrice(catData.revenue)}</p>
                              <p className="text-xs text-gray-500">{percentage.toFixed(1)}%</p>
                            </div>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Manajemen Produk</CardTitle>
              <Button onClick={openNewProductDialog} className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Tambah Produk
              </Button>
            </CardHeader>
            <CardContent>
              {isLoadingProducts ? (
                <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-48" />
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Belum ada produk</h3>
                  <p className="text-gray-500 mb-4">Mulai tambahkan produk untuk dijual</p>
                  <Button onClick={openNewProductDialog} className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Produk Pertama
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {products.map((product) => (
                    <Card key={product.id} className="overflow-hidden">
                      <div className="aspect-square relative bg-green-50">
                        {product.thumbnail || product.images[0] ? (
                          <Image src={product.thumbnail || product.images[0]} alt={product.name} fill className="object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200">
                            <Leaf className="h-12 w-12 text-green-400" />
                          </div>
                        )}
                        {product.discountPrice && (
                          <Badge className="absolute top-2 left-2 bg-red-500 text-white">
                            -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                          </Badge>
                        )}
                        {!product.isActive && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <Badge variant="outline" className="bg-white text-gray-700">Nonaktif</Badge>
                          </div>
                        )}
                      </div>
                      <CardContent className="p-3">
                        <h3 className="font-medium text-sm line-clamp-1">{product.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">{CATEGORY_INFO[product.category]?.label}</Badge>
                          <span className="text-xs text-gray-500">Stok: {product.stock}</span>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <div>
                            {product.discountPrice ? (
                              <>
                                <span className="text-green-600 font-bold text-sm">{formatPrice(product.discountPrice)}</span>
                                <span className="text-xs text-gray-400 line-through ml-1">{formatPrice(product.price)}</span>
                              </>
                            ) : (
                              <span className="text-green-600 font-bold text-sm">{formatPrice(product.price)}</span>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8"
                              onClick={() => openEditProductDialog(product)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 text-red-500"
                              onClick={() => handleDeleteProduct(product.id)}
                              disabled={deletingProductId === product.id}
                            >
                              {deletingProductId === product.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Product Dialog */}
          <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</DialogTitle>
                <DialogDescription>
                  {editingProduct ? 'Perbarui informasi produk' : 'Isi detail produk untuk dijual'}
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid md:grid-cols-2 gap-4 py-4">
                <div className="md:col-span-2">
                  <Label>Nama Produk *</Label>
                  <Input 
                    placeholder="Nama tanaman" 
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label>Kategori *</Label>
                  <Select 
                    value={productForm.category} 
                    onValueChange={(v) => setProductForm({ ...productForm, category: v as ProductCategory })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TANAMAN_DAUN">Tanaman Daun</SelectItem>
                      <SelectItem value="TANAMAN_BERBUNGA">Tanaman Berbunga</SelectItem>
                      <SelectItem value="SUKULEN_KAKTUS">Sukulen & Kaktus</SelectItem>
                      <SelectItem value="STARTER_KIT">Starter Kit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Tingkat Kesulitan</Label>
                  <Select 
                    value={productForm.difficultyLevel} 
                    onValueChange={(v) => setProductForm({ ...productForm, difficultyLevel: v as 'MUDAH' | 'SEDANG' | 'SULIT' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MUDAH">Mudah</SelectItem>
                      <SelectItem value="SEDANG">Sedang</SelectItem>
                      <SelectItem value="SULIT">Sulit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Harga (Rp) *</Label>
                  <Input 
                    type="number" 
                    placeholder="150000" 
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label>Harga Diskon (Rp)</Label>
                  <Input 
                    type="number" 
                    placeholder="120000 (opsional)" 
                    value={productForm.discountPrice}
                    onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                  />
                  {productForm.price && productForm.discountPrice && (
                    <p className="text-xs text-green-600 mt-1">
                      Diskon: {Math.round(((parseFloat(productForm.price) - parseFloat(productForm.discountPrice)) / parseFloat(productForm.price)) * 100)}%
                    </p>
                  )}
                </div>
                
                <div>
                  <Label>Stok *</Label>
                  <Input 
                    type="number" 
                    placeholder="10" 
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label>Tinggi Tanaman</Label>
                  <Input 
                    placeholder="30-50 cm" 
                    value={productForm.height}
                    onChange={(e) => setProductForm({ ...productForm, height: e.target.value })}
                  />
                </div>
                
                <div className="md:col-span-2">
                  <Label>Deskripsi</Label>
                  <Textarea 
                    rows={3} 
                    placeholder="Deskripsi produk..."
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  />
                </div>
                
                <div className="md:col-span-2">
                  <Label>URL Gambar (pisahkan dengan koma)</Label>
                  <Input 
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg" 
                    value={productForm.images}
                    onChange={(e) => setProductForm({ ...productForm, images: e.target.value })}
                  />
                  <p className="text-xs text-gray-500 mt-1">Gunakan URL gambar dari Unsplash atau hosting gambar lainnya</p>
                </div>
                
                <div>
                  <Label>Kebutuhan Cahaya</Label>
                  <Select 
                    value={productForm.lightLevel || 'SEDANG'} 
                    onValueChange={(v) => setProductForm({ ...productForm, lightLevel: v as 'RENDAH' | 'SEDANG' | 'TINGGI' | 'LANGSUNG' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="RENDAH">Rendah</SelectItem>
                      <SelectItem value="SEDANG">Sedang</SelectItem>
                      <SelectItem value="TINGGI">Tinggi</SelectItem>
                      <SelectItem value="LANGSUNG">Cahaya Langsung</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Kebutuhan Air</Label>
                  <Select 
                    value={productForm.waterNeed || 'SEDANG'} 
                    onValueChange={(v) => setProductForm({ ...productForm, waterNeed: v as 'RENDAH' | 'SEDANG' | 'TINGGI' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="RENDAH">Rendah</SelectItem>
                      <SelectItem value="SEDANG">Sedang</SelectItem>
                      <SelectItem value="TINGGI">Tinggi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Penempatan</Label>
                  <Select 
                    value={productForm.placementType || 'INDOOR'} 
                    onValueChange={(v) => setProductForm({ ...productForm, placementType: v as 'INDOOR' | 'OUTDOOR' | 'BOTH' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INDOOR">Indoor</SelectItem>
                      <SelectItem value="OUTDOOR">Outdoor</SelectItem>
                      <SelectItem value="BOTH">Keduanya</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Ukuran Pot</Label>
                  <Input 
                    placeholder="15 cm" 
                    value={productForm.potSize}
                    onChange={(e) => setProductForm({ ...productForm, potSize: e.target.value })}
                  />
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsProductDialogOpen(false)}>Batal</Button>
                <Button 
                  onClick={handleSaveProduct} 
                  disabled={isSavingProduct}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isSavingProduct && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Daftar Pesanan</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Belum ada pesanan</h3>
                  <p className="text-gray-500">Pesanan akan muncul di sini ketika ada pembeli yang melakukan transaksi</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>No. Pesanan</TableHead>
                      <TableHead>Pembeli</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.orderNumber}</TableCell>
                        <TableCell>{order.recipientName}</TableCell>
                        <TableCell>{formatPrice(order.total)}</TableCell>
                        <TableCell>
                          <Badge className={ORDER_STATUS_LABELS[order.status].color}>{ORDER_STATUS_LABELS[order.status].label}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600"
                              onClick={() => openOrderDialog(order)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {order.status === 'PENDING' && (
                              <>
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => {
                                    setSelectedOrder(order);
                                    handleUpdateOrderStatus('CONFIRMED');
                                  }}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                                  onClick={() => {
                                    setSelectedOrder(order);
                                    handleUpdateOrderStatus('CANCELLED');
                                  }}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            {order.status === 'CONFIRMED' && (
                              <>
                                <Button
                                  size="sm"
                                  className="bg-blue-600 hover:bg-blue-700"
                                  onClick={() => openOrderDialog(order)}
                                >
                                  <Truck className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                                  onClick={() => {
                                    setSelectedOrder(order);
                                    handleUpdateOrderStatus('CANCELLED');
                                  }}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Order Detail Dialog */}
          <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Detail Pesanan {selectedOrder?.orderNumber}</DialogTitle>
              </DialogHeader>
              
              {selectedOrder && (
                <div className="space-y-4">
                  {/* Status */}
                  <div className="flex items-center justify-between">
                    <Badge className={`${ORDER_STATUS_LABELS[selectedOrder.status].color} text-base px-4 py-2`}>
                      {ORDER_STATUS_LABELS[selectedOrder.status].label}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {new Date(selectedOrder.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>

                  {/* Customer Info */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Informasi Penerima</CardTitle>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 gap-2 text-sm">
                      <div><span className="text-gray-500">Nama:</span> {selectedOrder.recipientName}</div>
                      <div><span className="text-gray-500">Telepon:</span> {selectedOrder.recipientPhone}</div>
                      <div className="md:col-span-2"><span className="text-gray-500">Alamat:</span> {selectedOrder.shippingAddress}</div>
                    </CardContent>
                  </Card>

                  {/* Order Items */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Item Pesanan</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {(selectedOrder as Order & { items?: { id: string; productName: string; quantity: number; price: number; discount: number; subtotal: number; product?: { thumbnail?: string; images?: string[] } }[] }).items?.map((item, idx) => (
                          <div key={item.id || idx} className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-green-900 rounded">
                            <div className="w-12 h-12 bg-green-100 rounded flex items-center justify-center overflow-hidden">
                              {item.product?.thumbnail ? (
                                <Image src={item.product.thumbnail} alt={item.productName} width={48} height={48} className="object-cover" />
                              ) : (
                                <Leaf className="h-6 w-6 text-green-400" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="font-medium">{item.productName}</div>
                              <div className="text-sm text-gray-500">
                                {item.quantity} x {formatPrice(item.price - (item.discount || 0))}
                              </div>
                            </div>
                            <div className="font-medium text-green-600">
                              {formatPrice(item.subtotal)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Pricing */}
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Subtotal</span>
                      <span>{formatPrice(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.discountTotal > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Diskon</span>
                        <span>-{formatPrice(selectedOrder.discountTotal)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-500">Ongkos Kirim</span>
                      <span>{formatPrice(selectedOrder.shippingTotal)}</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-green-600">{formatPrice(selectedOrder.total)}</span>
                    </div>
                  </div>

                  {/* Expedition Selection & Tracking Number Input for CONFIRMED orders */}
                  {selectedOrder.status === 'CONFIRMED' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Ekspedisi Pengiriman</Label>
                        <Select value={selectedExpedition} onValueChange={setSelectedExpedition}>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih ekspedisi" />
                          </SelectTrigger>
                          <SelectContent>
                            {EXPEDITION_OPTIONS.map((exp) => (
                              <SelectItem key={exp.value} value={exp.value}>
                                {exp.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Nomor Resi Pengiriman</Label>
                        <Input 
                          placeholder="Masukkan nomor resi"
                          value={trackingNumber}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {/* Show tracking info for SHIPPED orders */}
                  {selectedOrder.status === 'SHIPPED' && (selectedOrder as Order & { trackingNumber?: string; expedition?: string }).trackingNumber && (
                    <div className="bg-blue-50 dark:bg-blue-900 p-3 rounded-lg space-y-2">
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-800 dark:text-blue-200">Informasi Pengiriman</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Ekspedisi: </span>
                        <span className="font-medium">{EXPEDITION_OPTIONS.find(e => e.value === (selectedOrder as Order & { expedition?: string }).expedition)?.label || (selectedOrder as Order & { expedition?: string }).expedition}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">No. Resi: </span>
                        <span className="font-medium font-mono">{(selectedOrder as Order & { trackingNumber?: string }).trackingNumber}</span>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    {/* Cancel Order Button - Available for PENDING and CONFIRMED orders */}
                    {(selectedOrder.status === 'PENDING' || selectedOrder.status === 'CONFIRMED') && (
                      <Button 
                        variant="outline"
                        className="flex-1 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleUpdateOrderStatus('CANCELLED')}
                        disabled={isUpdatingOrder}
                      >
                        {isUpdatingOrder && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                        <XCircle className="h-4 w-4 mr-2" />
                        Batalkan Pesanan
                      </Button>
                    )}
                    {selectedOrder.status === 'CONFIRMED' && (
                      <Button 
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                        onClick={() => handleUpdateOrderStatus('SHIPPED')}
                        disabled={isUpdatingOrder}
                      >
                        {isUpdatingOrder && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                        <Truck className="h-4 w-4 mr-2" />
                        Kirim Pesanan
                      </Button>
                    )}
                    {selectedOrder.status === 'SHIPPED' && (
                      <Button 
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={() => handleUpdateOrderStatus('DELIVERED')}
                        disabled={isUpdatingOrder}
                      >
                        {isUpdatingOrder && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Pesanan Diterima
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="articles">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Artikel Edukasi</CardTitle>
                    <CardDescription>Tulis dan kelola artikel edukasi tentang tanaman</CardDescription>
                  </div>
                  <Button 
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => setIsArticleDialogOpen(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Tulis Artikel
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingArticles ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex gap-4 p-4 border rounded-lg">
                        <Skeleton className="w-20 h-14 rounded" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : sellerArticles.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {sellerArticles.map((article) => (
                      <div key={article.id} className="flex gap-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                        <div className="w-20 h-14 bg-green-100 dark:bg-green-900 rounded flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                          {article.thumbnail ? (
                            <Image src={article.thumbnail} alt={article.title} fill className="object-cover" unoptimized />
                          ) : (
                            <BookOpen className="h-6 w-6 text-green-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 dark:text-white truncate">{article.title}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {article.category === 'TIPS_PERAWATAN' ? 'Tips Perawatan' : 'Panduan'}
                            </Badge>
                            <Badge className={
                              article.verificationStatus === 'APPROVED' ? 'bg-green-100 text-green-700' :
                              article.verificationStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }>
                              {article.verificationStatus === 'APPROVED' ? 'Disetujui' :
                               article.verificationStatus === 'PENDING' ? 'Menunggu Verifikasi' :
                               'Ditolak'}
                            </Badge>
                            <span className="text-xs text-gray-400">
                              {new Date(article.createdAt).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                          {article.verificationStatus === 'REJECTED' && article.rejectionReason && (
                            <p className="text-xs text-red-600 mt-1">Alasan: {article.rejectionReason}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingArticleId(article.id);
                              setArticleForm({
                                title: article.title,
                                category: article.category,
                                content: article.content,
                                thumbnail: article.thumbnail || '',
                              });
                              setIsArticleDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteArticle(article.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Belum ada artikel</p>
                    <p className="text-sm mt-1">Tulis artikel pertama Anda untuk berbagi pengetahuan tentang tanaman</p>
                    <Button 
                      className="mt-4 bg-green-600 hover:bg-green-700"
                      onClick={() => setIsArticleDialogOpen(true)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Tulis Artikel Pertama
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tips Card */}
            <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
              <CardContent className="p-6">
                <h4 className="font-medium text-green-800 dark:text-green-200 mb-3">Tips Menulis Artikel yang Disetujui:</h4>
                <ul className="text-sm text-green-700 dark:text-green-300 space-y-2">
                  <li>• Tulis judul yang jelas dan menarik</li>
                  <li>• Berikan informasi yang berguna dan akurat tentang perawatan tanaman</li>
                  <li>• Gunakan bahasa yang mudah dipahami</li>
                  <li>• Sertakan tips praktis yang bisa langsung diterapkan</li>
                  <li>• Artikel akan ditinjau oleh admin sebelum dipublikasikan</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Article Dialog */}
          <Dialog open={isArticleDialogOpen} onOpenChange={(open) => {
            setIsArticleDialogOpen(open);
            if (!open) {
              setArticleForm({ title: '', category: 'TIPS_PERAWATAN', content: '', thumbnail: '' });
              setEditingArticleId(null);
            }
          }}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingArticleId ? 'Edit Artikel Edukasi' : 'Tulis Artikel Edukasi'}</DialogTitle>
                <DialogDescription>{editingArticleId ? 'Perbarui informasi artikel' : 'Bagikan pengetahuan Anda tentang tanaman kepada pembeli'}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label>Judul Artikel *</Label>
                  <Input
                    placeholder="Contoh: Cara Merawat Monstera di Dalam Ruangan"
                    value={articleForm.title}
                    onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Kategori</Label>
                  <Select
                    value={articleForm.category}
                    onValueChange={(v) => setArticleForm({ ...articleForm, category: v as 'TIPS_PERAWATAN' | 'PANDUAN' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TIPS_PERAWATAN">Tips Perawatan</SelectItem>
                      <SelectItem value="PANDUAN">Panduan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>URL Thumbnail (opsional)</Label>
                  <Input
                    placeholder="https://example.com/image.jpg"
                    value={articleForm.thumbnail}
                    onChange={(e) => setArticleForm({ ...articleForm, thumbnail: e.target.value })}
                  />
                  <p className="text-xs text-gray-500 mt-1">Gunakan URL gambar dari hosting gambar</p>
                </div>
                {articleForm.thumbnail && (
                  <div className="relative w-full h-40 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                    <Image
                      src={articleForm.thumbnail}
                      alt="Preview"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}
                <div>
                  <Label>Konten Artikel *</Label>
                  <Textarea
                    placeholder="Tulis konten artikel di sini. Gunakan paragraf pendek untuk kemudahan baca..."
                    className="min-h-64"
                    value={articleForm.content}
                    onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setIsArticleDialogOpen(false);
                  setArticleForm({ title: '', category: 'TIPS_PERAWATAN', content: '', thumbnail: '' });
                  setEditingArticleId(null);
                }}>Batal</Button>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={handleSaveArticle}
                  disabled={isSavingArticle}
                >
                  {isSavingArticle && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {editingArticleId ? 'Perbarui Artikel' : 'Kirim untuk Verifikasi'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="withdrawal">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Pencairan Dana</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-900 rounded-lg">
                  <div className="text-sm text-gray-500">Saldo Tersedia</div>
                  <div className="text-3xl font-bold text-green-600">{formatPrice(sellerData.orders?.totalRevenue || 0)}</div>
                </div>
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={openWithdrawalDialog}
                  disabled={(sellerData.orders?.totalRevenue || 0) <= 0}
                >
                  <Wallet className="h-4 w-4 mr-2" />
                  Ajukan Pencairan
                </Button>
                {(sellerData.orders?.totalRevenue || 0) <= 0 && (
                  <p className="text-sm text-gray-500">Saldo tidak mencukupi untuk melakukan pencairan</p>
                )}
              </CardContent>
            </Card>

            {/* Withdrawal History */}
            <Card>
              <CardHeader>
                <CardTitle>Riwayat Pencairan</CardTitle>
              </CardHeader>
              <CardContent>
                {withdrawals.length === 0 ? (
                  <div className="text-center py-8">
                    <Wallet className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">Belum ada riwayat pencairan</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {withdrawals.map((w) => (
                      <div key={w.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-green-900 rounded-lg">
                        <div>
                          <div className="font-medium text-green-600">{formatPrice(w.amount)}</div>
                          <div className="text-sm text-gray-500">{w.bankName} - {w.bankAccount}</div>
                          <div className="text-xs text-gray-400">
                            {new Date(w.createdAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </div>
                        </div>
                        <Badge className={
                          w.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                          w.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                          w.status === 'PROCESSING' ? 'bg-blue-100 text-blue-700' :
                          'bg-red-100 text-red-700'
                        }>
                          {w.status === 'COMPLETED' ? 'Selesai' :
                           w.status === 'PENDING' ? 'Menunggu' :
                           w.status === 'PROCESSING' ? 'Diproses' : 'Ditolak'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Withdrawal Dialog */}
          <Dialog open={isWithdrawalDialogOpen} onOpenChange={setIsWithdrawalDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajukan Pencairan Dana</DialogTitle>
                <DialogDescription>
                  Masukkan jumlah dan informasi rekening bank untuk pencairan
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-900 rounded-lg">
                  <div className="text-sm text-gray-500">Saldo Tersedia</div>
                  <div className="text-2xl font-bold text-green-600">{formatPrice(sellerData.orders?.totalRevenue || 0)}</div>
                </div>

                <div>
                  <Label>Jumlah Pencairan (Rp) *</Label>
                  <Input 
                    type="number" 
                    placeholder="Masukkan jumlah"
                    value={withdrawalAmount}
                    onChange={(e) => setWithdrawalAmount(e.target.value)}
                  />
                  {withdrawalAmount && parseFloat(withdrawalAmount) > (sellerData.orders?.totalRevenue || 0) && (
                    <p className="text-sm text-red-500 mt-1">Jumlah melebihi saldo tersedia</p>
                  )}
                </div>

                <Separator />

                <div>
                  <Label>Nama Bank *</Label>
                  <Input 
                    placeholder="BCA, Mandiri, BRI, dll"
                    value={withdrawalForm.bankName}
                    onChange={(e) => setWithdrawalForm({ ...withdrawalForm, bankName: e.target.value })}
                  />
                </div>

                <div>
                  <Label>Nomor Rekening *</Label>
                  <Input 
                    placeholder="1234567890"
                    value={withdrawalForm.bankAccount}
                    onChange={(e) => setWithdrawalForm({ ...withdrawalForm, bankAccount: e.target.value })}
                  />
                </div>

                <div>
                  <Label>Nama Pemilik Rekening *</Label>
                  <Input 
                    placeholder="John Doe"
                    value={withdrawalForm.holderName}
                    onChange={(e) => setWithdrawalForm({ ...withdrawalForm, holderName: e.target.value })}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsWithdrawalDialogOpen(false)}>Batal</Button>
                <Button 
                  onClick={handleSubmitWithdrawal}
                  disabled={isSubmittingWithdrawal || !withdrawalAmount || parseFloat(withdrawalAmount) <= 0 || parseFloat(withdrawalAmount) > (sellerData.orders?.totalRevenue || 0)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isSubmittingWithdrawal && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Ajukan Pencairan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="chat" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-green-600" />
                Chat dengan Pembeli
              </CardTitle>
              <CardDescription>
                Balas pertanyaan dari pembeli
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingChats ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                </div>
              ) : sellerChats.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Belum ada chat</h3>
                  <p className="text-gray-500">Chat dari pembeli akan muncul di sini</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-3 gap-4">
                  {/* Chat List */}
                  <div className="md:col-span-1 border rounded-lg overflow-hidden">
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 border-b">
                      <h4 className="font-medium text-sm">Daftar Chat</h4>
                    </div>
                    <ScrollArea className="h-[400px]">
                      {sellerChats.map((chat) => (
                        <button
                          key={chat.id}
                          onClick={() => {
                            setSelectedChat(chat);
                            fetchChatMessages(chat.id);
                          }}
                          className={`w-full p-3 text-left border-b hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${selectedChat?.id === chat.id ? 'bg-green-50 dark:bg-green-900/20' : ''}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                              <User className="h-5 w-5 text-green-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">{chat.user.name}</div>
                              <div className="text-xs text-gray-500 truncate">
                                {chat.messages[0]?.content || 'Belum ada pesan'}
                              </div>
                            </div>
                            {chat._count && chat._count.messages > 0 && (
                              <Badge className="bg-green-600 text-white text-xs">
                                {chat._count.messages}
                              </Badge>
                            )}
                          </div>
                        </button>
                      ))}
                    </ScrollArea>
                  </div>

                  {/* Chat Messages */}
                  <div className="md:col-span-2 border rounded-lg overflow-hidden flex flex-col">
                    {selectedChat ? (
                      <>
                        <div className="bg-gray-50 dark:bg-gray-800 p-3 border-b">
                          <h4 className="font-medium">{selectedChat.user.name}</h4>
                        </div>
                        <ScrollArea className="flex-1 h-[300px] p-4">
                          {chatMessages.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-gray-500">
                              Belum ada pesan
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {chatMessages.map((msg) => (
                                <div
                                  key={msg.id}
                                  className={`flex ${msg.sender.id === user?.id ? 'justify-end' : 'justify-start'}`}
                                >
                                  <div
                                    className={`max-w-[80%] p-3 rounded-lg ${
                                      msg.sender.id === user?.id
                                        ? 'bg-green-600 text-white rounded-br-none'
                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none'
                                    }`}
                                  >
                                    <p className="text-sm">{msg.content}</p>
                                    <span className={`text-xs ${msg.sender.id === user?.id ? 'text-green-100' : 'text-gray-500'}`}>
                                      {new Date(msg.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </ScrollArea>
                        <div className="p-3 border-t flex gap-2">
                          <Input
                            placeholder="Ketik balasan..."
                            value={newChatMessage}
                            onChange={(e) => setNewChatMessage(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendChatMessage();
                              }
                            }}
                            disabled={isSendingChatMessage}
                            className="flex-1"
                          />
                          <Button
                            onClick={handleSendChatMessage}
                            disabled={!newChatMessage.trim() || isSendingChatMessage}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {isSendingChatMessage ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-500 py-12">
                        Pilih chat untuk melihat pesan
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ==================== BUYER DASHBOARD ====================
interface BuyerDashboardProps {
  data: Record<string, unknown>;
  orders: Order[];
  onRefresh: () => void;
  formatPrice: (price: number) => string;
  user: User | null;
}

interface AddressType {
  id: string;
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

function BuyerDashboard({ data, orders, onRefresh, formatPrice, user }: BuyerDashboardProps) {
  const [activeTab, setActiveTab] = useState('orders');
  const [addresses, setAddresses] = useState<AddressType[]>([]);
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [addressForm, setAddressForm] = useState({
    label: 'Rumah',
    recipient: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    postalCode: '',
    fullAddress: '',
    isDefault: false,
  });
  
  // Payment upload states
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<Order | null>(null);
  const [paymentProofUrl, setPaymentProofUrl] = useState('');
  const [isUploadingPayment, setIsUploadingPayment] = useState(false);
  const [paymentAccounts, setPaymentAccounts] = useState<Array<{ id: string; bankName: string; bankAccount: string; holderName: string; isDefault: boolean }>>([]);
  const [selectedPaymentAccount, setSelectedPaymentAccount] = useState<string>('');
  
  // Review states
  const [userReviews, setUserReviews] = useState<Array<{
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    productId: string;
    product: { id: string; name: string; thumbnail: string | null };
    order: { orderNumber: string };
  }>>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [selectedOrderForReview, setSelectedOrderForReview] = useState<Order | null>(null);
  const [editingReview, setEditingReview] = useState<{ id: string; rating: number; comment: string; productId: string } | null>(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  
  // Chat states
  const [chats, setChats] = useState<Array<{
    id: string;
    sellerId: string;
    seller: { id: string; name: string; seller: { storeName: string } | null };
    productId: string | null;
    product: { id: string; name: string } | null;
    messages: Array<{ id: string; senderId: string; content: string; isRead: boolean; createdAt: string }>;
    createdAt: string;
  }>>([]);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [selectedChat, setSelectedChat] = useState<typeof chats[0] | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  
  // Tracking states
  const [isTrackingDialogOpen, setIsTrackingDialogOpen] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  
  // Invoice states
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Complaint states
  const [isComplaintDialogOpen, setIsComplaintDialogOpen] = useState(false);
  const [complaintOrder, setComplaintOrder] = useState<Order | null>(null);
  const [complaintForm, setComplaintForm] = useState({ reason: '', description: '' });
  const [isSubmittingComplaint, setIsSubmittingComplaint] = useState(false);
  const [isConfirmCompleteDialogOpen, setIsConfirmCompleteDialogOpen] = useState(false);
  const [completingOrder, setCompletingOrder] = useState<Order | null>(null);
  const [isCompletingOrder, setIsCompletingOrder] = useState(false);
  
  const { toast } = useToast();

  const buyerData = data as {
    buyer?: {
      totalOrders: number;
      totalSpent: number;
    };
    orders?: {
      total: number;
      totalSpent: number;
      pending: number;
      shipping: number;
      completed: number;
    };
  };

  // Fetch addresses
  const fetchAddresses = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/addresses?userId=${user.id}`);
      const addressData = await res.json();
      if (addressData.success) {
        setAddresses(addressData.data);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  // Load addresses when tab changes or user is set
  useEffect(() => {
    if (activeTab === 'addresses' && user) {
      fetchAddresses();
    }
    if (activeTab === 'reviews' && user) {
      fetchUserReviews();
    }
    if (activeTab === 'chat' && user) {
      fetchChats();
    }
  }, [activeTab, user]);

  // Fetch user chats
  const fetchChats = async () => {
    if (!user) return;
    setIsLoadingChats(true);
    try {
      const res = await fetch(`/api/chats?userId=${user.id}`);
      const data = await res.json();
      if (data.success) {
        setChats(data.data);
      }
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setIsLoadingChats(false);
    }
  };

  // Send message
  const handleSendMessage = async () => {
    if (!user || !selectedChat || !newMessage.trim()) return;
    
    setIsSendingMessage(true);
    try {
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: selectedChat.id,
          senderId: user.id,
          content: newMessage.trim(),
        }),
      });
      
      const data = await res.json();
      if (data.success) {
        setNewMessage('');
        // Refresh chats to get updated messages
        fetchChats();
        // Update selected chat with new messages
        if (data.data) {
          setSelectedChat(prev => prev ? {
            ...prev,
            messages: [...prev.messages, data.data]
          } : null);
        }
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast({ title: 'Error', description: 'Gagal mengirim pesan', variant: 'destructive' });
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Fetch user reviews
  const fetchUserReviews = async () => {
    if (!user) return;
    setIsLoadingReviews(true);
    try {
      const res = await fetch(`/api/reviews?userId=${user.id}`);
      const data = await res.json();
      if (data.success) {
        setUserReviews(data.data);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setIsLoadingReviews(false);
    }
  };

  // Open review dialog for new review
  const openReviewDialog = async (order: Order) => {
    // Check if order already has a review
    try {
      const res = await fetch(`/api/reviews?orderId=${order.id}`);
      const data = await res.json();
      if (data.success && data.data) {
        toast({ title: 'Sudah Ada Ulasan', description: 'Anda sudah memberikan ulasan untuk pesanan ini.', variant: 'default' });
        return;
      }
    } catch {
      // If check fails, continue to open dialog
    }
    setSelectedOrderForReview(order);
    setEditingReview(null);
    setReviewForm({ rating: 5, comment: '' });
    setIsReviewDialogOpen(true);
  };

  // Open review dialog for editing
  const openEditReviewDialog = (review: typeof userReviews[0]) => {
    setSelectedOrderForReview(null);
    setEditingReview({ id: review.id, rating: review.rating, comment: review.comment || '', productId: review.productId });
    setReviewForm({ rating: review.rating, comment: review.comment || '' });
    setIsReviewDialogOpen(true);
  };

  // Open confirm complete dialog
  const openConfirmCompleteDialog = (order: Order) => {
    setCompletingOrder(order);
    setIsConfirmCompleteDialogOpen(true);
  };

  // Handle mark order as completed
  const handleCompleteOrder = async () => {
    if (!completingOrder || !user) return;
    setIsCompletingOrder(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: completingOrder.id, status: 'COMPLETED' }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Pesanan selesai', description: 'Pesanan telah ditandai selesai. Silakan beri ulasan.' });
        setIsConfirmCompleteDialogOpen(false);
        onRefresh();
        // Open review dialog directly - order was just completed so no review exists yet
        setSelectedOrderForReview(completingOrder);
        setEditingReview(null);
        setReviewForm({ rating: 5, comment: '' });
        setIsReviewDialogOpen(true);
      } else {
        toast({ title: 'Gagal', description: data.error || 'Terjadi kesalahan', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan pada server', variant: 'destructive' });
    } finally {
      setIsCompletingOrder(false);
    }
  };

  // Open complaint dialog
  // Open invoice dialog
  const openInvoiceDialog = (order: Order) => {
    setInvoiceOrder(order);
    setIsInvoiceDialogOpen(true);
  };

  const openComplaintDialog = (order: Order) => {
    setComplaintOrder(order);
    setComplaintForm({ reason: '', description: '' });
    setIsComplaintDialogOpen(true);
  };

  // Handle submit complaint
  const handleSubmitComplaint = async () => {
    if (!complaintOrder || !user) return;
    if (!complaintForm.reason.trim() || !complaintForm.description.trim()) {
      toast({ title: 'Error', description: 'Mohon lengkapi alasan dan deskripsi komplain', variant: 'destructive' });
      return;
    }
    setIsSubmittingComplaint(true);
    try {
      const res = await fetch('/api/disputes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: complaintOrder.id,
          buyerId: user.id,
          sellerId: complaintOrder.sellerId,
          reason: complaintForm.reason,
          description: complaintForm.description,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Komplain terkirim', description: 'Komplain Anda telah berhasil dikirim dan akan ditinjau.' });
        setIsComplaintDialogOpen(false);
        onRefresh();
      } else {
        toast({ title: 'Gagal', description: data.error || 'Terjadi kesalahan', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Gagal', description: 'Terjadi kesalahan pada server', variant: 'destructive' });
    } finally {
      setIsSubmittingComplaint(false);
    }
  };

  // Submit review (create or update)
  const handleSubmitReview = async () => {
    if (!user) return;
    
    setIsSubmittingReview(true);
    try {
      if (editingReview) {
        // Update existing review
        const res = await fetch('/api/reviews', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reviewId: editingReview.id,
            rating: reviewForm.rating,
            comment: reviewForm.comment,
          }),
        });

        const result = await res.json();
        if (result.success) {
          toast({ title: 'Berhasil', description: 'Ulasan berhasil diperbarui' });
          setIsReviewDialogOpen(false);
          setEditingReview(null);
          fetchUserReviews();
          onRefresh();
        } else {
          throw new Error(result.error);
        }
      } else if (selectedOrderForReview) {
        // Create new review
        const orderItem = selectedOrderForReview.items[0];
        const res = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            productId: orderItem.productId,
            orderId: selectedOrderForReview.id,
            rating: reviewForm.rating,
            comment: reviewForm.comment,
          }),
        });

        const result = await res.json();
        if (result.success) {
          toast({ title: 'Berhasil', description: 'Ulasan berhasil dikirim' });
          setIsReviewDialogOpen(false);
          setSelectedOrderForReview(null);
          fetchUserReviews();
          onRefresh();
        } else {
          throw new Error(result.error);
        }
      }
    } catch (error) {
      console.error('Submit review error:', error);
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan ulasan';
      if (msg === 'SESSION_EXPIRED') {
        logout();
        toast({ title: 'Sesi expired', description: 'Silakan login kembali', variant: 'destructive' });
      } else {
        toast({ title: 'Gagal', description: msg, variant: 'destructive' });
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Open address dialog for new address
  const openNewAddressDialog = () => {
    setEditingAddress(null);
    setAddressForm({
      label: 'Rumah',
      recipient: user?.name || '',
      phone: user?.phone || '',
      province: 'Jawa Barat',
      city: 'Bandung Barat',
      district: '',
      postalCode: '',
      fullAddress: '',
      isDefault: addresses.length === 0,
    });
    setIsAddressDialogOpen(true);
  };

  // Open address dialog for editing
  const openEditAddressDialog = (address: AddressType) => {
    setEditingAddress(address);
    setAddressForm({
      label: address.label,
      recipient: address.recipient,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      postalCode: address.postalCode,
      fullAddress: address.fullAddress,
      isDefault: address.isDefault,
    });
    setIsAddressDialogOpen(true);
  };

  // Save address
  const handleSaveAddress = async () => {
    if (!user) return;
    if (!addressForm.recipient || !addressForm.phone || !addressForm.province || !addressForm.city || !addressForm.postalCode || !addressForm.fullAddress) {
      toast({ title: 'Error', description: 'Mohon lengkapi semua field yang wajib diisi', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    try {
      if (editingAddress) {
        // Update existing address
        const res = await fetch('/api/addresses', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            addressId: editingAddress.id,
            ...addressForm,
          }),
        });
        const result = await res.json();
        if (result.success) {
          toast({ title: 'Berhasil', description: 'Alamat berhasil diperbarui' });
          fetchAddresses();
          setIsAddressDialogOpen(false);
        } else {
          toast({ title: 'Error', description: result.error || 'Gagal memperbarui alamat', variant: 'destructive' });
        }
      } else {
        // Create new address
        const res = await fetch('/api/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            ...addressForm,
          }),
        });
        const result = await res.json();
        if (result.success) {
          toast({ title: 'Berhasil', description: 'Alamat berhasil ditambahkan' });
          fetchAddresses();
          setIsAddressDialogOpen(false);
        } else {
          toast({ title: 'Error', description: result.error || 'Gagal menambahkan alamat', variant: 'destructive' });
        }
      }
    } catch (error) {
      console.error('Save address error:', error);
      toast({ title: 'Error', description: 'Gagal menyimpan alamat. Periksa koneksi internet Anda.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete address
  const handleDeleteAddress = async (addressId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus alamat ini?')) return;
    
    try {
      const res = await fetch(`/api/addresses?addressId=${addressId}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Alamat berhasil dihapus' });
        fetchAddresses();
      }
    } catch (error) {
      console.error('Delete address error:', error);
      toast({ title: 'Error', description: 'Gagal menghapus alamat', variant: 'destructive' });
    }
  };

  // Open payment dialog and fetch payment accounts
  const openPaymentDialog = async (order: Order) => {
    setSelectedOrderForPayment(order);
    setPaymentProofUrl(order.paymentProof || '');
    setIsPaymentDialogOpen(true);
    
    // Fetch payment accounts
    try {
      const res = await fetch('/api/payment?type=accounts');
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setPaymentAccounts(data.data);
        const defaultAccount = data.data.find((a: { isDefault: boolean }) => a.isDefault) || data.data[0];
        setSelectedPaymentAccount(defaultAccount.id);
      }
    } catch (error) {
      console.error('Failed to fetch payment accounts:', error);
    }
  };

  // Handle payment proof upload
  const handleUploadPayment = async () => {
    if (!selectedOrderForPayment || !paymentProofUrl || !selectedPaymentAccount) {
      toast({ title: 'Error', description: 'Pilih rekening dan masukkan URL bukti pembayaran', variant: 'destructive' });
      return;
    }

    const selectedAccount = paymentAccounts.find(a => a.id === selectedPaymentAccount);
    if (!selectedAccount) return;

    setIsUploadingPayment(true);
    try {
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrderForPayment.id,
          paymentProof: paymentProofUrl,
          bankName: selectedAccount.bankName,
          bankAccount: selectedAccount.bankAccount,
          holderName: selectedAccount.holderName,
        }),
      });

      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Bukti pembayaran berhasil dikirim. Menunggu verifikasi admin.' });
        setIsPaymentDialogOpen(false);
        setSelectedOrderForPayment(null);
        setPaymentProofUrl('');
        onRefresh();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Upload payment error:', error);
      toast({ title: 'Error', description: 'Gagal mengirim bukti pembayaran', variant: 'destructive' });
    } finally {
      setIsUploadingPayment(false);
    }
  };

  // Set as default address
  const handleSetDefaultAddress = async (addressId: string) => {
    try {
      const address = addresses.find(a => a.id === addressId);
      if (!address) return;
      
      const res = await fetch('/api/addresses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addressId,
          ...address,
          isDefault: true,
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast({ title: 'Berhasil', description: 'Alamat utama berhasil diubah' });
        fetchAddresses();
      }
    } catch (error) {
      console.error('Set default address error:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {user?.role === 'SELLER' ? 'Profil Saya' : 'Dashboard Pembeli'}
          </h1>
          <p className="text-gray-500">Kelola pesanan dan aktivitas Anda</p>
        </div>
        <Button onClick={onRefresh} variant="outline" className="border-green-600 text-green-700">
          <ArrowRight className="h-4 w-4 mr-2 rotate-180" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-6 text-center">
            <Package className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold">{buyerData.orders?.total || 0}</div>
            <div className="text-sm text-gray-500">Total Pesanan</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <Truck className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold">{buyerData.orders?.shipping || 0}</div>
            <div className="text-sm text-gray-500">Dalam Pengiriman</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold">{formatPrice(buyerData.orders?.totalSpent || 0)}</div>
            <div className="text-sm text-gray-500">Total Belanja</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="orders">Pesanan Saya</TabsTrigger>
          <TabsTrigger value="reviews">Ulasan Saya</TabsTrigger>
          <TabsTrigger value="addresses">Alamat</TabsTrigger>
          <TabsTrigger value="chat">Chat</TabsTrigger>
          {user?.role === 'SELLER' && (
            <TabsTrigger value="store">Toko</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Daftar Pesanan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orders.length > 0 ? orders.map((order) => (
                  <Card key={order.id} className="overflow-hidden">
                    <div className="p-4 bg-gray-50 dark:bg-green-900 flex justify-between items-center">
                      <div>
                        <span className="font-medium">{order.orderNumber}</span>
                        <span className="text-sm text-gray-500 ml-4">{new Date(order.createdAt).toLocaleDateString('id-ID')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={ORDER_STATUS_LABELS[order.status].color}>{ORDER_STATUS_LABELS[order.status].label}</Badge>
                        {order.paymentVerifiedAt && (
                          <button
                            onClick={() => openInvoiceDialog(order)}
                            className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-2 py-1 rounded-md transition-colors font-medium flex items-center gap-1"
                          >
                            <FileText className="h-3 w-3" />
                            Invoice Lunas
                          </button>
                        )}
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex gap-3">
                            <div className="w-16 h-16 relative rounded-lg overflow-hidden bg-green-50">
                              {item.product?.thumbnail ? (
                                <Image src={item.product.thumbnail} alt={item.productName} fill className="object-cover" />
                              ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200">
                                  <Leaf className="h-6 w-6 text-green-400" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="font-medium">{item.productName}</div>
                              <div className="text-sm text-gray-500">{item.quantity} x {formatPrice(item.price)}</div>
                            </div>
                            <div className="font-medium">{formatPrice(item.subtotal)}</div>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between items-center mt-4 pt-4 border-t">
                        <div>
                          <span className="text-gray-500">Total: </span>
                          <span className="font-bold text-green-600 text-lg">{formatPrice(order.total)}</span>
                        </div>
                        <div className="flex gap-2">
                          {order.status === 'PENDING' && (
                            <>
                              {order.paymentProof ? (
                                <div className="flex items-center gap-2 text-yellow-600">
                                  <Clock className="h-4 w-4" />
                                  <span className="text-sm">Menunggu verifikasi</span>
                                </div>
                              ) : (
                                <Button 
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => openPaymentDialog(order)}
                                >
                                  <CreditCard className="h-4 w-4 mr-2" />
                                  Bayar Sekarang
                                </Button>
                              )}
                            </>
                          )}
                          {(order.status === 'DELIVERED' || order.status === 'COMPLETED') && (
                            <Button 
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => openReviewDialog(order)}
                            >
                              <Star className="h-4 w-4 mr-2" />
                              Beri Ulasan
                            </Button>
                          )}
                          {order.status === 'SHIPPED' && (
                            <div className="flex flex-wrap gap-2">
                              <Button variant="outline" className="border-green-600 text-green-700" onClick={() => { setTrackingOrder(order); setIsTrackingDialogOpen(true); }}>
                                <Truck className="h-4 w-4 mr-2" />
                                Lacak Pengiriman
                              </Button>
                              <Button className="bg-green-600 hover:bg-green-700" onClick={() => openConfirmCompleteDialog(order)}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Selesai / Paket Diterima
                              </Button>
                              <Button variant="outline" className="border-red-400 text-red-600 hover:bg-red-50" onClick={() => openComplaintDialog(order)}>
                                <AlertTriangle className="h-4 w-4 mr-2" />
                                Komplain Tidak Sesuai
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )) : (
                  <div className="text-center py-8 text-gray-500">
                    <PackageOpen className="h-12 w-12 mx-auto mb-4" />
                    <p>Belum ada pesanan</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Lacak Pengiriman Dialog */}
        <Dialog open={isTrackingDialogOpen} onOpenChange={setIsTrackingDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-green-600" />
                Lacak Pengiriman
              </DialogTitle>
              <DialogDescription>
                Informasi pengiriman untuk pesanan {trackingOrder?.orderNumber}
              </DialogDescription>
            </DialogHeader>
            {trackingOrder && (
              <div className="space-y-4">
                <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Nama Ekspedisi</span>
                    <Badge className="bg-green-600 text-white">
                      {trackingOrder.expedition ? EXPEDITION_LABELS[trackingOrder.expedition]?.label || trackingOrder.expedition : '-'}
                    </Badge>
                  </div>
                  <Separator />
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block mb-1">Nomor Resi</span>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 bg-white dark:bg-green-950 border border-green-200 dark:border-green-700 rounded-md px-3 py-2 font-mono text-sm font-medium text-gray-900 dark:text-green-100">
                        {trackingOrder.trackingNumber || '-'}
                      </code>
                      {trackingOrder.trackingNumber && (
                        <Button
                          variant="outline"
                          size="icon"
                          className="shrink-0 border-green-600 text-green-700 hover:bg-green-50"
                          onClick={() => {
                            navigator.clipboard.writeText(trackingOrder.trackingNumber || '');
                            toast({ title: 'Nomor resi disalin' });
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-400 text-center">
                  {trackingOrder.shippedAt && `Dikirim pada ${new Date(trackingOrder.shippedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`}
                </div>
              </div>
            )}
            <DialogFooter>
              <Button onClick={() => setIsTrackingDialogOpen(false)} className="bg-green-600 hover:bg-green-700">
                Tutup
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Konfirmasi Selesai / Paket Diterima Dialog */}
        <Dialog open={isConfirmCompleteDialogOpen} onOpenChange={setIsConfirmCompleteDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Konfirmasi Pesanan Selesai
              </DialogTitle>
              <DialogDescription>
                Pesanan {completingOrder?.orderNumber}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Apakah Anda yakin ingin menandai pesanan ini sebagai <strong>selesai</strong>? 
                  Pastikan paket sudah diterima dalam kondisi baik.
                </p>
              </div>
              <p className="text-xs text-gray-500">
                Setelah dikonfirmasi selesai, Anda akan diminta untuk memberikan ulasan terhadap produk yang dipesan.
              </p>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsConfirmCompleteDialogOpen(false)}>
                Batal
              </Button>
              <Button 
                className="bg-green-600 hover:bg-green-700" 
                onClick={handleCompleteOrder}
                disabled={isCompletingOrder}
              >
                {isCompletingOrder ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                Ya, Selesai
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Komplain Tidak Sesuai Dialog */}
        <Dialog open={isComplaintDialogOpen} onOpenChange={setIsComplaintDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Komplain Tidak Sesuai
              </DialogTitle>
              <DialogDescription>
                Laporkan masalah untuk pesanan {complaintOrder?.orderNumber}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Alasan Komplain</Label>
                <Select value={complaintForm.reason} onValueChange={(val) => setComplaintForm(prev => ({ ...prev, reason: val }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih alasan komplain" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Produk tidak sesuai deskripsi">Produk tidak sesuai deskripsi</SelectItem>
                    <SelectItem value="Produk rusak atau cacat">Produk rusak atau cacat</SelectItem>
                    <SelectItem value="Produk tidak diterima">Produk tidak diterima</SelectItem>
                    <SelectItem value="Jumlah produk tidak lengkap">Jumlah produk tidak lengkap</SelectItem>
                    <SelectItem value="Kemasan rusak">Kemasan rusak</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Deskripsi Masalah</Label>
                <Textarea
                  placeholder="Jelaskan secara detail masalah yang Anda alami..."
                  rows={4}
                  value={complaintForm.description}
                  onChange={(e) => setComplaintForm(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3">
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  Komplain Anda akan ditinjau oleh admin. Pesanan akan berubah status menjadi sengketa.
                </p>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsComplaintDialogOpen(false)}>
                Batal
              </Button>
              <Button 
                className="bg-red-600 hover:bg-red-700 text-white" 
                onClick={handleSubmitComplaint}
                disabled={isSubmittingComplaint}
              >
                {isSubmittingComplaint ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <AlertTriangle className="h-4 w-4 mr-2" />}
                Kirim Komplain
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Invoice Lunas Dialog */}
        <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-600" />
                Invoice Pembayaran Lunas
              </DialogTitle>
              <DialogDescription>
                Detail pembayaran untuk pesanan {invoiceOrder?.orderNumber}
              </DialogDescription>
            </DialogHeader>
            {invoiceOrder && (
              <div className="space-y-4">
                {/* Invoice Header */}
                <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4 border border-green-200 dark:border-green-800">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs text-gray-500">Nomor Invoice</p>
                      <p className="font-bold text-lg text-green-700 dark:text-green-400">INV-{invoiceOrder.orderNumber}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 bg-green-600 text-white text-xs font-medium px-2 py-1 rounded-full">
                        <Check className="h-3 w-3" />
                        Lunas
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                    <div>
                      <p className="text-xs text-gray-500">Tanggal Pesanan</p>
                      <p className="font-medium">{new Date(invoiceOrder.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Tanggal Lunas</p>
                      <p className="font-medium">{invoiceOrder.paymentVerifiedAt ? new Date(invoiceOrder.paymentVerifiedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</p>
                    </div>
                  </div>
                </div>

                {/* Info Penjual */}
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase mb-2">Informasi Penjual</p>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 text-sm">
                    <p className="font-medium">{invoiceOrder.seller?.storeName || 'Penjual'}</p>
                  </div>
                </div>

                {/* Info Pengiriman */}
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase mb-2">Alamat Pengiriman</p>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 text-sm space-y-1">
                    <p className="font-medium">{invoiceOrder.recipientName}</p>
                    <p className="text-gray-600">{invoiceOrder.recipientPhone}</p>
                    <p className="text-gray-600">{invoiceOrder.shippingAddress}</p>
                  </div>
                </div>

                {/* Detail Produk */}
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase mb-2">Detail Pesanan</p>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 dark:bg-gray-900">
                          <th className="text-left py-2 px-3 font-medium text-gray-600">Produk</th>
                          <th className="text-center py-2 px-3 font-medium text-gray-600">Qty</th>
                          <th className="text-right py-2 px-3 font-medium text-gray-600">Harga</th>
                          <th className="text-right py-2 px-3 font-medium text-gray-600">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoiceOrder.items.map((item, i) => (
                          <tr key={i} className="border-t">
                            <td className="py-2 px-3">{item.productName}</td>
                            <td className="text-center py-2 px-3">{item.quantity}</td>
                            <td className="text-right py-2 px-3">{formatPrice(item.price)}</td>
                            <td className="text-right py-2 px-3 font-medium">{formatPrice(item.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Ringkasan Pembayaran */}
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase mb-2">Ringkasan Pembayaran</p>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal Produk</span>
                      <span>{formatPrice(invoiceOrder.subtotal)}</span>
                    </div>
                    {invoiceOrder.discountTotal > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Diskon</span>
                        <span>- {formatPrice(invoiceOrder.discountTotal)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ongkos Kirim{invoiceOrder.expedition ? ` (${invoiceOrder.expedition})` : ''}</span>
                      <span>{formatPrice(invoiceOrder.shippingTotal || invoiceOrder.shippingCost)}</span>
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between font-bold text-base">
                      <span>Total Pembayaran</span>
                      <span className="text-green-600">{formatPrice(invoiceOrder.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Info Pembayaran */}
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase mb-2">Metode Pembayaran</p>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 text-sm space-y-1">
                    {invoiceOrder.selectedBankName && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bank</span>
                        <span className="font-medium">{invoiceOrder.selectedBankName}</span>
                      </div>
                    )}
                    {invoiceOrder.selectedBankAccount && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">No. Rekening</span>
                        <span className="font-medium">{invoiceOrder.selectedBankAccount}</span>
                      </div>
                    )}
                    {invoiceOrder.selectedHolderName && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Atas Nama</span>
                        <span className="font-medium">{invoiceOrder.selectedHolderName}</span>
                      </div>
                    )}
                    {invoiceOrder.paymentProof && (
                      <div className="mt-2">
                        <span className="text-gray-600">Bukti Pembayaran</span>
                        <div className="mt-1 border rounded-lg p-1 inline-block">
                          <a href={invoiceOrder.paymentProof} target="_blank" rel="noopener noreferrer">
                            <img src={invoiceOrder.paymentProof} alt="Bukti Pembayaran" className="max-h-32 rounded cursor-pointer hover:opacity-80 transition-opacity" />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center text-xs text-gray-400 pt-2 border-t">
                  <p>Invoice ini diterbitkan secara otomatis oleh sistem BerKembang Marketplace</p>
                  <p>Terima kasih atas pembelian Anda!</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Ulasan Saya</CardTitle>
              <CardDescription>Ulasan yang telah Anda berikan untuk produk</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingReviews ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex gap-4 p-4 border rounded-lg">
                      <Skeleton className="w-16 h-16 rounded" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : userReviews.length > 0 ? (
                <div className="space-y-4">
                  {userReviews.map((review) => (
                    <div key={review.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex gap-4">
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-800 rounded-lg overflow-hidden flex-shrink-0">
                          {review.product.thumbnail ? (
                            <img src={review.product.thumbnail} alt={review.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Leaf className="h-6 w-6 text-green-600 dark:text-green-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 dark:text-white">{review.product.name}</span>
                            <span className="text-xs text-gray-500">#{review.order.orderNumber}</span>
                          </div>
                          <div className="flex mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= review.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          {review.comment && (
                            <p className="text-sm text-gray-600 dark:text-gray-300">{review.comment}</p>
                          )}
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-gray-400">
                              {new Date(review.createdAt).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditReviewDialog(review)}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Star className="h-12 w-12 mx-auto mb-4" />
                  <p>Belum ada ulasan</p>
                  <p className="text-sm mt-1">Ulasan akan muncul setelah Anda memberikan rating untuk produk yang dibeli</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addresses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Alamat Pengiriman</CardTitle>
              <Button className="bg-green-600 hover:bg-green-700" onClick={openNewAddressDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Alamat
              </Button>
            </CardHeader>
            <CardContent>
              {addresses.length > 0 ? (
                <div className="space-y-4">
                  {addresses.map((address) => (
                    <div key={address.id} className={`p-4 border rounded-lg ${address.isDefault ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200'}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant={address.isDefault ? 'default' : 'outline'} className={address.isDefault ? 'bg-green-600' : 'border-green-500 text-green-700'}>
                            {address.label}
                          </Badge>
                          {address.isDefault && (
                            <Badge variant="outline" className="text-xs border-green-500 text-green-600">Utama</Badge>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {!address.isDefault && (
                            <Button size="sm" variant="ghost" className="text-green-600" onClick={() => handleSetDefaultAddress(address.id)}>
                              Jadikan Utama
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => openEditAddressDialog(address)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDeleteAddress(address.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="text-sm space-y-1">
                        <p className="font-medium">{address.recipient} • {address.phone}</p>
                        <p className="text-gray-600 dark:text-gray-300">{address.fullAddress}</p>
                        <p className="text-gray-500 text-xs">
                          {address.district && `${address.district}, `}{address.city}, {address.province} {address.postalCode}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MapPinned className="h-12 w-12 mx-auto mb-4" />
                  <p>Belum ada alamat tersimpan</p>
                  <Button className="mt-4 bg-green-600 hover:bg-green-700" onClick={openNewAddressDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Alamat Pertama
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Address Dialog */}
          <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{editingAddress ? 'Edit Alamat' : 'Tambah Alamat Baru'}</DialogTitle>
                <DialogDescription>
                  Lengkapi informasi alamat pengiriman
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Label Alamat</Label>
                    <Select value={addressForm.label} onValueChange={(v) => setAddressForm({ ...addressForm, label: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Rumah">Rumah</SelectItem>
                        <SelectItem value="Kantor">Kantor</SelectItem>
                        <SelectItem value="Kos">Kos</SelectItem>
                        <SelectItem value="Lainnya">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Nama Penerima *</Label>
                    <Input value={addressForm.recipient} onChange={(e) => setAddressForm({ ...addressForm, recipient: e.target.value })} placeholder="Nama lengkap" />
                  </div>
                </div>
                <div>
                  <Label>No. Telepon *</Label>
                  <Input value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Provinsi *</Label>
                    <Input value={addressForm.province} onChange={(e) => setAddressForm({ ...addressForm, province: e.target.value })} placeholder="Jawa Barat" />
                  </div>
                  <div>
                    <Label>Kota/Kabupaten *</Label>
                    <Input value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} placeholder="Bandung Barat" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Kecamatan</Label>
                    <Input value={addressForm.district} onChange={(e) => setAddressForm({ ...addressForm, district: e.target.value })} placeholder="Lembang" />
                  </div>
                  <div>
                    <Label>Kode Pos *</Label>
                    <Input value={addressForm.postalCode} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })} placeholder="40391" />
                  </div>
                </div>
                <div>
                  <Label>Alamat Lengkap *</Label>
                  <Textarea value={addressForm.fullAddress} onChange={(e) => setAddressForm({ ...addressForm, fullAddress: e.target.value })} placeholder="Nama jalan, nomor rumah, RT/RW, patokan" rows={3} />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isDefault" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} className="rounded border-gray-300" />
                  <Label htmlFor="isDefault" className="text-sm font-normal">Jadikan alamat utama</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddressDialogOpen(false)}>Batal</Button>
                <Button className="bg-green-600 hover:bg-green-700" onClick={handleSaveAddress} disabled={isSaving}>
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {isSaving ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* Chat Tab */}
        <TabsContent value="chat">
          <Card>
            <CardHeader>
              <CardTitle>Chat dengan Penjual</CardTitle>
              <CardDescription>Komunikasi langsung dengan penjual</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingChats ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex gap-4 p-4 border rounded-lg">
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-2/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : chats.length > 0 ? (
                <div className="grid md:grid-cols-3 gap-4">
                  {/* Chat List */}
                  <div className="md:col-span-1 border rounded-lg overflow-hidden">
                    <div className="p-3 bg-gray-50 dark:bg-green-900 border-b">
                      <h4 className="font-medium">Daftar Chat</h4>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {chats.map((chat) => (
                        <div
                          key={chat.id}
                          className={`p-3 border-b cursor-pointer hover:bg-gray-50 dark:hover:bg-green-900/50 ${
                            selectedChat?.id === chat.id ? 'bg-green-50 dark:bg-green-900/30' : ''
                          }`}
                          onClick={() => setSelectedChat(chat)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                              <Store className="h-5 w-5 text-green-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">
                                {chat.seller?.seller?.storeName || chat.seller?.name || 'Penjual'}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {chat.product?.name || 'Pesan'}
                              </p>
                            </div>
                            {chat.messages.filter(m => !m.isRead && m.senderId !== user?.id).length > 0 && (
                              <Badge className="bg-red-500 text-white text-xs">
                                {chat.messages.filter(m => !m.isRead && m.senderId !== user?.id).length}
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="md:col-span-2 border rounded-lg overflow-hidden flex flex-col">
                    {selectedChat ? (
                      <>
                        {/* Chat Header */}
                        <div className="p-3 bg-gray-50 dark:bg-green-900 border-b">
                          <h4 className="font-medium">
                            {selectedChat.seller?.seller?.storeName || selectedChat.seller?.name || 'Penjual'}
                          </h4>
                          {selectedChat.product && (
                            <p className="text-xs text-gray-500">{selectedChat.product.name}</p>
                          )}
                        </div>

                        {/* Messages */}
                        <div className="flex-1 p-4 max-h-80 overflow-y-auto space-y-3">
                          {selectedChat.messages.length > 0 ? (
                            selectedChat.messages.map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                              >
                                <div
                                  className={`max-w-[80%] p-3 rounded-lg ${
                                    msg.senderId === user?.id
                                      ? 'bg-green-600 text-white'
                                      : 'bg-gray-100 dark:bg-green-800'
                                  }`}
                                >
                                  <p className="text-sm">{msg.content}</p>
                                  <p className={`text-xs mt-1 ${
                                    msg.senderId === user?.id ? 'text-green-100' : 'text-gray-500'
                                  }`}>
                                    {new Date(msg.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-center text-gray-500">Belum ada pesan</p>
                          )}
                        </div>

                        {/* Message Input */}
                        <div className="p-3 border-t flex gap-2">
                          <Input
                            placeholder="Ketik pesan..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage();
                              }
                            }}
                            disabled={isSendingMessage}
                          />
                          <Button
                            className="bg-green-600 hover:bg-green-700"
                            onClick={handleSendMessage}
                            disabled={isSendingMessage || !newMessage.trim()}
                          >
                            {isSendingMessage ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-gray-500">
                        <div className="text-center">
                          <MessageSquare className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                          <p>Pilih chat untuk melihat percakapan</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <MessageSquare className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-700 mb-2">Belum ada percakapan</h3>
                  <p className="text-gray-500">Chat dengan penjual dari halaman produk</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Store Profile Tab - Only for Sellers */}
        {user?.role === 'SELLER' && (
          <TabsContent value="store">
            <Card>
              <CardHeader>
                <CardTitle>Profil Toko</CardTitle>
                <CardDescription>Kelola informasi toko Anda</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <StoreProfileForm user={user} />
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* Payment Upload Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Bukti Pembayaran</DialogTitle>
            <DialogDescription>
              Pesanan: {selectedOrderForPayment?.orderNumber} - Total: {selectedOrderForPayment && formatPrice(selectedOrderForPayment.total)}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Payment Account Selection */}
            <div>
              <Label>Pilih Rekening Pembayaran</Label>
              <div className="space-y-2 mt-2">
                {paymentAccounts.map((account) => (
                  <div
                    key={account.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-all ${
                      selectedPaymentAccount === account.id
                        ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                        : 'border-gray-200 hover:border-green-300 dark:border-gray-700'
                    }`}
                    onClick={() => setSelectedPaymentAccount(account.id)}
                  >
                    <div className="font-medium">{account.bankName}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {account.bankAccount} a.n. {account.holderName}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Proof URL */}
            <div>
              <Label>URL Bukti Pembayaran</Label>
              <Input
                placeholder="Paste URL gambar bukti transfer..."
                value={paymentProofUrl}
                onChange={(e) => setPaymentProofUrl(e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-1">
                Upload gambar ke layanan hosting dan paste linknya
              </p>
            </div>

            {/* Preview */}
            {paymentProofUrl && (
              <div className="border rounded-lg p-2">
                <img 
                  src={paymentProofUrl} 
                  alt="Preview" 
                  className="max-h-40 mx-auto rounded"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
              Batal
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={handleUploadPayment}
              disabled={isUploadingPayment || !paymentProofUrl || !selectedPaymentAccount}
            >
              {isUploadingPayment ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Mengirim...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Kirim Bukti
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingReview ? 'Edit Ulasan' : 'Beri Ulasan'}</DialogTitle>
            <DialogDescription>
              {editingReview ? 'Perbarui ulasan Anda' : 'Bagikan pengalaman Anda dengan produk ini'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Product Info - for new review */}
            {selectedOrderForReview && (
              <div className="flex gap-3 p-3 bg-gray-50 dark:bg-green-900/20 rounded-lg">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded overflow-hidden flex-shrink-0">
                  {selectedOrderForReview.items[0]?.product?.thumbnail ? (
                    <img 
                      src={selectedOrderForReview.items[0].product.thumbnail} 
                      alt={selectedOrderForReview.items[0].productName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Leaf className="h-6 w-6 text-green-600" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-medium">{selectedOrderForReview.items[0]?.productName}</p>
                  <p className="text-sm text-gray-500">#{selectedOrderForReview.orderNumber}</p>
                </div>
              </div>
            )}

            {/* Rating */}
            <div>
              <Label>Rating</Label>
              <div className="flex gap-2 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`h-8 w-8 transition-colors ${
                        star <= reviewForm.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300 hover:text-yellow-200'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {reviewForm.rating === 5 ? 'Sangat Puas' :
                 reviewForm.rating === 4 ? 'Puas' :
                 reviewForm.rating === 3 ? 'Cukup' :
                 reviewForm.rating === 2 ? 'Kurang' : 'Sangat Kurang'}
              </p>
            </div>

            {/* Comment */}
            <div>
              <Label>Ulasan (opsional)</Label>
              <Textarea
                placeholder="Bagikan pengalaman Anda..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
              Batal
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={handleSubmitReview}
              disabled={isSubmittingReview}
            >
              {isSubmittingReview ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Mengirim...
                </>
              ) : (
                <>
                  <Star className="h-4 w-4 mr-2" />
                  Kirim Ulasan
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Store Profile Form Component
function StoreProfileForm({ user }: { user: User | null }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [storeData, setStoreData] = useState({
    storeName: '',
    storeSlug: '',
    description: '',
    province: 'Jawa Barat',
    city: '',
    district: '',
    fullAddress: '',
    postalCode: '',
    phone: '',
    operationalHours: '',
    bankName: '',
    bankAccount: '',
    bankHolderName: '',
  });
  const { toast } = useToast();

  // Fetch store data
  useEffect(() => {
    const fetchStoreData = async () => {
      if (!user) return;
      try {
        const res = await fetch(`/api/users/${user.id}/seller`);
        const data = await res.json();
        if (data.success && data.data) {
          setStoreData({
            storeName: data.data.storeName || '',
            storeSlug: data.data.storeSlug || '',
            description: data.data.description || '',
            province: data.data.province || 'Jawa Barat',
            city: data.data.city || '',
            district: data.data.district || '',
            fullAddress: data.data.fullAddress || '',
            postalCode: data.data.postalCode || '',
            phone: data.data.phone || '',
            operationalHours: data.data.operationalHours || '',
            bankName: data.data.bankName || '',
            bankAccount: data.data.bankAccount || '',
            bankHolderName: data.data.bankHolderName || '',
          });
        }
      } catch (error) {
        console.error('Error fetching store data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStoreData();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    if (!storeData.storeName || !storeData.city || !storeData.fullAddress) {
      toast({ title: 'Error', description: 'Lengkapi nama toko, kota, dan alamat', variant: 'destructive' });
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/sellers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...storeData,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: 'Berhasil', description: 'Profil toko berhasil diperbarui' });
      } else {
        toast({ title: 'Error', description: data.error || 'Gagal menyimpan perubahan', variant: 'destructive' });
      }
    } catch (error) {
      console.error('Error saving store:', error);
      toast({ title: 'Error', description: 'Gagal menyimpan perubahan. Periksa koneksi internet Anda.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Store className="h-5 w-5 text-green-600" />
          Informasi Toko
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Nama Toko *</Label>
            <Input 
              value={storeData.storeName}
              onChange={(e) => setStoreData({ ...storeData, storeName: e.target.value })}
              placeholder="Nama toko Anda"
            />
          </div>
          <div>
            <Label>Slug URL</Label>
            <Input 
              value={storeData.storeSlug}
              onChange={(e) => setStoreData({ ...storeData, storeSlug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
              placeholder="toko-anda"
            />
          </div>
          <div className="md:col-span-2">
            <Label>Deskripsi Toko</Label>
            <Textarea 
              value={storeData.description}
              onChange={(e) => setStoreData({ ...storeData, description: e.target.value })}
              placeholder="Ceritakan tentang toko Anda..."
              rows={3}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Location */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <MapPinned className="h-5 w-5 text-green-600" />
          Lokasi Toko
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Provinsi</Label>
            <Input 
              value={storeData.province}
              onChange={(e) => setStoreData({ ...storeData, province: e.target.value })}
            />
          </div>
          <div>
            <Label>Kota/Kabupaten *</Label>
            <Input 
              value={storeData.city}
              onChange={(e) => setStoreData({ ...storeData, city: e.target.value })}
              placeholder="Bandung Barat"
            />
          </div>
          <div>
            <Label>Kecamatan</Label>
            <Input 
              value={storeData.district}
              onChange={(e) => setStoreData({ ...storeData, district: e.target.value })}
              placeholder="Lembang"
            />
          </div>
          <div>
            <Label>Kode Pos</Label>
            <Input 
              value={storeData.postalCode}
              onChange={(e) => setStoreData({ ...storeData, postalCode: e.target.value })}
              placeholder="40391"
            />
          </div>
          <div className="md:col-span-2">
            <Label>Alamat Lengkap *</Label>
            <Textarea 
              value={storeData.fullAddress}
              onChange={(e) => setStoreData({ ...storeData, fullAddress: e.target.value })}
              placeholder="Alamat lengkap toko"
              rows={2}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Contact */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Phone className="h-5 w-5 text-green-600" />
          Kontak & Operasional
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>No. Telepon</Label>
            <Input 
              value={storeData.phone}
              onChange={(e) => setStoreData({ ...storeData, phone: e.target.value })}
              placeholder="08xxxxxxxxxx"
            />
          </div>
          <div>
            <Label>Jam Operasional</Label>
            <Input 
              value={storeData.operationalHours}
              onChange={(e) => setStoreData({ ...storeData, operationalHours: e.target.value })}
              placeholder="Senin - Sabtu: 08:00 - 17:00"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Bank Info */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Wallet className="h-5 w-5 text-green-600" />
          Rekening Bank (untuk Pencairan)
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <Label>Nama Bank</Label>
            <Input 
              value={storeData.bankName}
              onChange={(e) => setStoreData({ ...storeData, bankName: e.target.value })}
              placeholder="BCA, Mandiri, dll"
            />
          </div>
          <div>
            <Label>Nomor Rekening</Label>
            <Input 
              value={storeData.bankAccount}
              onChange={(e) => setStoreData({ ...storeData, bankAccount: e.target.value })}
              placeholder="1234567890"
            />
          </div>
          <div>
            <Label>Nama Pemilik Rekening</Label>
            <Input 
              value={storeData.bankHolderName}
              onChange={(e) => setStoreData({ ...storeData, bankHolderName: e.target.value })}
              placeholder="John Doe"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button 
          className="bg-green-600 hover:bg-green-700"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          Simpan Perubahan
        </Button>
      </div>
    </div>
  );
}
