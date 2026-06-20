import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useContract } from '../hooks/useContract';
import { useWallet } from '../hooks/useWallet';
import {
  Award, ShieldCheck, Star, Loader2, ArrowRight, Settings, ShieldAlert, CheckCircle, RefreshCw
} from 'lucide-react';

export default function Governance() {
  const { user } = useAuth();
  const { isConnected } = useWallet();
  const marketplaceContract = useContract('marketplace');

  // Navigation tab
  const [activeTab, setActiveTab] = useState('parameters');

  // On-chain stats
  const [platformFee, setPlatformFee] = useState(0);
  const [newFee, setNewFee] = useState('');
  const [feeUpdating, setFeeUpdating] = useState(false);
  const [feeSuccess, setFeeSuccess] = useState('');
  const [feeError, setFeeError] = useState('');

  // Admin stats from backend
  const [disputes, setDisputes] = useState([]);
  const [flaggedReviews, setFlaggedReviews] = useState([]);
  const [verificationAddress, setVerificationAddress] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState('');
  const [verifyError, setVerifyError] = useState('');

  const [loadingBackend, setLoadingBackend] = useState(false);

  // Read platform fee from contract
  const loadOnChainParams = useCallback(async () => {
    if (marketplaceContract) {
      try {
        const fee = await marketplaceContract.platformFee();
        setPlatformFee(Number(fee));
      } catch (err) {
        console.error('Failed to read platform fee from contract:', err);
      }
    }
  }, [marketplaceContract]);

  useEffect(() => {
    loadOnChainParams();
  }, [loadOnChainParams]);

  const isAdminOrModerator = user?.roles?.includes('admin') || user?.roles?.includes('moderator');

  // Load backend moderation data
  const loadModerationData = useCallback(async () => {
    if (!isAdminOrModerator) return;
    setLoadingBackend(true);
    try {
      const disputesRes = await api.get('/admin/disputes');
      setDisputes(disputesRes.data.disputes || []);

      const reviewsRes = await api.get('/admin/flagged-reviews');
      setFlaggedReviews(reviewsRes.data.reviews || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoadingBackend(false);
    }
  }, [isAdminOrModerator]);

  useEffect(() => {
    if (isAdminOrModerator) {
      loadModerationData();
    }
  }, [isAdminOrModerator, loadModerationData]);

  // Update fee on-chain
  const handleUpdateFee = async (e) => {
    e.preventDefault();
    if (!marketplaceContract) return;
    setFeeUpdating(true);
    setFeeSuccess('');
    setFeeError('');
    try {
      const tx = await marketplaceContract.updatePlatformFee(Number(newFee));
      await tx.wait();
      setFeeSuccess('Platform fee updated successfully on the blockchain!');
      setNewFee('');
      await loadOnChainParams();
    } catch (err) {
      setFeeError(err.message || 'Transaction failed');
    } finally {
      setFeeUpdating(false);
    }
  };

  // Verify seller
  const handleVerifySeller = async (e) => {
    e.preventDefault();
    if (!verificationAddress) return;
    setVerifyLoading(true);
    setVerifySuccess('');
    setVerifyError('');
    try {
      await api.post('/admin/verify-seller', {
        walletAddress: verificationAddress
      });
      setVerifySuccess('Seller has been verified successfully!');
      setVerificationAddress('');
    } catch (err) {
      setVerifyError(err.message || 'Failed to verify seller');
    } finally {
      setVerifyLoading(false);
    }
  };

  // Moderate review
  const handleReviewAction = async (reviewId, action) => {
    try {
      await api.put(`/admin/flagged-reviews/${reviewId}`, {
        action // 'dismiss' or 'delete'
      });
      // Refresh
      await loadModerationData();
    } catch (err) {
      alert(err.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-8 py-4 relative bg-grid-mesh">
      <div className="flex justify-between items-center pb-6 border-b border-slate-900">
        <div>
          <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
            DAO Control Board
          </h1>
          <p className="text-slate-400 text-xs mt-1">Manage core DAO configurations, parameters, on-chain fees, and disputes.</p>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-slate-900 gap-2 pb-2">
        <button
          onClick={() => setActiveTab('parameters')}
          className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-250 ${
            activeTab === 'parameters'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          DAO Parameters
        </button>
        {isAdminOrModerator && (
          <>
            <button
              onClick={() => setActiveTab('sellers')}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-250 ${
                activeTab === 'sellers'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              Verify Sellers
            </button>
            <button
              onClick={() => setActiveTab('disputes')}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-250 ${
                activeTab === 'disputes'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              Disputes ({disputes.length})
            </button>
            <button
              onClick={() => setActiveTab('moderation')}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-250 ${
                activeTab === 'moderation'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              Flagged ({flaggedReviews.length})
            </button>
          </>
        )}
      </div>

      {/* Tab Contents */}
      {activeTab === 'parameters' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Fee metrics */}
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide">On-Chain Parameters</h3>
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 space-y-3 font-mono text-[11px] text-slate-400">
              <div className="flex justify-between items-center">
                <span>Platform Transaction Fee</span>
                <span className="text-indigo-400 font-bold">{(platformFee / 100).toFixed(2)}% ({platformFee} bps)</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Maximum Allowed Fee</span>
                <span className="text-slate-300">10.00% (1000 bps)</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Escrow Contract</span>
                <span className="text-slate-350 select-all truncate ml-4">{import.meta.env.VITE_ESCROW_ADDRESS}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>ReviewSystem Contract</span>
                <span className="text-slate-350 select-all truncate ml-4">{import.meta.env.VITE_REVIEW_SYSTEM_ADDRESS}</span>
              </div>
            </div>
          </div>

          {/* Update platform fee (admin only) */}
          {user?.roles?.includes('admin') && (
            <div className="glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide">Update Platform Fee</h3>
              <p className="text-xs text-slate-450 leading-relaxed">Must be signed by the Default Admin Wallet. Fee must be defined in Basis Points (100 bps = 1.00%).</p>

              {feeSuccess && (
                <div className="bg-emerald-500/10 text-emerald-400 p-3 rounded-lg border border-emerald-500/25 text-xs">
                  {feeSuccess}
                </div>
              )}
              {feeError && (
                <div className="bg-red-500/10 text-red-400 p-3 rounded-lg border border-red-500/25 text-xs">
                  {feeError}
                </div>
              )}

              <form onSubmit={handleUpdateFee} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">New Fee (in Bps)</label>
                  <input
                    type="number"
                    max="1000"
                    required
                    value={newFee}
                    onChange={(e) => setNewFee(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                    placeholder="e.g. 250 for 2.5%"
                  />
                </div>
                <button
                  type="submit"
                  disabled={feeUpdating || !newFee}
                  className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {feeUpdating ? <Loader2 className="animate-spin w-4 h-4" /> : null}
                  {feeUpdating ? 'Submitting to Blockchain...' : 'Update On-Chain Fee'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Tab: Verify Sellers */}
      {activeTab === 'sellers' && isAdminOrModerator && (
        <div className="max-w-xl glass-panel p-6 rounded-2xl space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide">Verify Seller Wallet</h3>
            <p className="text-xs text-slate-450 mt-1">Authorizes a seller wallet on-chain and registers verification details in the database.</p>
          </div>

          {verifySuccess && (
            <div className="bg-emerald-500/10 text-emerald-400 p-3 rounded-lg border border-emerald-500/25 text-xs">
              {verifySuccess}
            </div>
          )}
          {verifyError && (
            <div className="bg-red-500/10 text-red-400 p-3 rounded-lg border border-red-500/25 text-xs">
              {verifyError}
            </div>
          )}

          <form onSubmit={handleVerifySeller} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Seller Wallet Address</label>
              <input
                type="text"
                required
                value={verificationAddress}
                onChange={(e) => setVerificationAddress(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                placeholder="0x..."
              />
            </div>
            <button
              type="submit"
              disabled={verifyLoading || !verificationAddress}
              className="w-full bg-indigo-600 hover:bg-indigo-755 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {verifyLoading ? <Loader2 className="animate-spin w-4 h-4" /> : null}
              {verifyLoading ? 'Processing Verification...' : 'Verify Seller'}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Disputes */}
      {activeTab === 'disputes' && isAdminOrModerator && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide">Active Disputes</h3>

          {loadingBackend ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin w-6 h-6 text-indigo-400" />
            </div>
          ) : disputes.length === 0 ? (
            <p className="text-xs text-slate-400">No open disputes reported. All transactions are clear.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="pb-3">Order ID</th>
                    <th className="pb-3">Product</th>
                    <th className="pb-3">Buyer Address</th>
                    <th className="pb-3">Seller Address</th>
                    <th className="pb-3 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {disputes.map((dispute) => (
                    <tr key={dispute._id} className="hover:bg-slate-900/10">
                      <td className="py-4 font-mono font-bold text-slate-250">#ORD-{dispute._id.slice(-6)}</td>
                      <td className="py-4 text-slate-200 font-semibold">{dispute.product?.name || 'Deleted Asset'}</td>
                      <td className="py-4 font-mono text-slate-400">{dispute.buyer.slice(0, 6)}...{dispute.buyer.slice(-4)}</td>
                      <td className="py-4 font-mono text-slate-400">{dispute.seller.slice(0, 6)}...{dispute.seller.slice(-4)}</td>
                      <td className="py-4 text-right font-bold text-indigo-400">{dispute.totalPrice} ETH</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab: Flagged Reviews */}
      {activeTab === 'moderation' && isAdminOrModerator && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <h3 className="text-base font-bold text-slate-200 uppercase tracking-wide">Flagged Reviews</h3>

          {loadingBackend ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin w-6 h-6 text-indigo-400" />
            </div>
          ) : flaggedReviews.length === 0 ? (
            <p className="text-xs text-slate-400">No flagged items in moderation queue.</p>
          ) : (
            <div className="space-y-4">
              {flaggedReviews.map((review) => (
                <div key={review._id} className="glass-panel p-5 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-slate-450 font-mono">
                      Reviewer: <span className="text-slate-300 font-bold">{review.reviewer.slice(0, 6)}...{review.reviewer.slice(-4)}</span>
                      &bull; Rated: <span className="text-amber-400 font-bold">{review.rating} ★</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReviewAction(review._id, 'dismiss')}
                        className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-colors"
                      >
                        Keep
                      </button>
                      <button
                        onClick={() => handleReviewAction(review._id, 'delete')}
                        className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-350 text-xs italic leading-relaxed font-sans">&ldquo;{review.comment}&rdquo;</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
