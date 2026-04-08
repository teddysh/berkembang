'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  User,
  LogIn,
  Leaf,
  BookOpen,
  Grid3X3,
  ChevronDown,
  Store,
  Settings,
  LayoutDashboard,
  LogOut,
  Sun,
  Moon,
  Bell,
  Package,
  Wallet,
  CheckCheck,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTheme } from 'next-themes';
import { useAuthStore, useCartStore, useUIStore } from '@/store';
import { CATEGORY_INFO } from '@/types';
import type { ProductCategory } from '@/types';

const NAV_LINKS = [
  { href: '#home', label: 'Beranda', icon: Leaf, view: 'home' as const },
  { href: '#edukasi', label: 'Edukasi', icon: BookOpen, view: 'edukasi' as const },
];

const CATEGORIES: { key: ProductCategory; view: string }[] = [
  { key: 'TANAMAN_DAUN', view: 'kategori' },
  { key: 'TANAMAN_BERBUNGA', view: 'kategori' },
  { key: 'SUKULEN_KAKTUS', view: 'kategori' },
  { key: 'STARTER_KIT', view: 'kategori' },
];

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  referenceId: string | null;
  isRead: boolean;
  createdAt: string;
}

interface HeaderProps {
  onNavigate?: (view: string, params?: Record<string, string>) => void;
  onOpenAuth?: (tab: 'login' | 'register') => void;
}

export default function Header({ onNavigate, onOpenAuth }: HeaderProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { totalItems } = useCartStore();
  const { isMobileMenuOpen, setMobileMenuOpen, setCartOpen } = useUIStore();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Set mounted on client side
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load notifications when user is authenticated
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    
    let isMounted = true;
    
    const loadNotifications = async () => {
      try {
        const res = await fetch(`/api/notifications?userId=${user.id}&limit=10`);
        const data = await res.json();
        if (isMounted && data.success) {
          setNotifications(data.data);
          setUnreadCount(data.unreadCount);
        }
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };
    
    loadNotifications();
    
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user]);

  const handleNavigate = (view: string, params?: Record<string, string>) => {
    if (onNavigate) {
      onNavigate(view, params);
    } else {
      window.location.hash = view;
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      handleNavigate('search', { q: searchQuery });
    }
  };

  const getRoleBasedDashboard = () => {
    if (!user) return 'home';
    switch (user.role) {
      case 'ADMIN':
        return 'admin-dashboard';
      case 'SELLER':
        return 'seller-dashboard';
      default:
        return 'buyer-dashboard';
    }
  };

  const handleDashboardClick = () => {
    handleNavigate(getRoleBasedDashboard());
  };

  // Mark notification as read
  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId }),
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev =>
          prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAllAsRead: true, userId: user.id }),
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // Delete notification
  const handleDeleteNotification = async (notificationId: string) => {
    try {
      const res = await fetch(`/api/notifications?notificationId=${notificationId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        const notification = notifications.find(n => n.id === notificationId);
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        if (notification && !notification.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <Package className="h-4 w-4 text-blue-500" />;
      case 'withdrawal':
        return <Wallet className="h-4 w-4 text-green-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  // Format notification time
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes} menit lalu`;
    if (hours < 24) return `${hours} jam lalu`;
    return `${days} hari lalu`;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-green-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:bg-green-950/95 dark:border-green-800">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <button onClick={() => handleNavigate('home')} className="flex items-center gap-2 group" suppressHydrationWarning>
            <div className="relative w-10 h-10 overflow-hidden rounded-full bg-gradient-to-br from-green-400 to-green-600 p-0.5">
              <Image
                src="/logo-berkembang.png"
                alt="BerKembang Logo"
                width={40}
                height={40}
                className="w-full h-full object-contain rounded-full bg-white"
                priority
              />
            </div>
            <span className="text-xl font-bold text-green-800 dark:text-green-100 group-hover:text-green-600 transition-colors">
              BerKembang
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.view}
                onClick={() => handleNavigate(link.view)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors text-gray-600 hover:bg-green-50 hover:text-green-700 dark:text-green-300 dark:hover:bg-green-800`}
                suppressHydrationWarning
              >
                {link.label}
              </button>
            ))}
            
            {/* Categories Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 hover:text-green-700 dark:text-green-300 dark:hover:bg-green-800 transition-colors flex items-center gap-1" suppressHydrationWarning>
                  <Grid3X3 className="h-4 w-4" />
                  Kategori
                  <ChevronDown className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {CATEGORIES.map((cat) => (
                  <DropdownMenuItem key={cat.key} onClick={() => handleNavigate('kategori', { category: cat.key })}>
                    <Leaf className="h-4 w-4 text-green-600 mr-2" />
                    {CATEGORY_INFO[cat.key].label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-md mx-4" suppressHydrationWarning>
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="search"
                placeholder="Cari tanaman hias..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 border-green-200 focus:border-green-500 focus:ring-green-500 dark:border-green-700 dark:bg-green-900"
                suppressHydrationWarning
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2" suppressHydrationWarning>
            {/* Theme Toggle */}
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="text-green-700 hover:bg-green-100 dark:text-green-300 dark:hover:bg-green-800"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
            )}

            {/* Cart Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCartOpen(true)}
              className="relative text-green-700 hover:bg-green-100 dark:text-green-300 dark:hover:bg-green-800"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-green-600 text-white text-xs">
                  {totalItems}
                </Badge>
              )}
            </Button>

            {/* Notifications */}
            {isAuthenticated && (
              <Sheet open={isNotificationsOpen} onOpenChange={setIsNotificationsOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-green-700 hover:bg-green-100 dark:text-green-300 dark:hover:bg-green-800 relative"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent className="w-full sm:max-w-md">
                  <SheetHeader>
                    <div className="flex items-center justify-between">
                      <SheetTitle className="flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        Notifikasi
                      </SheetTitle>
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleMarkAllAsRead}
                          className="text-green-600 hover:text-green-700"
                        >
                          <CheckCheck className="h-4 w-4 mr-1" />
                          Tandai Semua Dibaca
                        </Button>
                      )}
                    </div>
                  </SheetHeader>
                  <ScrollArea className="h-[calc(100vh-120px)] mt-4">
                    {notifications.length === 0 ? (
                      <div className="text-center py-12">
                        <Bell className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500">Belum ada notifikasi</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 rounded-lg border transition-colors ${
                              notification.isRead
                                ? 'bg-gray-50 dark:bg-green-900/20 border-gray-200 dark:border-green-800'
                                : 'bg-green-50 dark:bg-green-900/40 border-green-200 dark:border-green-700'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-1">
                                {getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`font-medium ${notification.isRead ? 'text-gray-700' : 'text-green-700'}`}>
                                  {notification.title}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">{notification.message}</p>
                                <p className="text-xs text-gray-400 mt-2">{formatTime(notification.createdAt)}</p>
                              </div>
                              <div className="flex gap-1">
                                {!notification.isRead && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleMarkAsRead(notification.id)}
                                    title="Tandai dibaca"
                                  >
                                    <CheckCheck className="h-4 w-4 text-green-600" />
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleDeleteNotification(notification.id)}
                                  title="Hapus"
                                >
                                  <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </SheetContent>
              </Sheet>
            )}

            {/* User Menu */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 text-green-700 hover:bg-green-100 dark:text-green-300 dark:hover:bg-green-800">
                    <div className="w-8 h-8 rounded-full bg-green-200 dark:bg-green-700 flex items-center justify-center overflow-hidden">
                      {user?.avatar ? (
                        <Image src={user.avatar} alt={user.name} width={32} height={32} />
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                    </div>
                    <span className="hidden sm:inline text-sm font-medium">{user?.name}</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                      <Badge variant="outline" className="w-fit text-xs mt-1 border-green-500 text-green-700">
                        {user?.role === 'ADMIN' ? 'Admin' : user?.role === 'SELLER' ? 'Penjual' : 'Pembeli'}
                      </Badge>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem onClick={handleDashboardClick}>
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={() => handleNavigate('buyer-dashboard')}>
                    <User className="h-4 w-4 mr-2" />
                    Profil Saya
                  </DropdownMenuItem>
                  
                  {user?.role === 'SELLER' && (
                    <DropdownMenuItem onClick={() => handleNavigate('seller-dashboard')}>
                      <Store className="h-4 w-4 mr-2" />
                      Toko Saya
                    </DropdownMenuItem>
                  )}
                  
                  {user?.role === 'ADMIN' && (
                    <DropdownMenuItem onClick={() => handleNavigate('admin-dashboard')}>
                      <Settings className="h-4 w-4 mr-2" />
                      Pengaturan
                    </DropdownMenuItem>
                  )}
                  
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-red-600 focus:text-red-600">
                    <LogOut className="h-4 w-4 mr-2" />
                    Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={() => onOpenAuth?.('login')}
                  className="text-green-700 hover:bg-green-100 dark:text-green-300 dark:hover:bg-green-800"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Masuk
                </Button>
                <Button
                  onClick={() => onOpenAuth?.('register')}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Daftar
                </Button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-green-700"
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-green-200 dark:border-green-800">
            <form onSubmit={handleSearch} className="mb-4" suppressHydrationWarning>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Cari tanaman hias..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4"
                  suppressHydrationWarning
                />
              </div>
            </form>
            
            <nav className="space-y-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.view}
                  onClick={() => { handleNavigate(link.view); setMobileMenuOpen(false); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-green-50 w-full text-left"
                  suppressHydrationWarning
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </button>
              ))}
              
              <div className="pt-2 pb-1 px-4 text-xs font-semibold text-gray-500 uppercase">
                Kategori
              </div>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => { handleNavigate('kategori', { category: cat.key }); setMobileMenuOpen(false); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-green-50 w-full text-left"
                  suppressHydrationWarning
                >
                  <Leaf className="h-4 w-4 text-green-600" />
                  {CATEGORY_INFO[cat.key].label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
