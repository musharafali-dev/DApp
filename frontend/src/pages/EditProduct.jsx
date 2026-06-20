import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from '../hooks/useAuth';
import { Loader2 } from 'lucide-react';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchProduct, updateProduct, loading } = useProducts();
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [category, setCategory] = useState('Electronics');
  const [status, setStatus] = useState('active');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      const prod = await fetchProduct(id);
      if (prod) {
        // Verify user is the seller
        const sellerAddress = prod.seller?.walletAddress || prod.seller;
        if (user && sellerAddress.toLowerCase() !== user.walletAddress.toLowerCase()) {
          setError('You are not authorized to edit this product.');
          return;
        }
        setName(prod.title || prod.name);
        setDescription(prod.description);
        setPrice(prod.price.toString());
        setQuantity((prod.stock !== undefined ? prod.stock : prod.quantity).toString());
        setCategory(prod.category || 'Electronics');
        setStatus(prod.status || 'active');
      } else {
        setError('Product not found.');
      }
    };
    if (id && user) {
      loadProduct();
    }
  }, [id, user, fetchProduct]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await updateProduct(id, {
        name,
        description,
        price: parseFloat(price),
        quantity: parseInt(quantity),
        category,
        status
      });
      setSuccess('Product listing updated successfully!');
      setTimeout(() => navigate(`/product/${id}`), 1500);
    } catch (err) {
      setError(err.message || 'Failed to update product listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 glass-panel rounded-3xl space-y-6">
        <h2 className="text-xl font-bold">Authentication Required</h2>
        <p className="text-slate-400 text-xs">Please connect your wallet and log in to edit listings.</p>
      </div>
    );
  }

  const categories = [
    'Electronics', 'Fashion', 'Collectibles', 'Gaming', 'NFTs', 'Art', 'Books', 'Digital', 'Software', 'Services', 'Domains', 'Assets'
  ];

  return (
    <div className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl space-y-6 bg-grid-mesh relative overflow-hidden">
      <div className="flex justify-between items-center">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
            Listing Editor
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-100 uppercase tracking-wide mt-3">Edit Asset listing</h2>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors uppercase tracking-wider"
        >
          Cancel
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/25 text-xs">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-500/10 text-emerald-400 p-4 rounded-xl border border-emerald-500/25 text-xs">
          {success}
        </div>
      )}

      {!error && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Product Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
              placeholder="Product Name"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</label>
            <textarea
              required
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none resize-none"
              placeholder="Description"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Price (ETH)</label>
              <input
                type="number"
                step="0.0001"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                placeholder="Price"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quantity</label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                placeholder="Quantity"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3.5 text-xs text-slate-355 outline-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Listing Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3.5 text-xs text-slate-355 outline-none cursor-pointer"
            >
              <option value="active">Active (Listed for Sale)</option>
              <option value="inactive">Inactive (Delisted)</option>
              <option value="sold">Sold</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold py-4 rounded-xl transition-all duration-300 active:scale-95 text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10"
          >
            {submitting ? (
              <>
                <Loader2 className="animate-spin h-4 w-4" />
                <span>Saving Listing Changes...</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
