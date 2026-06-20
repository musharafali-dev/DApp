import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useOrders } from '../hooks/useOrders';
import { useReviews } from '../hooks/useReviews';
import { useWallet } from '../hooks/useWallet';
import {
  ShieldAlert, Clock, ShoppingCart, Star, CheckCircle, Truck, Package, ArrowLeft, Loader2
} from 'lucide-react';

export default function OrderDetail() {
  const { id } = useParams();
  const { address } = useWallet();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Seller ship state
  const [carrier, setCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shipping, setShipping] = useState(false);

  // Buyer dispute state
  const [disputeReason, setDisputeReason] = useState('');
  const [disputing, setDisputing] = useState(false);

  // Buyer review state
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const { fetchOrderDetail, shipOrder, confirmReceipt, raiseDispute } = useOrders();
  const { submitReview } = useReviews();

  const loadOrderDetail = async () => {
    setLoading(true);
    const detail = await fetchOrderDetail(id);
    if (detail) {
      setOrder(detail);
      setReviewSubmitted(detail.reviewed || false);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadOrderDetail();
  }, [id]);

  const handleShip = async (e) => {
    e.preventDefault();
    setShipping(true);
    setError('');
    try {
      await shipOrder(order._id, { carrier, trackingNumber });
      await loadOrderDetail();
    } catch (err) {
      setError(err.message || 'Failed to mark as shipped');
    } finally {
      setShipping(false);
    }
  };

  const handleConfirmReceipt = async () => {
    if (!window.confirm('Are you sure you have received the product? This will release the funds to the seller immediately.')) return;
    setLoading(true);
    setError('');
    try {
      await confirmReceipt(order._id);
      await loadOrderDetail();
    } catch (err) {
      setError(err.message || 'Failed to confirm receipt');
      setLoading(false);
    }
  };

  const handleDispute = async (e) => {
    e.preventDefault();
    setDisputing(true);
    setError('');
    try {
      await raiseDispute(order._id, disputeReason);
      await loadOrderDetail();
    } catch (err) {
      setError(err.message || 'Failed to raise dispute');
    } finally {
      setDisputing(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setReviewing(true);
    setError('');
    try {
      await submitReview(order._id, rating, reviewComment);
      setReviewSubmitted(true);
      await loadOrderDetail();
    } catch (err) {
      setError(err.message || 'Failed to submit review');
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="animate-spin h-8 w-8 text-indigo-400" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-24 bg-slate-900/10 border border-slate-900 rounded-2xl">
        <p className="text-slate-400 text-xs">Order details not found.</p>
      </div>
    );
  }

  const isBuyer = address && address.toLowerCase() === order.buyer.toLowerCase();
  const isSeller = address && address.toLowerCase() === order.seller.toLowerCase();

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-4 relative bg-grid-mesh">
      {/* Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl backdrop-blur-sm">
        <div className="space-y-1">
          <span className="text-xs text-slate-500 font-mono">Blockchain Order ID: #{order.blockchainOrderId !== undefined ? order.blockchainOrderId : 'Pending'}</span>
          <h2 className="text-xl font-bold text-slate-100 uppercase tracking-wider">{order.product?.name || order.product?.title || 'Item'}</h2>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Status:</span>
          <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 text-xs uppercase font-extrabold tracking-widest px-3 py-1 rounded-full">
            {order.status}
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/25 text-xs">
          {error}
        </div>
      )}

      {/* Progress Timeline */}
      <div className="glass-panel p-8 rounded-2xl">
        <h3 className="font-bold text-slate-200 mb-6 text-xs uppercase tracking-wider">Order Journey Milestones</h3>
        <div className="relative flex items-center justify-between">
          <div className="absolute left-0 right-0 h-0.5 bg-slate-900 top-4 -z-10" />
          
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
              order.status !== 'pending' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-900 text-slate-500'
            }`}>
              <CheckCircle className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 mt-2 font-bold uppercase">Confirmed</span>
          </div>

          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
              ['shipped', 'delivered', 'resolved'].includes(order.status) ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-900 text-slate-500'
            }`}>
              <Truck className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 mt-2 font-bold uppercase">Shipped</span>
          </div>

          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
              ['delivered', 'resolved'].includes(order.status) ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-900 text-slate-500'
            }`}>
              <Package className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 mt-2 font-bold uppercase">Delivered</span>
          </div>
        </div>
      </div>

      {/* Details section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Summary Info */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-200 text-xs uppercase border-b border-slate-900 pb-2">Escrow Details</h3>
          <div className="space-y-2 text-[10px] text-slate-400 font-mono">
            <p>Buyer: <span className="text-slate-250 font-semibold">{order.buyer}</span></p>
            <p>Seller: <span className="text-slate-250 font-semibold">{order.seller}</span></p>
            <p>Qty: <span className="text-slate-250 font-semibold">{order.quantity} units</span></p>
            <p>Escrow Amount: <span className="text-indigo-400 font-bold">{order.totalPrice} ETH</span></p>
            {order.escrowId !== undefined && <p>Escrow ID: <span className="text-slate-250">{order.escrowId}</span></p>}
            {order.transactionHash && (
              <p>Tx Hash: <span className="text-slate-350 block truncate max-w-full">{order.transactionHash}</span></p>
            )}
          </div>
        </div>

        {/* Shipping Info */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-200 text-xs uppercase border-b border-slate-900 pb-2">Tracking Parameters</h3>
          {order.shippingInfo && order.shippingInfo.carrier ? (
            <div className="space-y-2 text-[10px] text-slate-400 font-mono">
              <p>Carrier: <span className="text-slate-250 font-semibold">{order.shippingInfo.carrier}</span></p>
              <p>Tracking: <span className="text-slate-250 font-semibold">{order.shippingInfo.trackingNumber}</span></p>
              {order.shippingInfo.address && <p>Destination Address: <span className="text-slate-250 font-semibold">{order.shippingInfo.address}</span></p>}
            </div>
          ) : (
            <p className="text-slate-500 text-xs font-mono">No tracking or shipment parameters committed yet.</p>
          )}
        </div>
      </div>

      {/* Context Actions */}
      {isSeller && order.status === 'confirmed' && (
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-200 text-xs uppercase">Ship Listing</h3>
          <form onSubmit={handleShip} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Carrier (e.g. DHL, Fedex)"
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              className="bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none w-full"
            />
            <input
              type="text"
              required
              placeholder="Tracking ID Reference"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className="bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none w-full"
            />
            <button
              type="submit"
              disabled={shipping}
              className="sm:col-span-2 bg-indigo-600 hover:bg-indigo-755 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-colors flex items-center justify-center"
            >
              {shipping ? 'Updating shipping logs...' : 'Commit Shipment'}
            </button>
          </form>
        </div>
      )}

      {isBuyer && order.status === 'shipped' && (
        <div className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row gap-6 items-center justify-between">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-200 text-xs uppercase">Action Required</h3>
            <p className="text-[11px] text-slate-450">Please confirm if you have received the item, or raise a dispute if there is an issue.</p>
          </div>
          <div className="flex space-x-3 w-full sm:w-auto">
            <button
              onClick={handleConfirmReceipt}
              className="flex-grow sm:flex-grow-0 bg-indigo-600 hover:bg-indigo-750 text-white font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-colors"
            >
              Confirm Receipt
            </button>
            <button
              onClick={() => {
                const reason = prompt('Enter the reason for raising the dispute:');
                if (reason) {
                  setDisputeReason(reason);
                  raiseDispute(order._id, reason).then(loadOrderDetail);
                }
              }}
              className="flex-grow sm:flex-grow-0 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all"
            >
              Raise Dispute
            </button>
          </div>
        </div>
      )}

      {isBuyer && order.status === 'delivered' && (
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-200 text-xs uppercase">Review Purchase</h3>
          
          {reviewSubmitted ? (
            <p className="text-emerald-400 text-xs font-semibold">✓ Review submitted successfully on the blockchain!</p>
          ) : (
            <form onSubmit={handleReview} className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="text-xs text-slate-450 font-bold uppercase tracking-wider">Rating:</span>
                <div className="flex space-x-1 cursor-pointer">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      onClick={() => setRating(star)}
                      className="transition-colors"
                    >
                      <Star className={`w-5 h-5 ${star <= rating ? 'text-amber-400 fill-current' : 'text-slate-700'}`} />
                    </span>
                  ))}
                </div>
              </div>
              <textarea
                required
                rows="3"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none resize-none"
                placeholder="Share your experience with this seller..."
              />
              <button
                type="submit"
                disabled={reviewing}
                className="w-full bg-indigo-600 hover:bg-indigo-755 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition-colors flex items-center justify-center"
              >
                {reviewing ? 'Signing review txn...' : 'Submit Review on-chain'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
