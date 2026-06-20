import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { useIPFS } from '../hooks/useIPFS';
import { UploadCloud, Loader2 } from 'lucide-react';

export default function CreateProduct() {
  const navigate = useNavigate();
  const { createProduct } = useProducts();
  const { uploadImages, uploading: ipfsUploading } = useIPFS();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [category, setCategory] = useState('Electronics');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (files.length === 0) {
      setError('Please upload at least one image.');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Upload files to IPFS (via backend proxy)
      const uploadedHashes = await uploadImages(files);

      // 2. Call createProduct (which handles on-chain and off-chain)
      const newProduct = await createProduct({
        name,
        description,
        price: parseFloat(price),
        quantity: parseInt(quantity),
        category
      }, uploadedHashes);

      navigate(`/product/${newProduct._id}`);
    } catch (err) {
      setError(err.message || 'Failed to list product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const categories = [
    'Electronics', 'Fashion', 'Collectibles', 'Gaming', 'NFTs', 'Art', 'Books', 'Digital Products', 'Software', 'Services', 'Domains', 'Assets'
  ];

  return (
    <div className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl space-y-6 bg-grid-mesh relative overflow-hidden">
      <div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Listing Mint
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-100 uppercase tracking-wide mt-3">Mint New Asset on Blockchain</h2>
      </div>
      
      {error && (
        <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/25 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Product Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
            placeholder="e.g. Solidity Staking Contract Blueprint"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Detailed Description</label>
          <textarea
            required
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none resize-none"
            placeholder="Describe product specs, parameters, or service scope..."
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
              placeholder="0.05"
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
              placeholder="1"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3.5 text-xs text-slate-350 outline-none cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Product Image</label>
          <div className="border border-dashed border-slate-800 hover:border-indigo-500/50 rounded-xl p-8 text-center cursor-pointer transition-colors relative bg-slate-950/20">
            <input
              type="file"
              required
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex flex-col items-center justify-center gap-2">
              <UploadCloud className="w-8 h-8 text-slate-500" />
              <span className="text-slate-450 text-xs font-semibold">
                {files.length > 0
                  ? `${files.length} file(s) selected`
                  : 'Drag and drop or click to upload listing images'}
              </span>
              {files.length > 0 && (
                <span className="text-[10px] text-slate-500 block truncate max-w-md">
                  {files.map(f => f.name).join(', ')}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || ipfsUploading}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold py-4 rounded-xl transition-all duration-300 active:scale-95 text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10"
        >
          {submitting || ipfsUploading ? (
            <>
              <Loader2 className="animate-spin h-4 w-4" />
              <span>{ipfsUploading ? 'Uploading to IPFS...' : 'Minting Listing on Chain...'}</span>
            </>
          ) : (
            <span>Mint Listing on Ledger</span>
          )}
        </button>
      </form>
    </div>
  );
}
