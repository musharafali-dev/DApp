import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/admin';
import { useContract } from '../hooks/useContract';
import { ethers } from 'ethers';
import {
  Users, AlertCircle, ShoppingBag, ShieldAlert, Award, Activity, Search, CheckCircle, Trash2, RefreshCw
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';

export default function AdminDashboard() {
  const { user } = useAuth();
  const escrowContract = useContract('escrow');
  
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [flaggedReviews, setFlaggedReviews] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [systemHealth, setSystemHealth] = useState(null);
  const [resolvingId, setResolvingId] = useState(null);

  // Load Admin Stats & Data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const statsRes = await adminService.getStats();
      if (statsRes.success) {
        setStats(statsRes.stats);
        setTrends(statsRes.monthlyTrends);
      }

      const usersRes = await adminService.getUsers({ search: searchQuery });
      if (usersRes.success) {
        setUsersList(usersRes.users);
      }

      const disputesRes = await adminService.getDisputes();
      if (disputesRes.success) {
        setDisputes(disputesRes.disputes);
      }

      const reviewsRes = await adminService.getFlaggedReviews();
      if (reviewsRes.success) {
        setFlaggedReviews(reviewsRes.reviews);
      }

      const healthRes = await adminService.getSystemHealth();
      if (healthRes.success) {
        setSystemHealth(healthRes.health);
      }
    } catch (error) {
      console.error('Error loading admin dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [searchQuery]);

  const handleVerifySeller = async (walletAddress) => {
    try {
      const res = await adminService.verifySeller(walletAddress);
      if (res.success) {
        alert('Seller profile verified successfully on database.');
        loadAdminData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUserStatusUpdate = async (id, currentRoles) => {
    const newRole = currentRoles.includes('suspended') ? ['user'] : ['user', 'suspended'];
    try {
      const res = await adminService.updateUserStatus(id, { roles: newRole });
      if (res.success) {
        alert(`User suspension status updated.`);
        loadAdminData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleResolveOnChain = async (dispute) => {
    if (!escrowContract) {
      alert('Wallet not connected or Escrow contract instance not available');
      return;
    }
    const refundPct = prompt('Enter Buyer refund percentage (0 to 100):', '50');
    if (refundPct === null) return;
    const buyerPercent = parseFloat(refundPct);
    if (isNaN(buyerPercent) || buyerPercent < 0 || buyerPercent > 100) {
      alert('Invalid percentage');
      return;
    }

    setResolvingId(dispute._id);
    try {
      // Convert Eth prices back to Wei
      const totalWei = ethers.parseEther(dispute.totalPrice.toString());
      const buyerWei = (totalWei * BigInt(Math.floor(buyerPercent))) / 100n;
      const sellerWei = totalWei - buyerWei;

      // Call escrowContract.resolveDispute(escrowId, buyerAmount, sellerAmount)
      const tx = await escrowContract.resolveDispute(dispute.escrowId, buyerWei, sellerWei);
      await tx.wait();
      alert('On-chain dispute resolved successfully!');
      loadAdminData();
    } catch (error) {
      console.error(error);
      alert('Dispute resolution failed: ' + error.message);
    } finally {
      setResolvingId(null);
    }
  };

  const handleReviewAction = async (reviewId, action) => {
    try {
      const res = await adminService.handleFlaggedReview(reviewId, action);
      if (res.success) {
        alert(`Review flag action settled: ${action}`);
        loadAdminData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-8 py-4 relative bg-grid-mesh">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-widest">
            Security Clearance Level: Admin
          </span>
          <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent mt-2">
            Administration Suite
          </h1>
        </div>
        <button
          onClick={loadAdminData}
          className="self-start md:self-auto bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 p-3 rounded-xl transition-all duration-300 text-slate-300 flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Reload Data
        </button>
      </div>

      {/* Grid Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-900 pb-2">
        {['overview', 'users', 'disputes', 'reviews', 'system'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-250 ${
              activeTab === tab 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metrics Widgets */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass-panel p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Total Accounts</span>
                  <Users className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-2xl font-extrabold text-slate-100">{stats.totalUsers}</div>
              </div>
              <div className="glass-panel p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Total Revenue</span>
                  <Award className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-extrabold text-emerald-400">{stats.revenue} ETH</div>
              </div>
              <div className="glass-panel p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">In Escrow</span>
                  <ShoppingBag className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-2xl font-extrabold text-purple-400">{stats.escrowVolume} ETH</div>
              </div>
              <div className="glass-panel p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Active Disputes</span>
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                </div>
                <div className="text-2xl font-extrabold text-red-500">{stats.activeDisputes}</div>
              </div>
            </div>
          )}

          {/* Charts area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase">Monthly Revenue Volume (ETH)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends}>
                    <XAxis dataKey="month" stroke="#475569" fontSize={11} />
                    <YAxis stroke="#475569" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#6366f1" fillOpacity={0.15} fill="url(#colorRevenue)" />
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase">Monthly Orders settled</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trends}>
                    <XAxis dataKey="month" stroke="#475569" fontSize={11} />
                    <YAxis stroke="#475569" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                    <Bar dataKey="orders" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-4 bg-slate-950 px-4 py-3 rounded-xl border border-slate-900">
            <Search className="w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search by Wallet Address, Username, Email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-transparent w-full border-none focus:outline-none text-sm text-slate-250 placeholder-slate-550"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="pb-3">Username</th>
                  <th className="pb-3">Wallet Address</th>
                  <th className="pb-3">Verification</th>
                  <th className="pb-3">Roles</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {usersList.map((usr) => (
                  <tr key={usr._id} className="hover:bg-slate-900/10">
                    <td className="py-4 font-bold text-slate-200">{usr.username || 'Anonymous'}</td>
                    <td className="py-4 font-mono text-slate-400">{usr.walletAddress}</td>
                    <td className="py-4">
                      {usr.isVerified ? (
                        <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Verified</span>
                      ) : (
                        <button
                          onClick={() => handleVerifySeller(usr.walletAddress)}
                          className="text-[10px] uppercase font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 hover:bg-indigo-500/25 transition-colors"
                        >
                          Verify Account
                        </button>
                      )}
                    </td>
                    <td className="py-4">
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {usr.roles.join(', ')}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => handleUserStatusUpdate(usr._id, usr.roles)}
                        className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-xl border ${
                          usr.roles.includes('suspended') 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20' 
                            : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                        } transition-colors`}
                      >
                        {usr.roles.includes('suspended') ? 'Re-Activate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'disputes' && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <h3 className="text-base font-bold text-slate-200">Active Escrow Disputes</h3>
          {disputes.length === 0 ? (
            <p className="text-xs text-slate-400">There are no currently active disputes.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="pb-3">Order ID</th>
                    <th className="pb-3">Product</th>
                    <th className="pb-3">Escrow ID</th>
                    <th className="pb-3">Total Cost</th>
                    <th className="pb-3 text-right">Arbitrate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {disputes.map((dispute) => (
                    <tr key={dispute._id} className="hover:bg-slate-900/10">
                      <td className="py-4 font-mono font-bold text-slate-200">#ORD-{dispute._id.slice(-6)}</td>
                      <td className="py-4 text-slate-350">{dispute.product?.title || 'Unknown Asset'}</td>
                      <td className="py-4 font-mono text-slate-400">{dispute.escrowId}</td>
                      <td className="py-4 font-bold text-indigo-400">{dispute.totalPrice} ETH</td>
                      <td className="py-4 text-right">
                        <button
                          onClick={() => handleResolveOnChain(dispute)}
                          disabled={resolvingId === dispute._id}
                          className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold px-3 py-1.5 rounded-xl transition-colors text-[10px] uppercase tracking-wider"
                        >
                          {resolvingId === dispute._id ? 'Resolving...' : 'Arbitrate Settlement'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <h3 className="text-base font-bold text-slate-200">Flagged Customer Reviews</h3>
          {flaggedReviews.length === 0 ? (
            <p className="text-xs text-slate-400">Moderation queue empty. No flagged reviews reported.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="pb-3">Rating</th>
                    <th className="pb-3">Commentary</th>
                    <th className="pb-3 text-right">Moderation action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {flaggedReviews.map((rev) => (
                    <tr key={rev._id} className="hover:bg-slate-900/10">
                      <td className="py-4 text-amber-400 font-bold">{rev.rating} ★</td>
                      <td className="py-4 text-slate-300 max-w-sm">{rev.comment}</td>
                      <td className="py-4 text-right flex justify-end gap-2">
                        <button
                          onClick={() => handleReviewAction(rev._id, 'dismiss')}
                          className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25 px-2.5 py-1.5 rounded-xl transition-colors text-[10px] font-bold uppercase"
                        >
                          Dismiss Flag
                        </button>
                        <button
                          onClick={() => handleReviewAction(rev._id, 'delete')}
                          className="bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/25 px-2.5 py-1.5 rounded-xl transition-colors text-[10px] font-bold uppercase"
                        >
                          Delete Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'system' && systemHealth && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <h3 className="text-base font-bold text-slate-200">System Node Health Monitoring</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <span className="text-xs text-slate-400 uppercase font-semibold">Web Server Instance</span>
              <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full border ${
                systemHealth.server === 'healthy' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {systemHealth.server}
              </span>
            </div>
            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <span className="text-xs text-slate-400 uppercase font-semibold">MongoDB Database Connection</span>
              <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full border ${
                systemHealth.database === 'connected' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {systemHealth.database}
              </span>
            </div>
            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <span className="text-xs text-slate-400 uppercase font-semibold">Redis Server Socket</span>
              <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full border ${
                systemHealth.redis === 'connected' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {systemHealth.redis}
              </span>
            </div>
            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <span className="text-xs text-slate-400 uppercase font-semibold">Hardhat JSON-RPC Endpoint</span>
              <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full border ${
                systemHealth.blockchain === 'connected' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {systemHealth.blockchain}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
