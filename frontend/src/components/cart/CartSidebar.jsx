import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../../services/store';
import { useWallet } from '../../hooks/useWallet';
import { X, Trash2, ShoppingCart, Plus, Minus, CreditCard } from 'lucide-react';

export default function CartSidebar() {
  const navigate = useNavigate();
  const { isConnected } = useWallet();
  const { cart, cartOpen, setCartOpen, removeFromCart, updateCartQuantity } = useStore();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const escrowFeeRate = 0.005; // 0.5% default
  const escrowFee = subtotal * escrowFeeRate;
  const simulatedTaxRate = 0.05; // 5%
  const simulatedTax = subtotal * simulatedTaxRate;
  const total = subtotal + escrowFee + simulatedTax;

  const handleCheckoutClick = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md transform transition-all duration-300 glass-panel border-l border-slate-800 flex flex-col justify-between h-full shadow-2xl">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-indigo-400" />
              <h2 className="font-bold text-sm uppercase tracking-wider text-slate-100">Shopping Cart</h2>
            </div>
            <button 
              onClick={() => setCartOpen(false)}
              className="text-slate-500 hover:text-slate-350 transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart items list */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-12 h-12 bg-slate-950 border border-slate-900 rounded-xl flex items-center justify-center text-slate-600">
                  <ShoppingCart className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Your shopping cart is empty.</p>
                  <button 
                    onClick={() => setCartOpen(false)}
                    className="text-indigo-400 text-xs hover:underline mt-1 font-bold"
                  >
                    Browse products
                  </button>
                </div>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product._id} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex gap-4 items-center">
                  {/* Thumbnail image */}
                  <div className="w-16 h-16 rounded-lg bg-slate-950 border border-slate-900 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.product.images && item.product.images.length > 0 ? (
                      <img 
                        src={`https://gateway.pinata.cloud/ipfs/${item.product.images[0].ipfsHash}`} 
                        alt={item.product.name || item.product.title} 
                        className="object-cover w-full h-full"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=400&q=80';
                        }}
                      />
                    ) : (
                      <ShoppingCart className="w-5 h-5 text-slate-800" />
                    )}
                  </div>

                  {/* Info details */}
                  <div className="flex-grow space-y-1">
                    <h4 className="font-bold text-xs text-slate-200 line-clamp-1">{item.product.name || item.product.title}</h4>
                    <span className="font-mono text-xs text-indigo-400 block">{item.product.price} ETH</span>
                    
                    {/* Quantity Selector */}
                    <div className="flex items-center gap-2 mt-2">
                      <button 
                        onClick={() => updateCartQuantity(item.product._id, item.quantity - 1)}
                        className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-mono font-bold text-slate-250 w-5 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateCartQuantity(item.product._id, item.quantity + 1)}
                        className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button 
                    onClick={() => removeFromCart(item.product._id)}
                    className="text-slate-500 hover:text-red-400 transition-colors p-2 self-start"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer totals */}
          {cart.length > 0 && (
            <div className="border-t border-slate-900 px-6 py-6 bg-slate-950/20 space-y-6">
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="text-slate-300">{subtotal.toFixed(4)} ETH</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Escrow Fee (0.5%)</span>
                  <span className="text-slate-300">{escrowFee.toFixed(5)} ETH</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Simulated Tax (5% VAT)</span>
                  <span className="text-slate-300">{simulatedTax.toFixed(5)} ETH</span>
                </div>
                <div className="flex justify-between text-sm font-bold border-t border-slate-900 pt-3">
                  <span className="text-slate-200 uppercase tracking-wide">Total Order Cost</span>
                  <span className="text-indigo-400">{total.toFixed(4)} ETH</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleCheckoutClick}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10"
                >
                  <CreditCard className="w-4 h-4" />
                  Proceed to Checkout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
