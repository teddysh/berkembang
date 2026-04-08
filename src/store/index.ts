import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Cart, CartItem, Product, Address } from '@/types';

// ==================== AUTH STORE ====================
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,
      login: (user, token) => set({ user, token, isAuthenticated: true, isLoading: false }),
      logout: () => set({ user: null, token: null, isAuthenticated: false, isLoading: false }),
      updateUser: (userData) => set((state) => ({ 
        user: state.user ? { ...state.user, ...userData } : null 
      })),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

// ==================== CART STORE ====================
interface CartState {
  cart: Cart | null;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setCart: (cart: Cart | null) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      items: [],
      totalItems: 0,
      totalPrice: 0,
      addItem: (product, quantity = 1) => {
        const items = get().items;
        const existingItem = items.find(item => item.productId === product.id);
        
        let newItems: CartItem[];
        if (existingItem) {
          newItems = items.map(item =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          newItems = [...items, {
            id: `temp-${Date.now()}`,
            productId: product.id,
            quantity,
            product
          }];
        }
        
        const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = newItems.reduce((sum, item) => {
          const price = item.product.discountPrice || item.product.price;
          return sum + (price * item.quantity);
        }, 0);
        
        set({ items: newItems, totalItems, totalPrice });
      },
      removeItem: (productId) => {
        const items = get().items.filter(item => item.productId !== productId);
        const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = items.reduce((sum, item) => {
          const price = item.product.discountPrice || item.product.price;
          return sum + (price * item.quantity);
        }, 0);
        
        set({ items, totalItems, totalPrice });
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        
        const items = get().items.map(item =>
          item.productId === productId ? { ...item, quantity } : item
        );
        const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = items.reduce((sum, item) => {
          const price = item.product.discountPrice || item.product.price;
          return sum + (price * item.quantity);
        }, 0);
        
        set({ items, totalItems, totalPrice });
      },
      clearCart: () => set({ items: [], totalItems: 0, totalPrice: 0, cart: null }),
      setCart: (cart) => set({ cart }),
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ items: state.items, totalItems: state.totalItems, totalPrice: state.totalPrice }),
    }
  )
);

// ==================== UI STORE ====================
interface UIState {
  isMobileMenuOpen: boolean;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  currentView: 'buyer' | 'seller' | 'admin';
  toggleMobileMenu: () => void;
  toggleCart: () => void;
  toggleSearch: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  setCartOpen: (open: boolean) => void;
  setCurrentView: (view: 'buyer' | 'seller' | 'admin') => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  isCartOpen: false,
  isSearchOpen: false,
  currentView: 'buyer',
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  setCartOpen: (open) => set({ isCartOpen: open }),
  setCurrentView: (view) => set({ currentView: view }),
}));

// ==================== ADDRESS STORE ====================
interface AddressState {
  addresses: Address[];
  selectedAddress: Address | null;
  setAddresses: (addresses: Address[]) => void;
  addAddress: (address: Address) => void;
  updateAddress: (id: string, address: Partial<Address>) => void;
  removeAddress: (id: string) => void;
  selectAddress: (address: Address | null) => void;
  setDefaultAddress: (id: string) => void;
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set, get) => ({
      addresses: [],
      selectedAddress: null,
      setAddresses: (addresses) => set({ addresses, selectedAddress: addresses.find(a => a.isDefault) || addresses[0] || null }),
      addAddress: (address) => set((state) => ({ 
        addresses: [...state.addresses, address] 
      })),
      updateAddress: (id, data) => set((state) => ({
        addresses: state.addresses.map(a => a.id === id ? { ...a, ...data } : a)
      })),
      removeAddress: (id) => set((state) => ({
        addresses: state.addresses.filter(a => a.id !== id)
      })),
      selectAddress: (address) => set({ selectedAddress: address }),
      setDefaultAddress: (id) => set((state) => ({
        addresses: state.addresses.map(a => ({ ...a, isDefault: a.id === id })),
        selectedAddress: state.addresses.find(a => a.id === id) || null
      })),
    }),
    {
      name: 'address-storage',
    }
  )
);
