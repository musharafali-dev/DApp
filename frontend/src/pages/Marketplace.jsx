import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { useStore } from '../services/store';
import { useWallet } from '../hooks/useWallet';
import {
  Search, Star, Heart, ArrowLeftRight, HelpCircle, Layers, SlidersHorizontal, ChevronRight, LayoutGrid
} from 'lucide-react';

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const { isConnected } = useWallet();
  const { wishlist, toggleWishlist, comparison, addToComparison, removeFromComparison } = useStore();

  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const { fetchProducts, loading } = useProducts();

  const loadProducts = async () => {
    const result = await fetchProducts({
      category,
      minPrice,
      maxPrice,
      search,
      sortBy
    }, page);

    if (result && result.products) {
      setProducts(result.products);
      setTotalPages(result.pages || 1);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [category, sortBy, page, searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadProducts();
  };

  const handlePriceFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadProducts();
  };

  const categories = [
    'all', 'Electronics', 'Fashion', 'Collectibles', 'Gaming', 'NFTs', 'Art', 'Books', 'Digital Products', 'Software', 'Services', 'Domains', 'Assets'
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 py-4 relative bg-grid-mesh">
      {/* Sidebar Filters */}
      <div className="w-full lg:w-72 flex-shrink-0 glass-panel p-6 rounded-2xl space-y-6 h-fit">
        <div className="flex items-center gap-2 border-b border-slate-900 pb-4">
          <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
          <h3 className="font-bold text-slate-100 text-sm uppercase tracking-wider">Catalog Filters</h3>
        </div>

        <div>
          <h4 className="font-bold text-xs text-slate-400 uppercase tracking-widest mb-3">Categories</h4>
          <div className="flex flex-col space-y-1 max-h-60 overflow-y-auto pr-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setCategory(cat); setPage(1); }}
                className={`text-left text-xs py-2 px-3 rounded-xl transition-all duration-150 flex items-center justify-between ${
                  category === cat
                    ? 'bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/25'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <span>{cat}</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-900 pt-6">
          <h4 className="font-bold text-xs text-slate-400 uppercase tracking-widest mb-4">Price Range (ETH)</h4>
          <form onSubmit={handlePriceFilterSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.001"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none w-full"
              />
              <input
                type="number"
                step="0.001"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none w-full"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 text-slate-300 font-bold py-2.5 rounded-xl text-xs transition-colors"
            >
              Apply Filter
            </button>
          </form>
        </div>

        <div className="border-t border-slate-900 pt-6">
          <h4 className="font-bold text-xs text-slate-400 uppercase tracking-widest mb-4">Sort By</h4>
          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
            className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-3 py-3 text-xs text-slate-350 outline-none cursor-pointer"
          >
            <option value="newest">Newest Listings</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Marketplace Area */}
      <div className="flex-grow space-y-6">
        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder="Search listings, specifications, sellers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900/60 border border-slate-900 focus:border-indigo-500/80 rounded-xl px-4 py-3 text-xs text-slate-250 outline-none backdrop-blur-xl transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-200 text-xs"
              >
                Clear
              </button>
            )}
          </div>
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold px-6 py-3 rounded-xl transition-colors text-xs uppercase tracking-wider"
          >
            Search
          </button>
        </form>

        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-400" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 bg-slate-900/10 border border-slate-900 rounded-2xl">
            <p className="text-slate-400 text-xs">No active listings found matching selected filters.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product) => {
                const isWishlisted = wishlist.some(p => p._id === product._id);
                const isCompared = comparison.some(p => p._id === product._id);

                return (
                  <div
                    key={product._id}
                    className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-slate-700/80 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-950/5 relative"
                  >
                    {/* Header Image */}
                    <div className="h-44 bg-slate-950 relative overflow-hidden flex items-center justify-center border-b border-slate-900">
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={`https://gateway.pinata.cloud/ipfs/${product.images[0].ipfsHash}`}
                          alt={product.name || product.title}
                          className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=400&q=80';
                          }}
                        />
                      ) : (
                        <LayoutGrid className="w-8 h-8 text-slate-800" />
                      )}
                      
                      {/* Wishlist Button */}
                      {isConnected && (
                        <button
                          onClick={() => toggleWishlist(product)}
                          className={`absolute top-3 right-3 p-2 rounded-xl border backdrop-blur-md transition-all ${
                            isWishlisted 
                              ? 'bg-red-500/15 border-red-500/25 text-red-500' 
                              : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-red-400'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                        </button>
                      )}

                      {/* Compare Button */}
                      {isConnected && (
                        <button
                          onClick={() => isCompared ? removeFromComparison(product._id) : addToComparison(product)}
                          className={`absolute top-3 right-12 p-2 rounded-xl border backdrop-blur-md transition-all ${
                            isCompared 
                              ? 'bg-purple-500/15 border-purple-500/25 text-purple-400' 
                              : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-purple-400'
                          }`}
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <span className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md text-[9px] text-indigo-400 px-2 py-0.5 rounded-full font-mono uppercase tracking-wide border border-indigo-500/20">
                        {product.category}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-sm text-slate-200 group-hover:text-indigo-400 transition-colors line-clamp-1">
                            {product.name || product.title}
                          </h4>
                          <span className="flex items-center gap-0.5 text-[10px] text-amber-400 font-bold shrink-0">
                            <Star className="w-3 h-3 fill-current" />
                            {product.averageRating ? product.averageRating.toFixed(1) : '0.0'}
                          </span>
                        </div>
                        <p className="text-slate-450 text-[11px] line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-900 text-xs">
                        <div>
                          <span className="text-[9px] text-slate-500 block uppercase">Price</span>
                          <span className="font-mono font-bold text-indigo-400">{product.price} ETH</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 block uppercase text-right">Available</span>
                          <span className="text-[11px] text-slate-350 block text-right font-medium">{product.quantity !== undefined ? product.quantity : product.stock} units</span>
                        </div>
                      </div>

                      <Link
                        to={`/product/${product._id}`}
                        className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 text-slate-300 font-bold py-2.5 rounded-xl text-center text-[10px] transition-colors uppercase block"
                      >
                        Inspect details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2 pt-8">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(p - 1, 1))}
                  className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium px-4 py-2 rounded-xl text-xs disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  Previous
                </button>
                <span className="text-slate-400 text-xs font-medium">Page {page} of {totalPages}</span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                  className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium px-4 py-2 rounded-xl text-xs disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
