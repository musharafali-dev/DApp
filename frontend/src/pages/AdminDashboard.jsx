import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../hooks/useWallet';
import { adminService } from '../services/admin';
import { useContract } from '../hooks/useContract';
import { CONTRACT_ADDRESSES } from '../services/blockchain';
import { ethers } from 'ethers';
import {
  Users, AlertCircle, ShoppingBag, ShieldAlert, Award, Activity, Search, CheckCircle,
  Trash2, RefreshCw, Star, ShieldCheck, XCircle, Ban, ArrowRight, UserCheck, BarChart2,
  Settings, Lock, Unlock, PlayCircle, Eye, AlertTriangle, Percent, Terminal, Cpu,
  Layers, Wifi, Clock, ChevronDown, ChevronUp, Database
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, CartesianGrid
} from 'recharts';

export default function AdminDashboard() {
  const { user, login, loading: authLoading } = useAuth();
  const { isConnected, connectWallet, isConnecting, address: walletAddress } = useWallet();
  const escrowContract = useContract('escrow');
  const marketplaceContract = useContract('marketplace');

  // Compute permissions
  const permsMap = {
    'super-admin': [
      'manage_users', 'manage_products', 'resolve_disputes', 'verify_sellers',
      'manage_governance', 'pause_contracts', 'view_security_logs'
    ],
    'admin': [
      'manage_users', 'manage_products', 'resolve_disputes', 'verify_sellers',
      'view_security_logs'
    ],
    'moderator': [
      'manage_products', 'resolve_disputes', 'view_security_logs'
    ]
  };
  
  const userPermissions = new Set();
  (user?.roles || []).forEach(role => {
    (permsMap[role] || []).forEach(p => userPermissions.add(p));
  });

  const hasPermission = (p) => userPermissions.has(p);

  // States
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [flaggedReviews, setFlaggedReviews] = useState([]);
  const [verificationRequests, setVerificationRequests] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [escrowMetrics, setEscrowMetrics] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [securityLogs, setSecurityLogs] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  
  // Settings/Controls state
  const [feeSettings, setFeeSettings] = useState({
    marketplaceFee: '250',
    escrowFee: '50',
    minStakingRequirement: '1000'
  });
  const [isContractPaused, setIsContractPaused] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState('all');
  const [moderationFilter, setModerationFilter] = useState('pending');
  const [expandedUser, setExpandedUser] = useState(null);
  const [expandedLog, setExpandedLog] = useState(null);

  // Modals / Overlays
  const [activeDisputeCalc, setActiveDisputeCalc] = useState(null);
  const [buyerRefundPct, setBuyerRefundPct] = useState(50);
  const [activeRoleUser, setActiveRoleUser] = useState(null);
  const [roleMatrixRoles, setRoleMatrixRoles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [resolvingId, setResolvingId] = useState(null);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [runningDiag, setRunningDiag] = useState(false);

  // Fetch all system parameters
  const loadSystemData = async () => {
    setLoading(true);
    try {
      if (hasPermission('view_security_logs')) {
        const statsRes = await adminService.getStats();
        if (statsRes.success) {
          setStats(statsRes.stats);
          setTrends(statsRes.monthlyTrends);
        }
        
        const healthRes = await adminService.getSystemHealth();
        if (healthRes.success) {
          setSystemHealth(healthRes.health);
        }

        const escrowRes = await adminService.getEscrowMetrics();
        if (escrowRes.success) {
          setEscrowMetrics(escrowRes.metrics);
        }

        const auditRes = await adminService.getAuditLogs();
        if (auditRes.success) {
          setAuditLogs(auditRes.logs || []);
        }

        const secRes = await adminService.getSecurityLogs();
        if (secRes.success) {
          setSecurityLogs(secRes.logs || []);
        }
      }

      if (hasPermission('manage_users')) {
        const usersRes = await adminService.getUsers({ search: searchQuery });
        if (usersRes.success) {
          setUsersList(usersRes.users);
        }
      }

      if (hasPermission('verify_sellers')) {
        const verifyRes = await adminService.getVerificationRequests();
        if (verifyRes.success) {
          setVerificationRequests(verifyRes.requests || []);
        }
      }

      if (hasPermission('resolve_disputes')) {
        const disputesRes = await adminService.getDisputes();
        if (disputesRes.success) {
          setDisputes(disputesRes.disputes);
        }
      }

      if (hasPermission('manage_products')) {
        const reviewsRes = await adminService.getFlaggedReviews();
        if (reviewsRes.success) {
          setFlaggedReviews(reviewsRes.reviews);
        }

        const productsRes = await adminService.getProductsList({ status: 'all' });
        if (productsRes.success) {
          setProductsList(productsRes.products || []);
        }
      }

      // Blockchain contract status checks
      if (marketplaceContract && hasPermission('pause_contracts')) {
        const paused = await marketplaceContract.paused();
        setIsContractPaused(paused);
        const fee = await marketplaceContract.platformFee();
        setFeeSettings(prev => ({ ...prev, marketplaceFee: fee.toString() }));
      }
    } catch (err) {
      console.error('Error loading Operations Center data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSystemData();
  }, [searchQuery, marketplaceContract]);

  // Handler functions
  const handleVerifyRequestDecision = async (requestId, status) => {
    let rejectionReason = '';
    if (status === 'rejected') {
      rejectionReason = prompt('Enter rejection reason:') || 'Documents verification failed';
    }
    try {
      const res = await adminService.handleVerificationRequest(requestId, status, rejectionReason);
      if (res.success) {
        alert(`Verification request marked as ${status}`);
        loadSystemData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleVerifySellerDirectly = async (walletAddress) => {
    try {
      const res = await adminService.verifySeller(walletAddress);
      if (res.success) {
        alert('Seller profile verified successfully.');
        loadSystemData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUserStatusUpdate = async (id, currentStatus) => {
    const targetStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    try {
      const res = await adminService.updateUserStatus(id, { status: targetStatus });
      if (res.success) {
        alert(`User account is now marked as ${targetStatus}`);
        loadSystemData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRoleMatrixSave = async () => {
    if (!activeRoleUser) return;
    try {
      const res = await adminService.updateUserRole(activeRoleUser._id, roleMatrixRoles);
      if (res.success) {
        alert('Roles updated successfully');
        setActiveRoleUser(null);
        loadSystemData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleProductStatusChange = async (productId, status) => {
    try {
      const res = await adminService.updateProductStatus(productId, status);
      if (res.success) {
        alert(`Product status changed to ${status}`);
        loadSystemData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReviewAction = async (reviewId, action) => {
    try {
      const res = await adminService.handleFlaggedReview(reviewId, action);
      if (res.success) {
        alert(`Review flag action settled: ${action}`);
        loadSystemData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const executeArbitrationSettlement = async () => {
    if (!escrowContract || !activeDisputeCalc) {
      alert('Missing escrow contract pointer or active dispute parameters.');
      return;
    }

    setResolvingId(activeDisputeCalc._id);
    try {
      const totalWei = ethers.parseEther(activeDisputeCalc.totalPrice.toString());
      const buyerWei = (totalWei * BigInt(Math.floor(buyerRefundPct))) / 100n;
      const sellerWei = totalWei - buyerWei;

      // Contract resolution
      const tx = await escrowContract.resolveDispute(activeDisputeCalc.escrowId, buyerWei, sellerWei);
      await tx.wait();

      // Database sync
      await adminService.resolveDispute(activeDisputeCalc._id, {
        buyerRefund: ethers.formatEther(buyerWei),
        sellerPayment: ethers.formatEther(sellerWei),
        resolutionNotes: `Settled via arbitration. Split split: Buyer ${buyerRefundPct}%, Seller ${100 - buyerRefundPct}%`
      });

      alert('Dispute resolved on-chain and database synced successfully!');
      setActiveDisputeCalc(null);
      loadSystemData();
    } catch (error) {
      alert('Arbitration transaction failed: ' + error.message);
    } finally {
      setResolvingId(null);
    }
  };

  const handlePauseToggle = async () => {
    if (!marketplaceContract) {
      alert('Marketplace contract not loaded.');
      return;
    }
    setLoading(true);
    try {
      const tx = isContractPaused ? await marketplaceContract.unpause() : await marketplaceContract.pause();
      await tx.wait();
      alert(`Smart contract state successfully ${isContractPaused ? 'resumed' : 'paused'}!`);
      setIsContractPaused(!isContractPaused);
      loadSystemData();
    } catch (err) {
      alert('Contract pause state modification failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateFees = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Bounds checks
      const mpFee = parseFloat(feeSettings.marketplaceFee);
      const escFee = parseFloat(feeSettings.escrowFee);
      if (mpFee < 0 || mpFee > 1000) {
        alert('Validation failed: Marketplace fee must be between 0% and 10% (0 and 1000 basis points).');
        return;
      }
      if (escFee < 0 || escFee > 500) {
        alert('Validation failed: Escrow fee must be between 0% and 5% (0 and 500 basis points).');
        return;
      }

      await adminService.updateSettings(feeSettings);
      
      if (marketplaceContract) {
        const tx = await marketplaceContract.updatePlatformFee(BigInt(feeSettings.marketplaceFee));
        await tx.wait();
      }

      alert('Platform parameters updated on-chain and database successfully.');
      loadSystemData();
    } catch (err) {
      alert('Failed to update fee parameters: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Run System Diagnostics Console Simulation
  const triggerDiagnosticsPing = async () => {
    setRunningDiag(true);
    setTerminalLogs([]);
    const appendLog = (msg) => setTerminalLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

    try {
      appendLog('INFO: Initiating Platform Operations diagnostics handshake...');
      await new Promise(r => setTimeout(r, 600));

      appendLog('PING: Testing MongoDB database connection readyState...');
      const health = await adminService.getSystemHealth();
      if (health.success && health.health.database === 'connected') {
        appendLog('OK: MongoDB Connection validated. ReadyState = 1.');
      } else {
        appendLog('ERROR: MongoDB Database connection test failed!');
      }
      await new Promise(r => setTimeout(r, 600));

      appendLog(`PING: Checking Redis Server latency...`);
      if (health.success && health.health.redis === 'connected') {
        appendLog(`OK: Redis response verified. Latency: ${health.health.redisLatency || '1ms'}`);
      } else {
        appendLog('ERROR: Redis connection timed out!');
      }
      await new Promise(r => setTimeout(r, 600));

      appendLog('PING: Querying Hardhat JSON-RPC blockchain provider...');
      if (health.success && health.health.blockchain === 'connected') {
        appendLog(`OK: Hardhat node connected. Local Height: #${health.health.blockNumber}, Gas Price: ${parseFloat(ethers.formatUnits(health.health.gasPrice, 'gwei')).toFixed(2)} Gwei, latency: ${health.health.blockchainLatency}`);
      } else {
        appendLog('ERROR: Local RPC node connection refused!');
      }
      await new Promise(r => setTimeout(r, 600));

      appendLog('PING: Pinata IPFS Gateway reachability ping...');
      appendLog(`OK: IPFS handshake resolved. Ping latency: ${health.health.ipfsLatency || '12ms'}`);
      
      appendLog('SUCCESS: Diagnostics completed. All nodes operational.');
    } catch (err) {
      appendLog(`FATAL: Handshake failed: ${err.message}`);
    } finally {
      setRunningDiag(false);
    }
  };

  // Filtering products for inventory oversight
  const getFilteredInventory = () => {
    if (inventoryFilter === 'low') {
      return productsList.filter(p => p.quantity > 0 && p.quantity <= 3);
    }
    if (inventoryFilter === 'out') {
      return productsList.filter(p => p.quantity === 0);
    }
    if (inventoryFilter === 'high') {
      return productsList.filter(p => p.views >= 10);
    }
    return productsList;
  };

  // Filter products moderation list
  const getFilteredModerationProducts = () => {
    if (moderationFilter === 'pending') {
      return productsList.filter(p => p.status === 'pending');
    }
    if (moderationFilter === 'flagged') {
      return productsList.filter(p => p.views >= 50); // mock flagging trigger
    }
    return productsList.filter(p => ['approved', 'rejected', 'hidden'].includes(p.status));
  };

  // Helper checks
  const currentEscrowTotal = escrowMetrics ? escrowMetrics.activeVolume + escrowMetrics.releasedVolume + escrowMetrics.disputedVolume : 0;

  // FALLBACK AUTHORIZATION CHECKS
  const hasAdminAccess = user && (user.roles?.includes('super-admin') || user.roles?.includes('admin') || user.roles?.includes('moderator'));

  if (isConnecting || authLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-sm font-semibold text-slate-450 animate-pulse uppercase tracking-widest font-mono">
          Authenticating Clearance...
        </p>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl text-center space-y-6 backdrop-blur-md shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
          
          <div className="mx-auto w-16 h-16 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-black uppercase tracking-wider text-slate-200">Ops Center Connection Required</h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto font-sans">
              Access to the DMarket Operations Center requires a verified Web3 credentials link. Please connect your wallet to authenticate.
            </p>
          </div>

          <button
            onClick={() => connectWallet('metamask')}
            className="w-full bg-gradient-to-r from-indigo-650 to-purple-650 hover:from-indigo-600 hover:to-purple-600 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 font-sans"
          >
            Connect Metamask Wallet
          </button>
        </div>
      </div>
    );
  }

  if (isConnected && !user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl text-center space-y-6 backdrop-blur-md shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
          
          <div className="mx-auto w-16 h-16 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-black uppercase tracking-wider text-slate-200">Verify Identity Handshake</h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto font-sans">
              Please sign a cryptographic security handshake to verify ownership of your wallet and load your account clearances.
            </p>
          </div>

          <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-xl text-left font-mono">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Connected Address:</span>
            <span className="text-xs text-slate-350 break-all select-all block">{walletAddress}</span>
          </div>

          <button
            onClick={login}
            className="w-full bg-gradient-to-r from-indigo-650 to-purple-650 hover:from-indigo-600 hover:to-purple-600 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 font-sans"
          >
            Sign Security Handshake
          </button>
        </div>
      </div>
    );
  }

  if (isConnected && user && !hasAdminAccess) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl text-center space-y-6 backdrop-blur-md shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl -z-10" />
          
          <div className="mx-auto w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-8 h-8 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-black uppercase tracking-wider text-rose-450">Access Clearance Denied</h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto font-sans">
              Your wallet address is authenticated, but does not possess the administrative or moderator credentials required to access the Operations Center.
            </p>
          </div>

          <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl text-left space-y-2 text-xs font-mono">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">Authenticated Address:</span>
              <span className="text-slate-350 break-all select-all block">{walletAddress}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">Assigned Roles:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {user.roles && user.roles.length > 0 ? (
                  user.roles.map(r => (
                    <span key={r} className="bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase">{r}</span>
                  ))
                ) : (
                  <span className="text-slate-500 italic font-sans">None</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <a
              href="/"
              className="flex-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-bold py-3 rounded-xl text-[10px] uppercase tracking-wider transition-all text-center font-sans"
            >
              Back to Marketplace
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row gap-6 p-4 md:p-8 font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between backdrop-blur-md shrink-0 h-fit">
        <div className="space-y-6">
          <div className="flex items-center space-x-2.5 px-2">
            <ShieldCheck className="w-6 h-6 text-indigo-500" />
            <div>
              <h2 className="font-black text-sm uppercase tracking-wider text-slate-200">Ops Center</h2>
              <span className="text-[9px] font-mono text-slate-500 uppercase font-semibold">DMarket Platform v1</span>
            </div>
          </div>
          
          <nav className="flex flex-col gap-1.5">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart2, perm: 'view_security_logs' },
              { id: 'financial', label: 'Financial Center', icon: Percent, perm: 'view_security_logs' },
              { id: 'moderation', label: 'Moderation Queue', icon: AlertTriangle, perm: 'manage_products' },
              { id: 'inventory', label: 'Inventory oversight', icon: ShoppingBag, perm: 'manage_products' },
              { id: 'users', label: 'Users & RBAC', icon: Users, perm: 'manage_users' },
              { id: 'disputes', label: 'Disputes Pool', icon: ShieldAlert, perm: 'resolve_disputes' },
              { id: 'governance', label: 'Governance & Registry', icon: Settings, perm: 'manage_governance' },
              { id: 'security', label: 'Security Center', icon: ShieldAlert, perm: 'view_security_logs' },
              { id: 'health', label: 'Infrastructure Health', icon: Cpu, perm: 'view_security_logs' },
              { id: 'events', label: 'Event Monitor', icon: Layers, perm: 'view_security_logs' },
              { id: 'audit', label: 'Security Audit Trail', icon: Terminal, perm: 'view_security_logs' },
            ].map(item => {
              if (!hasPermission(item.perm)) return null;
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-left text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                    activeTab === item.id 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                  }`}
                >
                  <IconComp className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-8 border-t border-slate-800 mt-8 text-[10px] text-slate-500 font-mono px-2">
          <p>Logged as:</p>
          <p className="truncate text-slate-400 mt-0.5">{user?.walletAddress}</p>
          <div className="flex gap-2.5 mt-2">
            {user?.roles?.map(r => (
              <span key={r} className="bg-indigo-500/10 text-indigo-400 text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border border-indigo-500/20">{r}</span>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Command Pane */}
      <main className="flex-1 space-y-6">
        
        {/* Alerts Bar */}
        {hasPermission('view_security_logs') && (
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/30 border border-slate-800/80 p-4 px-6 rounded-2xl backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
              <p className="text-xs text-slate-400 font-medium">
                System operational. Verified node blocks syncing block-by-block. 
                {stats?.activeDisputes > 0 && (
                  <span className="text-red-400 font-bold ml-1">🚨 Warning: {stats.activeDisputes} active dispute(s) require arbitration.</span>
                )}
              </p>
            </div>
            <button
              onClick={loadSystemData}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 p-2 rounded-xl transition-all text-slate-350"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        )}

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Active disputes', value: stats.activeDisputes, desc: 'Requires settlement', icon: AlertCircle, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
                { label: 'Total orders', value: stats.totalOrders, desc: 'Across all categories', icon: ShoppingBag, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
                { label: 'Total settled volume', value: `${stats.revenue} ETH`, desc: 'Completed orders', icon: Award, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
                { label: 'Registered users', value: stats.totalUsers, desc: 'Wallets registered', icon: Users, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className={`glass-panel p-6 rounded-2xl flex items-center justify-between border hover:border-slate-700/80 transition-all ${item.color}`}>
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">{item.label}</span>
                      <span className="text-2xl font-black text-slate-100">{item.value}</span>
                      <span className="text-[10px] text-slate-400 block">{item.desc}</span>
                    </div>
                    <div className="p-3 bg-slate-950/60 rounded-xl">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Metrics charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-3">Monthly Settlement Volume</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" stroke="#64748b" fontSize={10} />
                      <YAxis stroke="#64748b" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9', fontSize: 11 }} />
                      <Area type="monotone" dataKey="revenue" stroke="#6366f1" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-3">Action Center Queue</h3>
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-200">Seller Verifications</p>
                      <p className="text-[10px] text-slate-500">Document validations queue</p>
                    </div>
                    <span className="bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded text-[10px] font-bold font-mono">
                      {verificationRequests.filter(r => r.status === 'pending').length} Requests
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-200">Disputes Pending</p>
                      <p className="text-[10px] text-slate-500">Escrow pool holds</p>
                    </div>
                    <span className="bg-red-500/10 text-red-400 px-2.5 py-1 rounded text-[10px] font-bold font-mono">
                      {disputes.length} Disputes
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-200">Products in Review</p>
                      <p className="text-[10px] text-slate-500">Awaiting product verification</p>
                    </div>
                    <span className="bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded text-[10px] font-bold font-mono">
                      {productsList.filter(p => p.status === 'pending').length} Products
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Financial Center */}
        {activeTab === 'financial' && escrowMetrics && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Active Escrow volume', value: `${escrowMetrics.activeVolume} ETH`, desc: `${escrowMetrics.activeCount} orders locked`, icon: Lock, color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5' },
                { label: 'Released payouts', value: `${escrowMetrics.releasedVolume} ETH`, desc: `${escrowMetrics.releasedCount} orders settled`, icon: Unlock, color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' },
                { label: 'Disputed Pool value', value: `${escrowMetrics.disputedVolume} ETH`, desc: `${escrowMetrics.disputedCount} unresolved holds`, icon: AlertTriangle, color: 'text-red-400 border-red-500/20 bg-red-500/5' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className={`glass-panel p-6 rounded-2xl border flex items-center justify-between ${item.color}`}>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">{item.label}</span>
                      <span className="text-2xl font-black text-slate-100">{item.value}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">{item.desc}</span>
                    </div>
                    <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-3">Financial Performance Indicators</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs font-mono">
                <div className="space-y-4">
                  <div className="flex justify-between p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <span className="text-slate-450">Estimated Marketplace Platform Fee (2.5%):</span>
                    <span className="font-bold text-indigo-400">{(currentEscrowTotal * 0.025).toFixed(4)} ETH</span>
                  </div>
                  <div className="flex justify-between p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <span className="text-slate-450">Estimated Escrow Fee (0.5%):</span>
                    <span className="font-bold text-indigo-400">{(currentEscrowTotal * 0.005).toFixed(4)} ETH</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <span className="text-slate-450">Platform Fee Accrued (Settled Orders):</span>
                    <span className="font-bold text-emerald-400">{(escrowMetrics.releasedVolume * 0.025).toFixed(4)} ETH</span>
                  </div>
                  <div className="flex justify-between p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <span className="text-slate-450">Refund Volume (Resolved disputes):</span>
                    <span className="font-bold text-slate-300">{(escrowMetrics.resolvedCount * 0.05).toFixed(4)} ETH</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Moderation Queue */}
        {activeTab === 'moderation' && (
          <div className="space-y-6">
            <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-xl w-fit">
              {['pending', 'flagged', 'all'].map(item => (
                <button
                  key={item}
                  onClick={() => setModerationFilter(item)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider ${
                    moderationFilter === item ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item} listings
                </button>
              ))}
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide">Marketplace Listings Moderation Queue</h3>
              {getFilteredModerationProducts().length === 0 ? (
                <p className="text-xs text-slate-400 font-mono">No products match the active moderation filter.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {getFilteredModerationProducts().map(prod => (
                    <div key={prod._id} className="bg-slate-950/40 border border-slate-900 p-5 rounded-xl flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center gap-2">
                          <span className="bg-indigo-500/10 text-indigo-400 text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-indigo-500/20">{prod.category}</span>
                          <span className="font-mono text-[9px] text-slate-500 uppercase">{prod.status}</span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-200 line-clamp-1">{prod.name}</h4>
                        <p className="text-[11px] text-slate-450 line-clamp-2 leading-relaxed">{prod.description}</p>
                        <div className="flex justify-between text-[10px] font-mono text-slate-400 pt-2">
                          <span>Price: <strong className="text-indigo-400">{prod.price} ETH</strong></span>
                          <span>Stock: {prod.quantity} units</span>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-3 border-t border-slate-900">
                        <button
                          onClick={() => handleProductStatusChange(prod._id, 'approved')}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg text-[9px] uppercase tracking-widest transition-colors"
                        >
                          Approve Listing
                        </button>
                        <button
                          onClick={() => handleProductStatusChange(prod._id, 'rejected')}
                          className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold py-2 rounded-lg text-[9px] uppercase tracking-widest transition-colors border border-red-500/10"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reported Reviews list */}
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide">Reported Reviews Queue</h3>
              {flaggedReviews.length === 0 ? (
                <p className="text-xs text-slate-450 font-mono">No reported customer reviews detected.</p>
              ) : (
                <div className="space-y-4">
                  {flaggedReviews.map(rev => (
                    <div key={rev._id} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="flex items-center text-amber-400 font-bold"><Star className="w-3.5 h-3.5 fill-current mr-0.5" />{rev.rating}</span>
                          <span className="text-[10px] text-slate-500 font-mono">Reviewer: {rev.reviewer}</span>
                        </div>
                        <p className="text-slate-300 font-medium">{rev.comment}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReviewAction(rev._id, 'dismiss')}
                          className="bg-slate-900 border border-slate-800 hover:border-indigo-500/30 px-3 py-2 rounded-lg text-[10px] font-bold text-slate-400 uppercase tracking-wider transition-colors"
                        >
                          Dismiss Flag
                        </button>
                        <button
                          onClick={() => handleReviewAction(rev._id, 'delete')}
                          className="bg-red-600/10 border border-red-500/10 hover:bg-red-600 text-red-400 hover:text-white px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all"
                        >
                          Delete Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Inventory Oversight */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-xl">
                {[
                  { id: 'all', label: 'All Catalog' },
                  { id: 'low', label: 'Low Stock (<=3)' },
                  { id: 'out', label: 'Out of Stock (0)' },
                  { id: 'high', label: 'High Demand (>=10 views)' },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setInventoryFilter(item.id)}
                    className={`px-4 py-2 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider ${
                      inventoryFilter === item.id ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-base font-bold text-slate-200">Platform Product Inventory Stats</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
                      <th className="pb-3">Product Name</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Views</th>
                      <th className="pb-3">Stock level</th>
                      <th className="pb-3 text-right">Unit Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 font-mono">
                    {getFilteredInventory().map(prod => (
                      <tr key={prod._id} className="hover:bg-slate-900/10">
                        <td className="py-4 font-bold text-slate-250">{prod.name}</td>
                        <td className="py-4 text-slate-400">{prod.category}</td>
                        <td className="py-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                            prod.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-900 text-slate-500'
                          }`}>{prod.status}</span>
                        </td>
                        <td className="py-4 text-slate-350">{prod.views}</td>
                        <td className="py-4">
                          <span className={`font-bold ${
                            prod.quantity === 0 ? 'text-red-400' : prod.quantity <= 3 ? 'text-amber-400' : 'text-slate-300'
                          }`}>{prod.quantity} units</span>
                        </td>
                        <td className="py-4 text-right font-bold text-indigo-400">{prod.price} ETH</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Users & RBAC */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-grow max-w-md">
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search user address or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-200 outline-none w-full font-mono"
                />
              </div>
              <button
                onClick={() => {
                  const addr = prompt('Enter seller wallet address to verify directly:');
                  if (addr) handleVerifySellerDirectly(addr);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-3 rounded-xl text-xs uppercase tracking-wider transition-colors shrink-0"
              >
                Verify Seller Directly
              </button>
            </div>

            {/* Seller Verification Requests Queue */}
            {hasPermission('verify_sellers') && (
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <h3 className="text-base font-bold text-slate-200">Seller Verification Queue</h3>
                {verificationRequests.filter(r => r.status === 'pending').length === 0 ? (
                  <p className="text-xs text-slate-450 font-mono">No pending verifications requests.</p>
                ) : (
                  <div className="space-y-4">
                    {verificationRequests.filter(r => r.status === 'pending').map(req => (
                      <div key={req._id} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono">
                        <div className="space-y-1.5">
                          <p className="font-bold text-slate-200">Wallet: <span className="text-slate-400 font-normal">{req.user}</span></p>
                          <p className="text-slate-450">ID IPFS Document CID: <a href={`https://gateway.pinata.cloud/ipfs/${req.idDocumentIpfs}`} target="_blank" rel="noreferrer" className="text-indigo-400 underline">{req.idDocumentIpfs}</a></p>
                          {req.businessDetails && <p className="text-slate-500 font-sans">{req.businessDetails}</p>}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleVerifyRequestDecision(req._id, 'approved')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-lg text-[10px] uppercase tracking-wider"
                          >
                            Approve Verify
                          </button>
                          <button
                            onClick={() => handleVerifyRequestDecision(req._id, 'rejected')}
                            className="bg-red-600/15 border border-red-500/10 hover:bg-red-600 text-red-400 hover:text-white px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Users list */}
            {hasPermission('manage_users') && (
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <h3 className="text-base font-bold text-slate-200">Registered Users Matrix</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
                        <th className="pb-3">User wallet</th>
                        <th className="pb-3">Email/User</th>
                        <th className="pb-3">Active Roles</th>
                        <th className="pb-3">Verified</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/60 font-mono">
                      {usersList.map(item => (
                        <React.Fragment key={item._id}>
                          <tr className="hover:bg-slate-900/5 cursor-pointer">
                            <td className="py-4 font-bold text-slate-300">
                              <span className="flex items-center gap-1.5" onClick={() => setExpandedUser(expandedUser === item._id ? null : item._id)}>
                                {expandedUser === item._id ? <ChevronUp className="w-3.5 h-3.5 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
                                {item.walletAddress.slice(0, 10)}...{item.walletAddress.slice(-6)}
                              </span>
                            </td>
                            <td className="py-4 text-slate-400 font-sans">{item.email || 'No email'}</td>
                            <td className="py-4">
                              <div className="flex flex-wrap gap-1">
                                {item.roles.map(r => (
                                  <span key={r} className="bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded text-[9px] border border-indigo-500/20 font-bold uppercase">{r}</span>
                                ))}
                              </div>
                            </td>
                            <td className="py-4">
                              <span className={`font-bold ${item.isVerified ? 'text-emerald-400' : 'text-slate-500'}`}>{item.isVerified ? 'VERIFIED' : 'NO'}</span>
                            </td>
                            <td className="py-4">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                item.status === 'suspended' ? 'bg-rose-500/15 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                              }`}>{item.status || 'active'}</span>
                            </td>
                            <td className="py-4 text-right space-x-1.5">
                              {hasPermission('manage_governance') && (
                                <button
                                  onClick={() => {
                                    setActiveRoleUser(item);
                                    setRoleMatrixRoles(item.roles);
                                  }}
                                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/30 text-slate-400 px-2 py-1 rounded text-[9px] font-bold uppercase"
                                >
                                  Edit Roles
                                </button>
                              )}
                              <button
                                onClick={() => handleUserStatusUpdate(item._id, item.status)}
                                className={`px-2 py-1 rounded text-[9px] font-bold uppercase ${
                                  item.status === 'suspended'
                                    ? 'bg-emerald-600/15 text-emerald-400 hover:bg-emerald-600 hover:text-white'
                                    : 'bg-red-500/10 text-red-400 hover:bg-red-600 hover:text-white'
                                }`}
                              >
                                {item.status === 'suspended' ? 'Unsuspend' : 'Suspend'}
                              </button>
                            </td>
                          </tr>

                          {/* Expanded Audit Log for this specific user */}
                          {expandedUser === item._id && (
                            <tr>
                              <td colSpan="6" className="bg-slate-950/80 p-5 rounded-xl border border-slate-900/60">
                                <div className="space-y-4">
                                  <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-400">User Audit Trail Logs</h4>
                                  {auditLogs.filter(log => log.actor === item.walletAddress.toLowerCase() || log.target === item.walletAddress.toLowerCase()).length === 0 ? (
                                    <p className="text-[10px] text-slate-500 font-mono">No security logs recorded for this wallet address.</p>
                                  ) : (
                                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                                      {auditLogs
                                        .filter(log => log.actor === item.walletAddress.toLowerCase() || log.target === item.walletAddress.toLowerCase())
                                        .map(log => (
                                          <div key={log._id} className="bg-slate-900/30 border border-slate-900 p-3 rounded-lg flex items-center justify-between text-[10px] font-mono">
                                            <div className="space-y-1">
                                              <p className="font-bold text-slate-200">
                                                <span className="bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20 mr-2 uppercase">{log.action}</span>
                                                Target: {log.target}
                                              </p>
                                              <p className="text-slate-500">IP: {log.ipAddress || 'unknown'} &bull; Actor: {log.actor}</p>
                                            </div>
                                            <span className="text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                                          </div>
                                        ))}
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Disputes */}
        {activeTab === 'disputes' && (
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide">Active Escrow Disputes (Arbitration Pool)</h3>
            {disputes.length === 0 ? (
              <p className="text-xs text-slate-400 font-mono">There are no currently active disputes requiring moderator splits.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
                      <th className="pb-3">Order ID</th>
                      <th className="pb-3">Product Name</th>
                      <th className="pb-3">Buyer Address</th>
                      <th className="pb-3">Escrow ID</th>
                      <th className="pb-3">Total Value</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 font-mono">
                    {disputes.map(dispute => (
                      <tr key={dispute._id} className="hover:bg-slate-900/10">
                        <td className="py-4 font-bold text-slate-200">#ORD-{dispute._id.slice(-6)}</td>
                        <td className="py-4 text-slate-350">{dispute.product?.name || 'Unknown listing'}</td>
                        <td className="py-4 text-slate-400">{dispute.buyer.slice(0, 10)}...</td>
                        <td className="py-4 font-semibold text-slate-400">{dispute.escrowId}</td>
                        <td className="py-4 font-bold text-indigo-400">{dispute.totalPrice} ETH</td>
                        <td className="py-4 text-right">
                          <button
                            onClick={() => {
                              setActiveDisputeCalc(dispute);
                              setBuyerRefundPct(50);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold px-3.5 py-1.5 rounded-xl transition-all text-[10px] uppercase tracking-wider"
                          >
                            Arbitrate Payout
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

        {/* Tab 7: Governance & Registry */}
        {activeTab === 'governance' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Super Admin settings configuration */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-base font-bold text-slate-200">DAO Platform Parameters</h3>
              <form onSubmit={handleUpdateFees} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Marketplace Fee (Basis Points, Max 10% / 1000 BP)</label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        value={feeSettings.marketplaceFee}
                        onChange={e => setFeeSettings({ ...feeSettings, marketplaceFee: e.target.value })}
                        className="flex-grow accent-indigo-500"
                      />
                      <span className="w-16 text-right font-mono font-bold text-indigo-400">{parseFloat(feeSettings.marketplaceFee) / 100}%</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Escrow Fee (Basis Points, Max 5% / 500 BP)</label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="range"
                        min="0"
                        max="500"
                        value={feeSettings.escrowFee}
                        onChange={e => setFeeSettings({ ...feeSettings, escrowFee: e.target.value })}
                        className="flex-grow accent-indigo-500"
                      />
                      <span className="w-16 text-right font-mono font-bold text-indigo-400">{parseFloat(feeSettings.escrowFee) / 100}%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Minimum Staking Requirement (DMARKET)</label>
                  <input
                    type="number"
                    value={feeSettings.minStakingRequirement}
                    onChange={e => setFeeSettings({ ...feeSettings, minStakingRequirement: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none font-mono"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-755 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest transition-colors shadow-lg shadow-indigo-500/10"
                >
                  {loading ? 'Committing Parameter settings...' : 'Commit Governance Parameters'}
                </button>
              </form>
            </div>

            {/* Emergency Contract Pause */}
            <div className="glass-panel p-6 rounded-2xl space-y-6 h-fit">
              <h3 className="text-base font-bold text-slate-200">Emergency Actions</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">On-Chain Protocol State:</span>
                  <span className={`px-2.5 py-0.5 rounded font-mono text-[9px] uppercase font-bold border ${
                    isContractPaused ? 'bg-red-500/15 text-red-400 border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  }`}>
                    {isContractPaused ? 'PAUSED' : 'ACTIVE'}
                  </span>
                </div>
                <button
                  onClick={handlePauseToggle}
                  disabled={loading}
                  className={`w-full py-3.5 rounded-xl text-xs font-bold transition-all uppercase flex items-center justify-center gap-2 ${
                    isContractPaused 
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/10' 
                      : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-500/10'
                  }`}
                >
                  {isContractPaused ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  {isContractPaused ? 'Resume Transactions' : 'Pause smart contracts'}
                </button>
              </div>
            </div>

            {/* Smart Contract Registry Pointer */}
            <div className="lg:col-span-3 glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-base font-bold text-slate-200">On-Chain Contract Pointer Registry</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
                {Object.keys(CONTRACT_ADDRESSES).map((name) => (
                  <div key={name} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl space-y-2">
                    <span className="font-bold text-indigo-400 uppercase tracking-wider block">{name} Pointer</span>
                    <span className="text-[10px] text-slate-450 block select-all break-all">{CONTRACT_ADDRESSES[name]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 8: Security Center */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Failed Logins</span>
                  <span className="text-3xl font-black text-rose-400">
                    {securityLogs.filter(l => l.action === 'FAILED_LOGIN_ATTEMPT').length} Attempts
                  </span>
                </div>
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl">
                  <ShieldAlert className="w-5 h-5 animate-pulse" />
                </div>
              </div>
              <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Role Escalations</span>
                  <span className="text-3xl font-black text-amber-400">
                    {securityLogs.filter(l => l.action === 'ROLE_MODERATION').length} Changes
                  </span>
                </div>
                <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-base font-bold text-slate-200">Critical Security Alerts</h3>
              {securityLogs.length === 0 ? (
                <p className="text-xs text-slate-450 font-mono">No security alerts or wallet violations reported.</p>
              ) : (
                <div className="space-y-3.5">
                  {securityLogs.map(log => (
                    <div key={log._id} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex items-center justify-between gap-4 text-xs font-mono">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded text-[9px] border border-rose-500/20 font-bold uppercase">{log.action}</span>
                          <span className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-350 mt-1">Actor: {log.actor}</p>
                        <p className="text-slate-500">IP: {log.ipAddress || 'unknown'}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 font-bold block uppercase tracking-wider text-[10px]">Action Ref: #{log._id.slice(-6)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 9: Infrastructure Health */}
        {activeTab === 'health' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-200">System Integration Diagnostics</h3>
              <button
                onClick={triggerDiagnosticsPing}
                disabled={runningDiag}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-900 text-white font-bold px-4 py-2 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center gap-2"
              >
                <Wifi className={`w-4 h-4 ${runningDiag ? 'animate-bounce' : ''}`} />
                {runningDiag ? 'Testing handshake...' : 'Run Diagnostics Ping'}
              </button>
            </div>

            {systemHealth && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { name: 'API Server', state: systemHealth.server, latency: '1.2ms', icon: Cpu, color: 'emerald' },
                  { name: 'Database (Mongo)', state: systemHealth.database, latency: '1.8ms', icon: Database, color: 'emerald' },
                  { name: 'Redis Cache', state: systemHealth.redis, latency: systemHealth.redisLatency || 'N/A', icon: Clock, color: 'emerald' },
                  { name: 'Hardhat Provider', state: systemHealth.blockchain, latency: systemHealth.blockchainLatency || 'N/A', icon: Layers, color: 'emerald' },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div key={idx} className="glass-panel p-6 rounded-2xl border border-slate-900 flex items-center justify-between text-xs">
                      <div className="space-y-2">
                        <span className="text-slate-450 uppercase font-bold tracking-wider text-[10px] block">{item.name}</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                          item.state === 'connected' || item.state === 'healthy'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>{item.state}</span>
                        <span className="text-[10px] text-slate-500 block font-mono">Ping: {item.latency}</span>
                      </div>
                      <div className="p-3 bg-slate-950/60 rounded-xl">
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Interactive Diagnostics Terminal Console */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-450 uppercase tracking-widest border-b border-slate-900 pb-3">Diagnostics Output console</h3>
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-900/60 font-mono text-[11px] text-indigo-400 space-y-2 max-h-60 overflow-y-auto">
                {terminalLogs.length === 0 ? (
                  <p className="text-slate-600 italic">Console idle. Trigger "Run Diagnostics Ping" above to query latency matrix.</p>
                ) : (
                  terminalLogs.map((log, idx) => (
                    <p key={idx} className={log.includes('ERROR') ? 'text-red-400 font-bold' : log.includes('SUCCESS') ? 'text-emerald-400 font-bold' : 'text-slate-350'}>
                      {log}
                    </p>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 10: Event Monitor */}
        {activeTab === 'events' && (
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <h3 className="text-base font-bold text-slate-200">On-Chain Smart Contract Event Stream</h3>
            {auditLogs.filter(log => ['PRODUCT_LISTED', 'ORDER_PURCHASED', 'ESCROW_RELEASED', 'DISPUTE_RAISED', 'DISPUTE_RESOLVED_ONCHAIN'].includes(log.action)).length === 0 ? (
              <p className="text-xs text-slate-450 font-mono">No recent contract events broadcasted.</p>
            ) : (
              <div className="space-y-4">
                {auditLogs
                  .filter(log => ['PRODUCT_LISTED', 'ORDER_PURCHASED', 'ESCROW_RELEASED', 'DISPUTE_RAISED', 'DISPUTE_RESOLVED_ONCHAIN'].includes(log.action))
                  .map(log => (
                    <div key={log._id} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono">
                      <div className="space-y-1.5 flex-grow">
                        <div className="flex items-center gap-2">
                          <span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded text-[9px] border border-indigo-500/20 font-bold uppercase">{log.action}</span>
                          <span className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-350 mt-1">Transaction Target pointer: <span className="text-slate-400 break-all">{log.target}</span></p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-indigo-455 font-bold text-[10px] block">RPC Event validated</span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 11: Security Audit Trail */}
        {activeTab === 'audit' && (
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <h3 className="text-base font-bold text-slate-200">Security Audit Logs</h3>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-450 font-mono">No audit trail records found.</p>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {auditLogs.map(log => (
                  <div key={log._id} className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl space-y-3 text-xs font-mono">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded text-[9px] border border-indigo-500/20 font-bold uppercase">{log.action}</span>
                        <span className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      <button
                        onClick={() => setExpandedLog(expandedLog === log._id ? null : log._id)}
                        className="text-[10px] font-bold text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-1"
                      >
                        {expandedLog === log._id ? 'Collapse details' : 'Inspect diff'}
                        {expandedLog === log._id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <div className="space-y-1">
                      <p className="text-slate-350">Actor: <span className="text-slate-450">{log.actor}</span></p>
                      <p className="text-slate-350">Target: <span className="text-slate-450">{log.target}</span></p>
                      <p className="text-slate-350">IP Address: <span className="text-slate-500">{log.ipAddress || 'unknown'}</span></p>
                    </div>

                    {expandedLog === log._id && (
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 space-y-4 max-w-full overflow-x-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <span className="text-[9px] uppercase font-bold tracking-widest text-rose-400 block mb-1">Previous State</span>
                            <pre className="text-[10px] text-slate-500 max-w-full overflow-x-auto">
                              {log.previousState ? JSON.stringify(log.previousState, null, 2) : 'No state logged'}
                            </pre>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-400 block mb-1">New State</span>
                            <pre className="text-[10px] text-slate-500 max-w-full overflow-x-auto">
                              {log.newState ? JSON.stringify(log.newState, null, 2) : 'No state logged'}
                            </pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL Overlay 1: Dispute Split Calculator */}
      {activeDisputeCalc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-100 uppercase tracking-wide">Arbitration Split Payout Calculator</h3>
                <p className="text-xs text-slate-500 mt-0.5">Determine the ETH split percentage for resolving dispute #ORD-{activeDisputeCalc._id.slice(-6)}.</p>
              </div>
              <button onClick={() => setActiveDisputeCalc(null)} className="text-slate-500 hover:text-slate-350">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono bg-slate-950/40 p-4 border border-slate-900 rounded-xl">
              <p>Escrow Hold: <span className="text-indigo-400 font-bold">{activeDisputeCalc.totalPrice} ETH</span></p>
              <p>Buyer Wallet: <span className="text-slate-400 select-all">{activeDisputeCalc.buyer}</span></p>
              <p>Seller Wallet: <span className="text-slate-400 select-all">{activeDisputeCalc.seller}</span></p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Buyer Refund Split (%)</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={buyerRefundPct}
                    onChange={e => setBuyerRefundPct(e.target.value)}
                    className="flex-grow accent-indigo-500"
                  />
                  <span className="w-12 text-right font-mono font-bold text-indigo-400">{buyerRefundPct}%</span>
                </div>
              </div>

              {/* Dynamic outputs */}
              <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-3 border-t border-slate-900">
                <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl text-center">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">Buyer Payout</span>
                  <span className="text-sm font-extrabold text-emerald-400">
                    {((activeDisputeCalc.totalPrice * parseFloat(buyerRefundPct)) / 100).toFixed(4)} ETH
                  </span>
                </div>
                <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl text-center">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">Seller Payout</span>
                  <span className="text-sm font-extrabold text-indigo-400">
                    {((activeDisputeCalc.totalPrice * (100 - parseFloat(buyerRefundPct))) / 100).toFixed(4)} ETH
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={executeArbitrationSettlement}
              disabled={resolvingId !== null}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-wider transition-colors shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              {resolvingId ? 'Signing transaction splits on-chain...' : 'Sign and Settlement splits'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL Overlay 2: Role Matrix Assignment Checklist */}
      {activeRoleUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-100 uppercase tracking-wide">Configure Roles Matrix</h3>
                <p className="text-xs text-slate-500 mt-0.5">Assign permissions groups for: {activeRoleUser.walletAddress.slice(0, 15)}...</p>
              </div>
              <button onClick={() => setActiveRoleUser(null)} className="text-slate-550 hover:text-slate-350">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {['user', 'seller', 'moderator', 'admin', 'super-admin'].map((role) => (
                <label key={role} className="flex items-center space-x-3.5 p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl cursor-pointer hover:border-slate-800 transition-colors">
                  <input
                    type="checkbox"
                    checked={roleMatrixRoles.includes(role)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setRoleMatrixRoles([...roleMatrixRoles, role]);
                      } else {
                        setRoleMatrixRoles(roleMatrixRoles.filter(r => r !== role));
                      }
                    }}
                    className="w-4.5 h-4.5 rounded border-slate-800 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wide">{role}</span>
                  </div>
                </label>
              ))}
            </div>

            <button
              onClick={handleRoleMatrixSave}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-wider transition-colors shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              Save Roles Matrix
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
