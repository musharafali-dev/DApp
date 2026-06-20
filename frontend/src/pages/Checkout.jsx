import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../services/store';
import { useOrders } from '../hooks/useOrders';
import { useWallet } from '../hooks/useWallet';
import { ShoppingCart, Loader2, ShieldCheck, CreditCard, ArrowLeft } from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();
  const { isConnected } = useWallet();
  const { cart, clearCart } = useStore();
  const { createOrder } = useOrders();

  const [shipping, setShipping] = useState({
    name: '',
    address: '',
    city: '',
    postalCode: '',
    country: ''
  });
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-6">
        <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-500">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Your cart is empty</h2>
          <p className="text-slate-400 text-xs">Add items to the cart from the marketplace first.</p>
        </div>
        <Link to="/marketplace" className="inline-block bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs px-6 py-3 rounded-xl transition-colors uppercase tracking-wider">
          Browse Marketplace
        </Link>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const escrowFeeRate = 0.005; // 0.5%
  const escrowFee = subtotal * escrowFeeRate;
  const taxRate = 0.05; // 5%
  const tax = subtotal * taxRate;
  const total = subtotal + escrowFee + tax;

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!isConnected) {
      alert('Please connect your wallet first');
      return;
    }
    setCheckingOut(true);
    setCheckoutError('');

    try {
      // Loop over items, purchasing each one on the blockchain
      for (const item of cart) {
        await createOrder(item.product._id, item.quantity, item.product.price, shipping);
      }

      // Success, clear cart and redirect
      clearCart();
      alert('Checkout completed! Funds have been securely locked in escrow.');
      navigate('/orders');
    } catch (err) {
      console.error(err);
      setCheckoutError(err.message || 'Checkout failed. Please verify your MetaMask transaction.');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="space-y-8 py-4 relative bg-grid-mesh max-w-5xl mx-auto">
      {/* Back link */}
      <Link to="/marketplace" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors uppercase tracking-wider">
        <ArrowLeft className="w-4 h-4" />
        Back to Marketplace
      </Link>

      <div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Secure Checkout
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent mt-3">
          Finalize Escrow Checkout
        </h1>
      </div>

      {checkoutError && (
        <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/25 text-xs">
          {checkoutError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl space-y-6 h-fit">
          <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide border-b border-slate-900 pb-3">Shipping parameters</h3>
          <form onSubmit={handleCheckoutSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                required
                value={shipping.name}
                onChange={e => setShipping({ ...shipping, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-250 outline-none"
                placeholder="Vitalik Buterin"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Delivery Address</label>
              <input
                type="text"
                required
                value={shipping.address}
                onChange={e => setShipping({ ...shipping, address: e.target.value })}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-250 outline-none"
                placeholder="123 Web3 Street"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">City</label>
                <input
                  type="text"
                  required
                  value={shipping.city}
                  onChange={e => setShipping({ ...shipping, city: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-250 outline-none"
                  placeholder="Zug"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Postal Code</label>
                <input
                  type="text"
                  required
                  value={shipping.postalCode}
                  onChange={e => setShipping({ ...shipping, postalCode: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-250 outline-none"
                  placeholder="6300"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Country</label>
                <input
                  type="text"
                  required
                  value={shipping.country}
                  onChange={e => setShipping({ ...shipping, country: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-250 outline-none"
                  placeholder="Switzerland"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={checkingOut}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold py-4 rounded-xl text-xs uppercase tracking-widest transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10"
            >
              {checkingOut ? (
                <>
                  <Loader2 className="animate-spin w-4 h-4" />
                  <span>Settling On-Chain Escrow Lock...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Verify and Purchase ({total.toFixed(3)} ETH)</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Order items summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide border-b border-slate-900 pb-3">Order items</h3>
            <div className="divide-y divide-slate-900 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.product._id} className="py-3 flex justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-300">{item.product.name || item.product.title}</h4>
                    <span className="text-slate-500">{item.quantity} units x {item.product.price} ETH</span>
                  </div>
                  <span className="font-mono text-indigo-400 font-bold shrink-0">{(item.product.price * item.quantity).toFixed(3)} ETH</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 font-mono text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-slate-350">{subtotal.toFixed(4)} ETH</span>
            </div>
            <div className="flex justify-between">
              <span>Escrow Service Fee (0.5%)</span>
              <span className="text-slate-350">{escrowFee.toFixed(5)} ETH</span>
            </div>
            <div className="flex justify-between">
              <span>Simulated 5% VAT</span>
              <span className="text-slate-350">{tax.toFixed(5)} ETH</span>
            </div>
            <div className="flex justify-between text-sm font-bold border-t border-slate-900 pt-3">
              <span className="text-slate-200">TOTAL BILL</span>
              <span className="text-indigo-400 font-mono">{(subtotal + escrowFee + tax).toFixed(4)} ETH</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
