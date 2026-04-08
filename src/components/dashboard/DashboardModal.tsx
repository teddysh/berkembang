'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  FileText,
  Settings,
  Store,
  Truck,
  Star,
  AlertCircle,
  LogOut,
  Leaf
} from 'lucide-react';
import { useAuthStore } from '@/store';

interface DashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Admin Dashboard Content Component - Defined outside to avoid render issues
function AdminDashboardContent() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Penjualan</p>
                <p className="text-xl font-bold">Rp 150.5M</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pengguna Aktif</p>
                <p className="text-xl font-bold">1,234</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Store className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Seller</p>
                <p className="text-xl font-bold">156</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Dispute Aktif</p>
                <p className="text-xl font-bold">3</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Aktivitas Terkini</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { text: 'Seller baru mendaftar: Green Garden', time: '5 menit lalu' },
              { text: 'Pesanan #ORD-001 selesai', time: '15 menit lalu' },
              { text: 'Komplain baru dari buyer', time: '1 jam lalu' },
              { text: 'Artikel baru dipublikasikan', time: '2 jam lalu' },
            ].map((activity, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                <span className="text-sm">{activity.text}</span>
                <span className="text-xs text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Button variant="outline" className="h-20 flex-col gap-2">
          <Users className="h-5 w-5" />
          <span className="text-xs">Kelola User</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <FileText className="h-5 w-5" />
          <span className="text-xs">Kelola Konten</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <Settings className="h-5 w-5" />
          <span className="text-xs">Pengaturan Komisi</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <AlertCircle className="h-5 w-5" />
          <span className="text-xs">Pusat Resolusi</span>
        </Button>
      </div>
    </div>
  );
}

// Seller Dashboard Content Component - Defined outside to avoid render issues
function SellerDashboardContent() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Penjualan</p>
                <p className="text-xl font-bold">Rp 12.5M</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Di Keranjang</p>
                <p className="text-xl font-bold">45</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Truck className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Dikirim</p>
                <p className="text-xl font-bold">12</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Rating</p>
                <p className="text-xl font-bold">4.9</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pesanan Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { id: '#ORD-123', buyer: 'Rina W.', status: 'PENDING', statusColor: 'bg-yellow-100 text-yellow-700' },
              { id: '#ORD-122', buyer: 'Budi S.', status: 'SHIPPED', statusColor: 'bg-blue-100 text-blue-700' },
              { id: '#ORD-121', buyer: 'Ani P.', status: 'DELIVERED', statusColor: 'bg-green-100 text-green-700' },
            ].map((order, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{order.id}</p>
                  <p className="text-xs text-gray-500">{order.buyer}</p>
                </div>
                <Badge className={order.statusColor}>{order.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Button variant="outline" className="h-20 flex-col gap-2">
          <Package className="h-5 w-5" />
          <span className="text-xs">Kelola Produk</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <ShoppingCart className="h-5 w-5" />
          <span className="text-xs">Kelola Pesanan</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <DollarSign className="h-5 w-5" />
          <span className="text-xs">Tarik Dana</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <Store className="h-5 w-5" />
          <span className="text-xs">Profil Toko</span>
        </Button>
      </div>
    </div>
  );
}

// Buyer Dashboard Content Component - Defined outside to avoid render issues
function BuyerDashboardContent() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Pesanan</p>
                <p className="text-xl font-bold">12</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Truck className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Dalam Pengiriman</p>
                <p className="text-xl font-bold">2</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                <Leaf className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tanaman Dibeli</p>
                <p className="text-xl font-bold">25</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pesanan Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { id: '#ORD-234', items: 'Monstera, Pothos', status: 'IN_TRANSIT', statusColor: 'bg-blue-100 text-blue-700' },
              { id: '#ORD-233', items: 'Succulent Set', status: 'DELIVERED', statusColor: 'bg-green-100 text-green-700' },
              { id: '#ORD-232', items: 'Peace Lily', status: 'COMPLETED', statusColor: 'bg-gray-100 text-gray-700' },
            ].map((order, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{order.id}</p>
                  <p className="text-xs text-gray-500">{order.items}</p>
                </div>
                <Badge className={order.statusColor}>{order.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Button variant="outline" className="h-20 flex-col gap-2">
          <ShoppingCart className="h-5 w-5" />
          <span className="text-xs">Keranjang</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <Truck className="h-5 w-5" />
          <span className="text-xs">Lacak Pesanan</span>
        </Button>
        <Button variant="outline" className="h-20 flex-col gap-2">
          <Star className="h-5 w-5" />
          <span className="text-xs">Ulasan Saya</span>
        </Button>
      </div>
    </div>
  );
}

export default function DashboardModal({ isOpen, onClose }: DashboardModalProps) {
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');

  const handleLogout = () => {
    logout();
    onClose();
  };

  if (!user) return null;

  const getDashboardTitle = () => {
    switch (user.role) {
      case 'ADMIN':
        return 'Dashboard Admin';
      case 'SELLER':
        return 'Dashboard Penjual';
      default:
        return 'Dashboard Pembeli';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-48 bg-green-50 dark:bg-green-900 p-4 border-r hidden md:block">
            <div className="mb-6">
              <div className="w-12 h-12 bg-green-200 dark:bg-green-700 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-lg font-bold text-green-700 dark:text-green-200">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <p className="text-center font-medium text-sm">{user.name}</p>
              <Badge className="mt-1 w-full justify-center bg-green-600">
                {user.role === 'ADMIN' ? 'Admin' : user.role === 'SELLER' ? 'Penjual' : 'Pembeli'}
              </Badge>
            </div>

            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                  activeTab === 'overview' ? 'bg-green-200 text-green-800' : 'hover:bg-green-100'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Overview
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                  activeTab === 'orders' ? 'bg-green-200 text-green-800' : 'hover:bg-green-100'
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                Pesanan
              </button>
              {user.role === 'SELLER' && (
                <button
                  onClick={() => setActiveTab('products')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'products' ? 'bg-green-200 text-green-800' : 'hover:bg-green-100'
                  }`}
                >
                  <Package className="h-4 w-4" />
                  Produk
                </button>
              )}
              {user.role === 'ADMIN' && (
                <>
                  <button
                    onClick={() => setActiveTab('users')}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                      activeTab === 'users' ? 'bg-green-200 text-green-800' : 'hover:bg-green-100'
                    }`}
                  >
                    <Users className="h-4 w-4" />
                    Pengguna
                  </button>
                  <button
                    onClick={() => setActiveTab('content')}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                      activeTab === 'content' ? 'bg-green-200 text-green-800' : 'hover:bg-green-100'
                    }`}
                  >
                    <FileText className="h-4 w-4" />
                    Konten
                  </button>
                </>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-hidden flex flex-col">
            <DialogHeader className="p-4 border-b">
              <DialogTitle className="flex items-center gap-2">
                <LayoutDashboard className="h-5 w-5 text-green-600" />
                {getDashboardTitle()}
              </DialogTitle>
            </DialogHeader>

            <ScrollArea className="flex-1 p-4">
              {user.role === 'ADMIN' && <AdminDashboardContent />}
              {user.role === 'SELLER' && <SellerDashboardContent />}
              {user.role === 'BUYER' && <BuyerDashboardContent />}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
