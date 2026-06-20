import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { useOrders } from '../hooks/useOrders';
import { useReviews } from '../hooks/useReviews';
import { useWallet } from '../hooks/useWallet';
import { useStore } from '../services/store';
import {
  Star, Heart, ArrowLeftRight, ShieldAlert, Award, Clock, ArrowLeft, ShoppingCart, Loader2
} from 'lucide-react';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isConnected } = useWallet();
  const { wishlist, toggleWishlist, comparison, addToComparison, removeFromComparison } = useStore();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState('');

  const { fetchProduct, loading: productLoading } = useProducts();
  const { createOrder } = useOrders();
  const { fetchProductReviews, loading: reviewsLoading } = useReviews();

  useEffect(() => {
    const loadDetails = async () => {
      const prod = await fetchProduct(id);
      if (prod) {
        setProduct(prod);
        const revs = await fetchProductReviews(id);
        setReviews(revs || []);
      }
    };
    loadDetails();
  }, [id]);

  const handleBuy = async () => {
    if (!isConnected) {
      alert('Please connect your wallet first.');
      return;
    }
    setBuying(true);
    setBuyError('');
    try {
      const order = await createOrder(product._id, quantity, product.price);
      navigate(`/orders/${order._id}`);
    } catch (err) {
      setBuyError(err.message || 'Purchase failed.');
    } finally {
      setBuying(false);
    }
  };

  if (productLoading || !product) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="animate-spin h-8 w-8 text-indigo-400" />
      </div>
    );
  }

  const isWishlisted = wishlist.some(p => p._id === product._id);
  const isCompared = comparison.some(p => p._id === product._id);

  return (
    <div className="space-y-12 py-4 relative bg-grid-mesh">
      {/* Back to Marketplace */}
      <Link to="/marketplace" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors uppercase tracking-wider">
        <ArrowLeft className="w-4 h-4" />
        Back to listings
      </Link>

      {/* Product Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 glass-panel p-8 rounded-3xl relative overflow-hidden">
        {/* Left: Image Container */}
        <div className="h-96 rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-900">
          {product.images && product.images.length > 0 ? (
            <img
              src={`https://gateway.pinata.cloud/ipfs/${product.images[0].ipfsHash}`}
              alt={product.name}
              className="object-contain h-full w-full max-h-80"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=400&q=80';
              }}
            />
          ) : (
            <ShoppingCart className="w-16 h-16 text-slate-800" />
          )}
        </div>

        {/* Right: Info Panels */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="bg-indigo-500/10 text-indigo-400 text-[10px] px-3 py-1 rounded-full font-mono font-bold border border-indigo-500/20 uppercase tracking-wider">
                {product.category}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isWishlisted 
                      ? 'bg-red-500/15 border-red-500/25 text-red-500' 
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-red-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={() => isCompared ? removeFromComparison(product._id) : addToComparison(product)}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isCompared 
                      ? 'bg-purple-500/15 border-purple-500/25 text-purple-400' 
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-purple-400'
                  }`}
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-100 uppercase tracking-wide">{product.name}</h2>
            
            <div className="text-[10px] text-slate-500 font-mono space-y-1 bg-slate-950/40 p-4 rounded-2xl border border-slate-905">
              <p>Merchant Address: <span className="text-slate-350">{product.seller}</span></p>
              <p>Escrow Locking window: <span className="text-indigo-400 font-bold">{product.escrowDuration ? `${product.escrowDuration / 86400} Days` : '7 Days (Default)'}</span></p>
            </div>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>

          <div className="space-y-6 pt-6 border-t border-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Listing Price</span>
                <span className="font-mono text-3xl font-extrabold text-indigo-400">{product.price} ETH</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Inventory</span>
                <span className="text-xs font-bold text-slate-300">{product.quantity} units available</span>
              </div>
            </div>

            {['approved', 'featured'].includes(product.status) && product.quantity > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 bg-slate-950/40 p-2 border border-slate-900 rounded-xl w-fit">
                  <span className="text-xs text-slate-400 font-medium px-2">Quantity</span>
                  <button
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(q => q - 1)}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 transition-colors disabled:opacity-30 font-bold"
                  >
                    -
                  </button>
                  <span className="text-sm font-mono font-bold text-slate-100 w-8 text-center">{quantity}</span>
                  <button
                    disabled={quantity >= product.quantity}
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 transition-colors disabled:opacity-30 font-bold"
                  >
                    +
                  </button>
                </div>

                <div className="flex flex-col space-y-2">
                  <button
                    onClick={handleBuy}
                    disabled={buying}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-4 rounded-xl transition-all duration-300 active:scale-95 text-xs flex items-center justify-center gap-2 uppercase tracking-widest shadow-lg shadow-indigo-500/10"
                  >
                    {buying ? (
                      <>
                        <Loader2 className="animate-spin h-4 w-4" />
                        <span>Confirming contract checkout...</span>
                      </>
                    ) : (
                      <span>Checkout with Web3 wallet</span>
                    )}
                  </button>
                  {buyError && <p className="text-red-400 text-xs text-center">{buyError}</p>}
                </div>
              </div>
            ) : (
              <button disabled className="w-full bg-slate-900 text-slate-500 font-bold py-3.5 rounded-xl cursor-not-allowed border border-slate-800 text-xs uppercase tracking-widest">
                Out of Stock
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <span>Customer Reviews</span>
          <span className="text-xs font-normal text-slate-500">({reviews.length})</span>
        </h3>

        {reviewsLoading ? (
          <p className="text-slate-400 text-xs">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center border-slate-900">
            <p className="text-slate-500 text-xs">No reviews submitted yet for this product.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="glass-panel p-6 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-slate-400">
                      {rev.reviewer.substring(0, 6)}...{rev.reviewer.substring(rev.reviewer.length - 4)}
                    </span>
                    <span className="text-slate-700">&bull;</span>
                    <span className="text-[10px] text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex text-amber-400 gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'opacity-30'}`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-slate-350 text-xs sm:text-sm">{rev.comment || 'No comment provided.'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
