'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Leaf
} from 'lucide-react';
import { useCartStore, useUIStore, useAuthStore } from '@/store';
import type { Product } from '@/types';

interface CartDrawerProps {
  onNavigate?: (view: string, params?: Record<string, string>) => void;
  onOpenAuth?: () => void;
}

export default function CartDrawer({ onNavigate, onOpenAuth }: CartDrawerProps) {
  const { items, totalItems, totalPrice, updateQuantity, removeItem, clearCart } = useCartStore();
  const { isCartOpen, setCartOpen } = useUIStore();
  const { isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      setCartOpen(false);
      onOpenAuth?.();
      return;
    }
    setIsLoading(true);
    setCartOpen(false);
    onNavigate?.('checkout', {});
    setIsLoading(false);
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0 bg-white dark:bg-green-950">
        <SheetHeader className="p-6 pb-0">
          <SheetTitle className="flex items-center gap-2 text-green-800 dark:text-green-100">
            <ShoppingBag className="h-5 w-5" />
            Keranjang Belanja
            {totalItems > 0 && (
              <Badge className="bg-green-600 text-white ml-2">
                {totalItems} item
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mb-4">
              <Leaf className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Keranjang Kosong
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Belum ada tanaman di keranjang. Yuk mulai berbelanja!
            </p>
            <Button
              onClick={() => { setCartOpen(false); onNavigate?.('kategori', { category: 'TANAMAN_DAUN' }); }}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              Jelajahi Tanaman
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-6">
              <div className="space-y-4 py-4">
                {items.map((item) => (
                  <CartItem
                    key={item.productId}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                    formatPrice={formatPrice}
                  />
                ))}
              </div>
            </ScrollArea>

            <div className="border-t border-green-200 dark:border-green-800 p-6 space-y-4">
              {/* Summary */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">Subtotal</span>
                  <span className="font-medium">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">Ongkos Kirim</span>
                  <span className="text-gray-500">Dihitung saat checkout</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-900 dark:text-white">Total</span>
                  <span className="font-bold text-green-600 dark:text-green-400 text-lg">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  onClick={handleCheckout}
                  disabled={isLoading}
                >
                  {isLoading ? 'Memproses...' : 'Checkout'}
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 border-green-600 text-green-700"
                    onClick={() => setCartOpen(false)}
                  >
                    Lanjut Belanja
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={clearCart}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// Cart Item Component
interface CartItemProps {
  item: {
    id: string;
    productId: string;
    quantity: number;
    product: Product;
  };
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  formatPrice: (price: number) => string;
}

function CartItem({ item, onUpdateQuantity, onRemove, formatPrice }: CartItemProps) {
  const { product, quantity } = item;
  const price = product.discountPrice || product.price;
  const itemTotal = price * quantity;

  return (
    <div className="flex gap-4 p-3 bg-green-50 dark:bg-green-900 rounded-lg">
      {/* Image */}
      <div className="relative w-20 h-20 rounded-md overflow-hidden flex-shrink-0 bg-white dark:bg-green-800">
        <Image
          src={product.thumbnail || product.images[0]}
          alt={product.name}
          fill
          className="object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm text-gray-900 dark:text-white line-clamp-2">
          {product.name}
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          <span className="text-green-600 dark:text-green-400 font-semibold text-sm">
            {formatPrice(price)}
          </span>
          {product.discountPrice && (
            <span className="text-xs text-gray-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Quantity Controls */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center border border-green-200 dark:border-green-700 rounded-lg">
            <button
              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
              className="w-7 h-7 flex items-center justify-center text-green-600 hover:bg-green-100 dark:hover:bg-green-800 rounded-l-lg"
              disabled={quantity <= 1}
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-8 text-center text-sm font-medium">{quantity}</span>
            <button
              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
              className="w-7 h-7 flex items-center justify-center text-green-600 hover:bg-green-100 dark:hover:bg-green-800 rounded-r-lg"
              disabled={quantity >= product.stock}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <button
            onClick={() => onRemove(product.id)}
            className="text-red-500 hover:text-red-600 p-1"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="text-right mt-1">
          <span className="text-xs text-gray-500">Total: </span>
          <span className="font-semibold text-sm text-gray-900 dark:text-white">
            {formatPrice(itemTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
