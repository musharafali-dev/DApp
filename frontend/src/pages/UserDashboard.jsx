import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../services/store';
import api from '../services/api';
import {
  ShoppingBag, Wallet, Bell, Heart, CreditCard, ChevronRight, CheckCircle2,
  Clock, ArrowUpRight, Check, Trash2, Award, Users, AlertCircle, Loader2
} from 'lucide-react';

export default function UserDashboard() {
  const { user } = useAuth();
  const { wishlist, removeFromWishlist } = useStore();

  const [orders, setOrders] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Orders placed by buyer
      const ordersRes = await api.get('/orders', { params: { role: 'buyer' } });
      setOrders(ordersRes.data.orders || []);

      // 2. Fetch User Ledger Transactions
      const txsRes = await api.get('/users/transactions');
      setTransactions(txsRes.data.transactions || []);

      // 3. Fetch Notifications from database
      const notifsRes = await api.get('/notifications');
      setNotifications(notifsRes.data.notifications || []);
    } catch (err) {
      console.error(err);
      setError('Failed to retrieve personal dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/all/read');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 glass-panel rounded-3xl space-y-6">
        <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-500">
          <AlertCircle className="w-8 h-8 text-indigo-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Authentication Required</h2>
          <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
            Please connect your wallet and sign in to view your dashboard.
          </p>
        </div>
      </div>
    );
  }

  // Calculate quick stats
  const totalSpent = orders
    .filter(o => ['confirmed', 'shipped', 'delivered', 'resolved'].includes(o.status))
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const activeOrders = orders.filter(o => ['confirmed', 'shipped', 'disputed'].includes(o.status));
  const unreadNotifsCount = notifications.filter(n => !n.read).length;

  // Order status visual timeline steps
  const getTimelineSteps = (status) => {
    const steps = [
      { key: 'created', label: 'Order Created' },
      { key: 'locked', label: 'Escrow Locked' },
      { key: 'shipped', label: 'Shipped' },
      { key: 'delivered', label: 'Delivered / Released' }
    ];

    let activeIndex = 0;
    if (status === 'confirmed') activeIndex = 1;
    if (status === 'shipped') activeIndex = 2;
    if (status === 'delivered' || status === 'resolved') activeIndex = 3;
    if (status === 'disputed') activeIndex = 2; // custom display

    return { steps, activeIndex };
  };

  return (
    <div className="space-y-8 py-4 relative bg-grid-mesh">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pb-6 border-b border-slate-900">
        <div>
          <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
            User Hub
          </h1>
          <p className="text-slate-400 text-xs mt-1">Track active orders, monitor transaction records, and inspect notifications.</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/marketplace"
            className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold px-5 py-3 rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5"
          >
            Browse Marketplace
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block">Total Spent</span>
            <div className="text-lg font-extrabold text-slate-155">{totalSpent.toFixed(3)} ETH</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block">Active Escrows</span>
            <div className="text-lg font-extrabold text-slate-155">{activeOrders.length} Pending</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block">Unread Alerts</span>
            <div className="text-lg font-extrabold text-slate-155">{unreadNotifsCount} Messages</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block">Referral Rewards</span>
            <div className="text-lg font-extrabold text-slate-155">250 MKT</div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="animate-spin h-8 w-8 text-indigo-400" />
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/25 text-red-400 p-4 rounded-xl text-xs">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Timeline & Orders */}
          <div className="xl:col-span-2 space-y-8">
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest border-b border-slate-900 pb-3">Active Order Timelines</h3>
              {orders.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">You have no purchases recorded.</div>
              ) : (
                <div className="space-y-8 divide-y divide-slate-900/50">
                  {orders.slice(0, 5).map((order, oIdx) => {
                    const { steps, activeIndex } = getTimelineSteps(order.status);
                    return (
                      <div key={order._id} className={`space-y-4 ${oIdx > 0 ? 'pt-6' : ''}`}>
                        <div className="flex justify-between items-center text-xs">
                          <div>
                            <span className="font-bold text-slate-200">
                              {order.product ? order.product.name : 'Unknown Product'}
                            </span>
                            <span className="text-slate-500 block text-[10px] font-mono mt-0.5">Order Blockchain ID: #{order.blockchainOrderId || 'Pending'}</span>
                          </div>
                          <Link to={`/orders/${order._id}`} className="text-indigo-400 hover:underline flex items-center font-bold text-[10px] uppercase">
                            Manage Order <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>

                        {/* Timeline UI */}
                        <div className="relative flex justify-between items-center max-w-lg mx-auto py-4">
                          {/* Connection line */}
                          <div className="absolute left-4 right-4 top-1/2 h-0.5 bg-slate-800 -translate-y-1/2 z-0" />
                          <div
                            className="absolute left-4 top-1/2 h-0.5 bg-indigo-500 -translate-y-1/2 z-0 transition-all duration-500"
                            style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
                          />

                          {steps.map((step, idx) => {
                            const isDone = idx <= activeIndex;
                            const isCurrent = idx === activeIndex;
                            return (
                              <div key={step.key} className="flex flex-col items-center relative z-10 space-y-1">
                                <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs transition-all duration-300 ${
                                  isDone 
                                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                                    : 'bg-slate-950 border-slate-800 text-slate-500'
                                }`}>
                                  {isDone && idx < activeIndex ? <Check className="w-4 h-4" /> : idx + 1}
                                </div>
                                <span className={`text-[9px] font-bold uppercase tracking-wider ${
                                  isCurrent ? 'text-indigo-400' : isDone ? 'text-slate-300' : 'text-slate-655'
                                }`}>
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Wallet Transaction Ledger */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest border-b border-slate-900 pb-3">Wallet Transaction Ledger</h3>
              {transactions.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">No local blockchain transactions synced yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="pb-3">Transaction Hash</th>
                        <th className="pb-3">Method Called</th>
                        <th className="pb-3">Gas Status</th>
                        <th className="pb-3 text-right">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 font-mono">
                      {transactions.slice(0, 10).map((tx) => (
                        <tr key={tx._id} className="hover:bg-slate-900/10">
                          <td className="py-4 font-bold text-slate-400">
                            <a href={`#`} className="hover:underline text-indigo-400">
                              {tx.hash.slice(0, 10)}...{tx.hash.slice(-8)}
                            </a>
                          </td>
                          <td className="py-4 text-slate-200">
                            <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-900 text-[10px]">
                              {tx.methodName || 'Unknown'}
                            </span>
                          </td>
                          <td className="py-4 text-slate-400">
                            <span className="text-emerald-400 flex items-center gap-1 text-[10px]">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Successful
                            </span>
                          </td>
                          <td className="py-4 text-right font-bold text-slate-300">
                            {tx.value ? `${ethers.formatEther(tx.value).slice(0, 6)} ETH` : '0 ETH'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Notifications & Wishlist */}
          <div className="space-y-8">
            {/* Notification Drawer */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest">In-App Notification Feed</h3>
                {unreadNotifsCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase">
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">No alerts received.</div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {notifications.slice(0, 8).map((notif) => (
                    <div
                      key={notif._id}
                      onClick={() => !notif.read && handleMarkRead(notif._id)}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        notif.read 
                          ? 'bg-slate-955/20 border-slate-950/40 opacity-60' 
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className={`font-bold ${
                          notif.type === 'success' ? 'text-emerald-400' :
                          notif.type === 'warning' ? 'text-amber-400' :
                          notif.type === 'error' ? 'text-red-400' : 'text-indigo-400'
                        }`}>
                          {notif.title}
                        </span>
                        {!notif.read && <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1 shrink-0" />}
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1 leading-normal">{notif.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Saved Wishlist */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-355 uppercase tracking-widest border-b border-slate-900 pb-3">My Saved Wishlist</h3>
              {wishlist.length === 0 ? (
                <div className="text-center py-8 text-slate-550 text-xs">No items saved to wishlist.</div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {wishlist.map((prod) => (
                    <div key={prod._id} className="bg-slate-950/40 border border-slate-900 p-3 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <h4 className="font-bold text-slate-200 line-clamp-1">{prod.title || prod.name}</h4>
                        <span className="text-[10px] text-indigo-400 font-mono mt-0.5 block">{prod.price} ETH</span>
                      </div>
                      <div className="flex gap-2">
                        <Link to={`/product/${prod._id}`} className="text-[10px] font-bold text-indigo-400 hover:underline">
                          View
                        </Link>
                        <button onClick={() => removeFromWishlist(prod._id)} className="text-red-500 hover:text-red-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
