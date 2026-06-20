import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../hooks/useOrders';
import {
  TrendingUp, Award, ShoppingBag, ShieldCheck, ListPlus, Edit, Eye, Plus, Send, X,
  ShieldAlert, Loader2, Star, CheckCircle, Clock, AlertTriangle, FileText
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid
} from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const { shipOrder } = useOrders();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [verificationRequest, setVerificationRequest] = useState(null);
  const [verificationDoc, setVerificationDoc] = useState('');
  const [applying, setApplying] = useState(false);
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
      // 1. Fetch products listed by this seller (all statuses)
      const prodRes = await api.get('/products', {
        params: { seller: user.walletAddress, status: 'all' }
      });
      setProducts(prodRes.data.products || []);

      // 2. Fetch orders placed for products owned by this seller
      const ordRes = await api.get('/orders', {
        params: { role: 'seller' }
      });
      setOrders(ordRes.data.orders || []);

      // 3. Fetch reviews received by this seller
      const reviewsRes = await api.get(`/reviews/seller/${user.walletAddress}`);
      setReviews(reviewsRes.data.reviews || []);

      // 4. Fetch verification application request status
      const verifyRes = await api.get('/users/verify/status');
      setVerificationRequest(verifyRes.data.request || null);
    } catch (err) {
      console.error(err);
      setError('Failed to load merchant hub data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleApplyVerification = async (e) => {
    e.preventDefault();
    if (!verificationDoc.trim()) return;
    setApplying(true);
    try {
      await api.post('/users/verify/apply', {
        documentUrls: [verificationDoc.trim()]
      });
      setVerificationDoc('');
      // Reload verification request status
      const verifyRes = await api.get('/users/verify/status');
      setVerificationRequest(verifyRes.data.request || null);
      alert('Verification application submitted successfully!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit application.');
    } finally {
      setApplying(false);
    }
  };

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

  // Calculate metrics
  const totalEarnings = orders
    .filter(o => o.status === 'delivered' || o.status === 'resolved')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const pendingEscrow = orders
    .filter(o => o.status === 'confirmed' || o.status === 'shipped')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const activeListingsCount = products.filter(p => p.status === 'approved' || p.status === 'featured').length;
  const totalSalesCount = orders.length;

  // Recharts product views vs units sold analytics data
  const productAnalyticsData = products.slice(0, 8).map(p => {
    const productOrders = orders.filter(o => o.product && o.product._id === p._id);
    const unitsSold = productOrders.reduce((sum, o) => sum + o.quantity, 0);
    return {
      name: p.name.slice(0, 15),
      Views: p.views || 0,
      Sales: unitsSold
    };
  });

  return (
    <div className="space-y-8 py-4 relative bg-grid-mesh">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pb-6 border-b border-slate-900">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
              Merchant Hub
            </h1>
            {user.isVerified ? (
              <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Seller
              </span>
            ) : (
              <span className="flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5" /> Unverified
              </span>
            )}
          </div>
          <p className="text-slate-400 text-xs mt-1">Manage listings, analyze sales conversion, and dispatch shipping details.</p>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block mb-2">Total Sales</span>
          <div className="text-2xl font-extrabold text-slate-100">{totalSalesCount} Orders</div>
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
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block mb-2">Approved Listings</span>
          <div className="text-2xl font-extrabold text-slate-100">{activeListingsCount} Active</div>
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
          {/* Main Sections */}
          <div className="xl:col-span-2 space-y-8">
            {/* Product Views vs Sales Chart */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest border-b border-slate-900 pb-3">Product Conversion (Views vs Sales)</h3>
              <div className="h-72">
                {productAnalyticsData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-500 text-xs">No analytics data available</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={productAnalyticsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#475569" fontSize={9} />
                      <YAxis stroke="#475569" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Bar dataKey="Views" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Sales" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Verification Application section if not verified */}
            {!user.isVerified && (
              <div className="glass-panel p-6 rounded-2xl border-amber-500/20 bg-amber-500/[0.02] space-y-4">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Apply for Seller Verification
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Apply for a verified seller badge to boost client trust and feature your products on the landing page catalog.
                </p>
                {verificationRequest ? (
                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-slate-400">Request status:</span>
                    <span className={`font-bold flex items-center gap-1 uppercase ${
                      verificationRequest.status === 'pending' ? 'text-amber-400' :
                      verificationRequest.status === 'approved' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {verificationRequest.status === 'pending' && <Clock className="w-4 h-4 animate-pulse" />}
                      {verificationRequest.status}
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleApplyVerification} className="flex gap-3">
                    <input
                      type="text"
                      required
                      value={verificationDoc}
                      onChange={e => setVerificationDoc(e.target.value)}
                      placeholder="IPFS hash of Identity or License document"
                      className="flex-grow bg-slate-950 border border-slate-900 focus:border-indigo-500 outline-none text-xs text-slate-200 px-4 py-3 rounded-xl"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-3 rounded-xl text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
                    >
                      {applying ? 'Submitting...' : 'Submit'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Sales Table */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest border-b border-slate-900 pb-3">Incoming Sales & Escrow</h3>
              {orders.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">No orders received.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="pb-3">Product</th>
                        <th className="pb-3">Buyer</th>
                        <th className="pb-3">Value</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {orders.map((order) => (
                        <tr key={order._id} className="hover:bg-slate-900/10">
                          <td className="py-4 font-bold text-slate-200">
                            {order.product ? order.product.title || order.product.name : 'Deleted Asset'}
                          </td>
                          <td className="py-4 font-mono text-slate-400">
                            {order.buyer.slice(0, 6)}...{order.buyer.slice(-4)}
                          </td>
                          <td className="py-4 font-bold text-indigo-400">{order.totalPrice} ETH</td>
                          <td className="py-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                              order.status === 'confirmed' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                              order.status === 'shipped' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                              order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              order.status === 'disputed' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                              'bg-slate-800 text-slate-400 border-slate-700'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-4 text-right flex justify-end gap-2">
                            <Link to={`/orders/${order._id}`} className="text-indigo-455 hover:underline font-bold text-[10px] uppercase">
                              Inspect
                            </Link>
                            {order.status === 'confirmed' && (
                              <button
                                onClick={() => setActiveShipOrder(order)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2 py-0.5 rounded text-[9px] uppercase"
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

          {/* Right Sidebar: My Listings & Reviews Feed */}
          <div className="space-y-8">
            {/* Reviews Feed */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest border-b border-slate-900 pb-3">Seller Feedback Feed</h3>
              {reviews.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">No reviews received yet.</div>
              ) : (
                <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="bg-slate-950/40 border border-slate-900 p-3 rounded-xl space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-mono text-slate-400">{rev.reviewer.slice(0, 6)}...{rev.reviewer.slice(-4)}</span>
                        <div className="flex items-center text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Inventory List */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest border-b border-slate-900 pb-3">My Listings & Stock</h3>
              {products.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">No products listed.</div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {products.map((prod) => (
                    <div key={prod._id} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex items-center justify-between text-xs">
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-200 line-clamp-1">{prod.name}</h4>
                        <div className="flex gap-2 text-[10px] font-semibold text-slate-500">
                          <span className="uppercase text-indigo-400">{prod.status}</span>
                          <span>&bull;</span>
                          <span>Qty: {prod.quantity}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-bold text-indigo-455 block">{prod.price} ETH</span>
                        <Link to={`/product/${prod._id}/edit`} className="text-[10px] font-bold text-slate-400 hover:underline">
                          Edit
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Shipment Modal */}
      {activeShipOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100">Confirm Shipment</h3>
                <p className="text-xs text-slate-500 mt-0.5">Commit shipping for order #{activeShipOrder.blockchainOrderId}.</p>
              </div>
              <button onClick={() => setActiveShipOrder(null)} className="text-slate-550 hover:text-slate-350">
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
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Courier Carrier</label>
                <input
                  type="text"
                  required
                  value={carrier}
                  onChange={e => setCarrier(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                  placeholder="DHL, Fedex, UPS"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tracking Number</label>
                <input
                  type="text"
                  required
                  value={trackingNumber}
                  onChange={e => setTrackingNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                  placeholder="1Z999AA10123456784"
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
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs uppercase disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {shippingLoading ? <Loader2 className="animate-spin w-4 h-4" /> : 'Settle Shipping'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
