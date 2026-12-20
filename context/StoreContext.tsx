'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Product, CartItem } from '@/types';
import toast from 'react-hot-toast';

const GUEST_CART_KEY = 'guestCart';
const GUEST_WISHLIST_KEY = 'guestWishlist';

export interface CheckoutInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface LastOrder {
  orderId?: string;
  orderNumber?: string;
  items: CartItem[];
  info: CheckoutInfo;
}

export interface UserSession {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string;
    role?: string;
  } | null;
}

interface StoreContextType {
  session: UserSession;
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  lastOrder: LastOrder | null;
  searchQuery: string;
  emailPreview: { subject: string; body: string } | null;
  isEmailLoading: boolean;
  isPlacingOrder: boolean;
  cartDrawerOpen: boolean;

  login: (userData: { name: string; email: string }) => void;
  logout: () => void;
  toggleCart: (product: Product) => void;
  addToCart: (product: Product, quantity: number, color: string) => void;
  updateCartQuantity: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  placeOrder: (info: CheckoutInfo) => Promise<void>;
  toggleWishlist: (productId: string) => void;
  addToRecentlyViewed: (productId: string) => void;
  clearRecentlyViewed: () => void;
  setSearchQuery: (query: string) => void;
  triggerEmailNotification: (type: 'order' | 'shipping', data: any) => Promise<void>;
  closeEmailPreview: () => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;

  isProductInCart: (productId: string) => boolean;
  isProductWishlisted: (productId: string) => boolean;
  getRecentlyViewedProducts: () => Product[];
  getSearchResults: () => Product[];
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const loadGuestCart = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(GUEST_CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveGuestCart = (items: CartItem[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

const clearGuestCartStorage = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(GUEST_CART_KEY);
};

const loadGuestWishlist = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(GUEST_WISHLIST_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveGuestWishlist = (ids: string[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(ids));
};

const clearGuestWishlistStorage = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(GUEST_WISHLIST_KEY);
};

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const router = useRouter();
  const { data: nextAuthSession, status } = useSession();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [lastOrder, setLastOrder] = useState<LastOrder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [emailPreview, setEmailPreview] = useState<{ subject: string; body: string } | null>(null);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const session: UserSession = {
    user: nextAuthSession?.user
      ? {
          id: nextAuthSession.user.id,
          name: nextAuthSession.user.name || '',
          email: nextAuthSession.user.email || '',
          image: nextAuthSession.user.image || undefined,
          role: nextAuthSession.user.role,
        }
      : null,
  };

  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);
  const toggleCartDrawer = useCallback(() => setCartDrawerOpen((prev) => !prev), []);

  const fetchAllProducts = async () => {
    try {
      const res = await fetch('/api/products?limit=100');
      if (res.ok) {
        const data = await res.json();
        const mapped: Product[] = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: parseFloat(p.price) || 0,
          rating: p.rating || 5,
          reviewCount: p.review_count || 0,
          imageUrl: p.image_url || '',
          backImageUrl: p.back_image_url || undefined,
          images: Array.isArray(p.images) ? p.images : undefined,
          category: p.category || 'Leather Goods',
          description: p.description || '',
          stock: p.stock ?? 0,
          material: p.material || '100% Real Lambskin',
        }));
        setAllProducts(mapped);
      }
    } catch (e) {
      console.error('Failed to fetch all products', e);
    }
  };

  const fetchCart = async () => {
    try {
      const res = await fetch('/api/cart');
      if (res.ok) {
        const data = await res.json();
        const mapped: CartItem[] = data.map((item: any) => ({
          id: item.id,
          productId: item.product_id,
          name: item.products.name,
          price: item.products.price,
          imageUrl: item.products.image_url,
          quantity: item.quantity,
          color: item.color || 'Espresso',
        }));
        setCart(mapped);
      }
    } catch (e) {
      console.error('Failed to fetch cart', e);
    }
  };

  const mergeGuestCartToServer = async () => {
    const guestItems = loadGuestCart();
    if (guestItems.length === 0) return;

    for (const item of guestItems) {
      try {
        await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: item.productId,
            quantity: item.quantity,
            color: item.color,
          }),
        });
      } catch (e) {
        console.error('Failed to merge guest cart item', e);
      }
    }
    clearGuestCartStorage();
  };

  const fetchWishlist = async () => {
    try {
      const res = await fetch('/api/wishlist');
      if (res.ok) {
        const ids = await res.json();
        setWishlist(ids);
      }
    } catch (e) {
      console.error('Failed to fetch wishlist', e);
    }
  };

  const mergeGuestWishlistToServer = async () => {
    const guestIds = loadGuestWishlist();
    if (guestIds.length === 0) return;

    for (const productId of guestIds) {
      try {
        await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId }),
        });
      } catch (e) {
        console.error('Failed to merge guest wishlist item', e);
      }
    }
    clearGuestWishlistStorage();
  };

  useEffect(() => {
    fetchAllProducts();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedRV = localStorage.getItem('recentlyViewed');
      if (savedRV) setRecentlyViewed(JSON.parse(savedRV));
      try {
        const savedOrder = sessionStorage.getItem('lastOrder');
        if (savedOrder) setLastOrder(JSON.parse(savedOrder));
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated') {
      Promise.all([mergeGuestCartToServer(), mergeGuestWishlistToServer()]).then(() => {
        fetchCart();
        fetchWishlist();
      });
    } else if (status === 'unauthenticated') {
      setCart(loadGuestCart());
      setWishlist(loadGuestWishlist());
    }
  }, [status]);

  useEffect(() => {
    if (status !== 'authenticated') {
      saveGuestCart(cart);
    }
  }, [cart, status]);

  useEffect(() => {
    if (status !== 'authenticated') {
      saveGuestWishlist(wishlist);
    }
  }, [wishlist, status]);

  const login = () => {
    console.warn('Manual login called. Use NextAuth signIn instead.');
  };

  const logout = () => {
    signOut({ callbackUrl: '/' });
  };

  const isProductInCart = (productId: string) => cart.some((item) => item.productId === productId);

  const addToCart = async (product: Product, quantity: number, color: string) => {
    if (status !== 'authenticated') {
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product.id && i.color === color);
        if (existing) {
          return prev.map((i) =>
            i.id === existing.id ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [
          ...prev,
          {
            id: `guest-${product.id}-${color}-${Date.now()}`,
            productId: product.id,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            quantity,
            color,
          },
        ];
      });
      openCartDrawer();
      toast.success(`${product.name} added to your bag`);
      return;
    }

    const tempId = `temp-${Date.now()}`;
    const optimisticItem: CartItem = {
      id: tempId,
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity,
      color,
    };
    setCart((prev) => [...prev, optimisticItem]);
    openCartDrawer();

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, quantity, color }),
      });
      if (res.ok) {
        await fetchCart();
        toast.success(`${product.name} added to your bag`);
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || 'Failed to add item to cart');
        setCart((prev) => prev.filter((i) => i.id !== tempId));
      }
    } catch (e) {
      console.error('Add to cart failed', e);
      toast.error( 'Failed to add item to cart. Please try again.');
      setCart((prev) => prev.filter((i) => i.id !== tempId));
    }
  };

  const toggleCart = (product: Product) => {
    if (isProductInCart(product.id)) {
      const item = cart.find((c) => c.productId === product.id);
      if (item) removeFromCart(item.id);
    } else {
      addToCart(product, 1, 'Espresso');
    }
  };

  const updateCartQuantity = async (id: string, delta: number) => {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    const newQuantity = Math.max(1, item.quantity + delta);

    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: newQuantity } : i)));

    if (status === 'authenticated' && !id.startsWith('guest-') && !id.startsWith('temp-')) {
      try {
        const res = await fetch('/api/cart', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, quantity: newQuantity }),
        });
        if (!res.ok) {
          const errorData = await res.json();
          toast.error( errorData.error || 'Failed to update quantity');
          fetchCart();
        }
      } catch (e) {
        console.error('Update quantity failed', e);
        toast.error( 'Failed to update quantity. Please try again.');
        fetchCart();
      }
    }
  };

  const removeFromCart = async (id: string) => {
    const prevCart = [...cart];
    setCart((prev) => prev.filter((i) => i.id !== id));

    if (status === 'authenticated' && !id.startsWith('guest-') && !id.startsWith('temp-')) {
      try {
        const res = await fetch(`/api/cart?id=${id}`, { method: 'DELETE' });
        if (!res.ok) {
          const errorData = await res.json();
          toast.error( errorData.error || 'Failed to remove item from cart');
          setCart(prevCart);
        } else {
          toast.success( 'Item removed from cart');
        }
      } catch (e) {
        console.error('Remove from cart failed', e);
        toast.error( 'Failed to remove item from cart. Please try again.');
        setCart(prevCart);
      }
    }
  };

  const clearCart = () => {
    setCart([]);
    clearGuestCartStorage();
  };

  const toggleWishlist = async (productId: string) => {
    const isAdded = !wishlist.includes(productId);
    setWishlist((prev) => (isAdded ? [...prev, productId] : prev.filter((id) => id !== productId)));

    if (status !== 'authenticated') {
      toast.success(isAdded ? 'Added to wishlist!' : 'Removed from wishlist');
      return;
    }

    try {
      const res = isAdded
        ? await fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId }),
          })
        : await fetch(`/api/wishlist?productId=${productId}`, { method: 'DELETE' });

      if (!res.ok) {
        const errorData = await res.json();
        toast.error( errorData.error || 'Failed to update wishlist');
        fetchWishlist();
      } else {
        toast.success( isAdded ? 'Added to wishlist!' : 'Removed from wishlist');
      }
    } catch (e) {
      console.error('Wishlist toggle failed', e);
      toast.error( 'Failed to update wishlist. Please try again.');
      fetchWishlist();
    }
  };

  const addToRecentlyViewed = (productId: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      const updated = [productId, ...filtered].slice(0, 4);
      localStorage.setItem('recentlyViewed', JSON.stringify(updated));
      return updated;
    });
  };

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
    localStorage.removeItem('recentlyViewed');
  };

  const triggerEmailNotification = async (type: 'order' | 'shipping', data: any) => {
    if (status !== 'authenticated') return;
    setIsEmailLoading(true);
    try {
      const res = await fetch('/api/ai/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data }),
      });
      if (res.ok) {
        const email = await res.json();
        setEmailPreview(email);
        toast.success('Email notification generated successfully');
      }
    } catch (e) {
      console.error('Email generation failed', e);
    } finally {
      setIsEmailLoading(false);
    }
  };

  const closeEmailPreview = () => setEmailPreview(null);

  const placeOrder = async (info: CheckoutInfo) => {
    if (isPlacingOrder) return;

    if (cart.length === 0) {
      toast.error( 'Your bag is empty');
      router.push('/shop');
      return;
    }

    setIsPlacingOrder(true);
    const total = cart.reduce((a, b) => a + b.price * b.quantity, 0);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            color: item.color,
          })),
          info,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        toast.error( errorData.error || 'Failed to place order');
        return;
      }

      const result = await res.json();
      toast.success( 'Order placed successfully!');
      const orderData: LastOrder = {
        orderId: result.orderId,
        orderNumber: result.orderNumber,
        items: [...cart],
        info,
      };
      setLastOrder(orderData);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('lastOrder', JSON.stringify(orderData));
      }
      setCart([]);
      clearGuestCartStorage();
      router.push('/confirmation');

      triggerEmailNotification('order', {
        customerName: info.fullName,
        items: orderData.items.map((i) => i.name),
        total: total.toFixed(2),
      });
    } catch (e) {
      console.error('Place order failed', e);
      toast.error( 'Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const isProductWishlisted = (productId: string) => wishlist.includes(productId);

  const getRecentlyViewedProducts = () =>
    recentlyViewed
      .map((id) => allProducts.find((p) => p.id === id))
      .filter((p): p is Product => p !== undefined);

  const getSearchResults = () => [];

  return (
    <StoreContext.Provider
      value={{
        session,
        cart,
        wishlist,
        recentlyViewed,
        lastOrder,
        searchQuery,
        emailPreview,
        isEmailLoading,
        isPlacingOrder,
        cartDrawerOpen,
        login,
        logout,
        toggleCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        toggleWishlist,
        addToRecentlyViewed,
        clearRecentlyViewed,
        setSearchQuery,
        triggerEmailNotification,
        closeEmailPreview,
        openCartDrawer,
        closeCartDrawer,
        toggleCartDrawer,
        isProductInCart,
        isProductWishlisted,
        getRecentlyViewedProducts,
        getSearchResults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
