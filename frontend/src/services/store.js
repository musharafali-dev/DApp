import { create } from 'zustand';

export const useStore = create((set) => ({
  // Wishlist State
  wishlist: JSON.parse(localStorage.getItem('dmarket_wishlist') || '[]'),
  addToWishlist: (product) => set((state) => {
    if (state.wishlist.some(p => p._id === product._id)) return state;
    const updated = [...state.wishlist, product];
    localStorage.setItem('dmarket_wishlist', JSON.stringify(updated));
    return { wishlist: updated };
  }),
  removeFromWishlist: (productId) => set((state) => {
    const updated = state.wishlist.filter(p => p._id !== productId);
    localStorage.setItem('dmarket_wishlist', JSON.stringify(updated));
    return { wishlist: updated };
  }),
  toggleWishlist: (product) => set((state) => {
    const exists = state.wishlist.some(p => p._id === product._id);
    const updated = exists 
      ? state.wishlist.filter(p => p._id !== product._id)
      : [...state.wishlist, product];
    localStorage.setItem('dmarket_wishlist', JSON.stringify(updated));
    return { wishlist: updated };
  }),

  // Comparison State (max 3 products)
  comparison: [],
  addToComparison: (product) => set((state) => {
    if (state.comparison.length >= 3) return state;
    if (state.comparison.some(p => p._id === product._id)) return state;
    return { comparison: [...state.comparison, product] };
  }),
  removeFromComparison: (productId) => set((state) => ({
    comparison: state.comparison.filter(p => p._id !== productId)
  })),
  clearComparison: () => set({ comparison: [] }),

  // Cart State (Persists in localStorage)
  cart: JSON.parse(localStorage.getItem('dmarket_cart') || '[]'),
  addToCart: (product, qty = 1) => set((state) => {
    const existing = state.cart.find(item => item.product._id === product._id);
    let updated;
    if (existing) {
      updated = state.cart.map(item => 
        item.product._id === product._id 
          ? { ...item, quantity: Math.min(item.quantity + qty, product.quantity || 1) } 
          : item
      );
    } else {
      updated = [...state.cart, { product, quantity: qty }];
    }
    localStorage.setItem('dmarket_cart', JSON.stringify(updated));
    return { cart: updated };
  }),
  removeFromCart: (productId) => set((state) => {
    const updated = state.cart.filter(item => item.product._id !== productId);
    localStorage.setItem('dmarket_cart', JSON.stringify(updated));
    return { cart: updated };
  }),
  updateCartQuantity: (productId, qty) => set((state) => {
    const updated = state.cart.map(item => 
      item.product._id === productId 
        ? { ...item, quantity: Math.max(1, Math.min(qty, item.product.quantity || 1)) } 
        : item
    );
    localStorage.setItem('dmarket_cart', JSON.stringify(updated));
    return { cart: updated };
  }),
  clearCart: () => set(() => {
    localStorage.removeItem('dmarket_cart');
    return { cart: [] };
  }),
  cartOpen: false,
  setCartOpen: (open) => set({ cartOpen: open }),


  // Notifications State
  notifications: [
    { id: 1, message: 'Welcome to DMarket! Connect your Web3 wallet to begin.', type: 'info', date: new Date(), read: false },
    { id: 2, message: 'DAO Proposal #12 has been passed: platform fees reduced by 0.5%.', type: 'success', date: new Date(Date.now() - 3600000), read: false }
  ],
  addNotification: (message, type = 'info') => set((state) => ({
    notifications: [
      { id: Date.now(), message, type, date: new Date(), read: false },
      ...state.notifications
    ]
  })),
  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, read: true }))
  })),
  clearNotifications: () => set({ notifications: [] })
}));
