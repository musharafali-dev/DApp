import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../hooks/useOrders';
import { ShoppingBag, Loader2, ArrowRight } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const { fetchOrders, loading } = useOrders();

  useEffect(() => {
    const loadOrders = async () => {
      const list = await fetchOrders();
      setOrders(list || []);
    };
    loadOrders();
  }, []);

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      confirmed: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      shipped: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      delivered: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      disputed: 'bg-red-500/10 text-red-400 border-red-500/20',
      resolved: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
      cancelled: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
      refunded: 'bg-orange-500/10 text-orange-400 border-orange-500/20'
    };

    return (
      <span className={`text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full border ${colors[status] || colors.pending} font-mono`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4 relative bg-grid-mesh">
      <div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Personal Ledger
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-100 uppercase tracking-wide mt-3">My Purchases</h2>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="animate-spin h-8 w-8 text-indigo-400" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-3xl space-y-6 max-w-md mx-auto">
          <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-500">
            <ShoppingBag className="w-8 h-8 text-slate-600" />
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-slate-200">No orders placed yet</h3>
            <p className="text-slate-400 text-xs max-w-xs mx-auto leading-relaxed">
              Explore listings on the marketplace and secure items with automated escrow.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="inline-block bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs px-6 py-3 rounded-xl transition-colors uppercase tracking-wider"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-700/80 transition-all duration-300"
            >
              <div className="space-y-3 flex-grow">
                <div className="flex items-center space-x-3">
                  <span className="text-[10px] text-slate-500 font-mono">Order ID: #{order.blockchainOrderId !== undefined ? order.blockchainOrderId : 'Pending'}</span>
                  {getStatusBadge(order.status)}
                </div>
                <h3 className="font-bold text-slate-250 text-base uppercase tracking-wide">{order.product?.name || order.product?.title || 'Unknown Asset'}</h3>
                
                <div className="flex space-x-6 text-[11px] text-slate-500 font-mono">
                  <p>Quantity: <span className="text-slate-350">{order.quantity}</span></p>
                  <p>Total: <span className="text-indigo-400 font-bold">{order.totalPrice} ETH</span></p>
                  <p>Date: <span className="text-slate-350">{new Date(order.createdAt).toLocaleDateString()}</span></p>
                </div>
              </div>

              <div className="flex items-center space-x-3 self-end md:self-center">
                <Link
                  to={`/orders/${order._id}`}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 text-slate-300 font-bold px-5 py-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5"
                >
                  Manage Order
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
