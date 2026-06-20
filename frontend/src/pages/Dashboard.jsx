import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../hooks/useOrders';
import {
  TrendingUp, Award, ShoppingBag, ShieldCheck, ListPlus, Edit, Eye, Plus, Send, X, ShieldAlert, Loader2
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const { shipOrder } = useOrders();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ship order modal state
  const [activeShipOrder, setActiveShipOrder] = useState(null);
  const [carrier, setCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippingError, setShippingError] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(false);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch active products listed by the seller
      const prodRes = await api.get('/products', {
        params: { seller: user.walletAddress }
      });
      setProducts(prodRes.data.products || []);

      // 2. Fetch orders placed for products owned by this seller
      const ordRes = await api.get('/orders', {
        params: { role: 'seller' }
      });
      setOrders(ordRes.data.orders || []);
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleShipSubmit = async (e) => {
    e.preventDefault();
    if (!activeShipOrder) return;
    setShippingError(null);
    setShippingLoading(true);
    try {
      await shipOrder(activeShipOrder._id, {
        carrier,
        trackingNumber
      });
      setActiveShipOrder(null);
      setCarrier('');
      setTrackingNumber('');
      // Reload dashboard stats
      await loadDashboardData();
    } catch (err) {
      setShippingError(err.message || 'Failed to mark as shipped');
    } finally {
      setShippingLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 glass-panel rounded-3xl space-y-6">
        <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-500">
          <ShieldAlert className="w-8 h-8 text-indigo-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Seller Access Required</h2>
          <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
            Please connect your wallet and sign in to access the merchant hub.
          </p>
        </div>
      </div>
    );
  }

  // Calculate quick metrics
  const totalEarnings = orders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const pendingEscrow = orders
    .filter(o => o.status === 'confirmed' || o.status === 'shipped')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const activeListingsCount = products.filter(p => p.status === 'active').length;
  const totalSalesCount = orders.length;

  // Chart trends: map orders to dates
  const analyticsData = orders.map((o, idx) => ({
    name: `Order #${idx + 1}`,
    amount: o.totalPrice
  }));

  return (
    <div className="space-y-8 py-4 relative bg-grid-mesh">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pb-6 border-b border-slate-900">
        <div>
          <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
            Merchant Hub
          </h1>
          <p className="text-slate-400 text-xs mt-1">Manage listings, analyze sales data, and finalize escrow settlements.</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/create-product"
            className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold px-5 py-3 rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            List Product
          </Link>
          <Link
            to="/profile"
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-300 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Shop Profile
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block mb-2">Total Sales</span>
          <div className="text-2xl font-extrabold text-slate-100">{totalSalesCount}</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block mb-2">Earnings Settled</span>
          <div className="text-2xl font-extrabold text-emerald-400">{totalEarnings.toFixed(3)} ETH</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block mb-2">Escrow Locked</span>
          <div className="text-2xl font-extrabold text-indigo-400">{pendingEscrow.toFixed(3)} ETH</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block mb-2">Listings Active</span>
          <div className="text-2xl font-extrabold text-slate-100">{activeListingsCount}</div>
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
          {/* Main sections */}
          <div className="xl:col-span-2 space-y-8">
            {/* Sales Chart */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Revenue Analytics</h3>
              <div className="h-64">
                {analyticsData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-550 text-xs">No analytics data available</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsData}>
                      <XAxis dataKey="name" stroke="#475569" fontSize={10} />
                      <YAxis stroke="#475569" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                      <Area type="monotone" dataKey="amount" stroke="#6366f1" fillOpacity={0.1} fill="url(#colorSales)" />
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Incoming Orders */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Incoming Sales</h3>
              {orders.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">No sales requests received yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="pb-3">Product</th>
                        <th className="pb-3">Buyer Address</th>
                        <th className="pb-3">Total Cost</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Arbitrate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {orders.map((order) => (
                        <tr key={order._id} className="hover:bg-slate-900/10">
                          <td className="py-4 font-bold text-slate-200">
                            {order.product ? (
                              <Link to={`/product/${order.product._id}`} className="hover:underline">
                                {order.product.title}
                              </Link>
                            ) : (
                              <span className="text-slate-500">Deleted Listing</span>
                            )}
                          </td>
                          <td className="py-4 font-mono text-slate-400">
                            {order.buyer.slice(0, 6)}...{order.buyer.slice(-4)}
                          </td>
                          <td className="py-4 text-slate-300 font-bold">
                            {order.totalPrice} ETH
                          </td>
                          <td className="py-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                              order.status === 'confirmed' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                              order.status === 'shipped' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                              order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              order.status === 'disputed' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-4 text-right flex justify-end gap-2">
                            <Link
                              to={`/orders/${order._id}`}
                              className="text-indigo-400 hover:text-indigo-300 font-bold uppercase text-[10px]"
                            >
                              Inspect
                            </Link>
                            {order.status === 'confirmed' && (
                              <button
                                onClick={() => setActiveShipOrder(order)}
                                className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold px-2 py-0.5 rounded text-[10px] uppercase"
                              >
                                Ship
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar panel */}
          <div className="space-y-8">
            {/* Staking info */}
            <div className="glass-panel p-6 rounded-2xl border-slate-800 glow-indigo space-y-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Staking Status</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Locked Staking:</span>
                  <span className="font-bold text-slate-200">1,500 DMARKET</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Escrow Fee Discount:</span>
                  <span className="font-bold text-emerald-400">-40% (-0.4%)</span>
                </div>
              </div>
              <Link to="/rewards" className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 py-2.5 rounded-xl text-center text-xs font-bold text-slate-350 block transition-all">
                Manage Staking
              </Link>
            </div>

            {/* My Listings */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">My Listings</h3>
              {products.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">No products listed.</div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {products.map((product) => (
                    <div key={product._id} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-200 line-clamp-1">{product.title}</div>
                        <div className="text-[10px] text-slate-500 font-semibold">{product.category} &bull; Qty: {product.stock}</div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="text-xs font-bold text-indigo-400">{product.price} ETH</div>
                        <div className="flex gap-2 justify-end text-[10px]">
                          <Link to={`/product/${product._id}/edit`} className="text-slate-450 hover:text-slate-250 font-semibold">Edit</Link>
                          <Link to={`/product/${product._id}`} className="text-indigo-400 hover:text-indigo-300 font-semibold">View</Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Shipment Modal / Drawer */}
      {activeShipOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100">Ship Order</h3>
                <p className="text-xs text-slate-500 mt-0.5">Commit shipping for {activeShipOrder.product?.title}.</p>
              </div>
              <button onClick={() => setActiveShipOrder(null)} className="text-slate-500 hover:text-slate-350 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {shippingError && (
              <div className="bg-red-500/10 border border-red-500/25 text-red-400 p-3 rounded-lg text-xs">
                {shippingError}
              </div>
            )}

            <form onSubmit={handleShipSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Carrier</label>
                <input
                  type="text"
                  required
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  placeholder="e.g. DHL, Fedex, USPS"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Tracking ID</label>
                <input
                  type="text"
                  required
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded-lg px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  placeholder="e.g. 1Z999AA10123456784"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveShipOrder(null)}
                  className="flex-1 bg-slate-950 border border-slate-900 hover:border-slate-800 text-slate-300 font-bold py-3 rounded-xl text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={shippingLoading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-755 text-white font-bold py-3 rounded-xl text-xs uppercase transition-colors disabled:opacity-50"
                >
                  {shippingLoading ? 'Confirming...' : 'Confirm Shipment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
