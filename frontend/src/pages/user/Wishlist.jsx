import React from 'react';
import { useStore } from '../../services/store';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Wishlist() {
  const { wishlist, removeFromWishlist } = useStore();

  if (wishlist.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-6">
        <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-500">
          <Heart className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Your Wishlist is empty</h2>
          <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
            Save listings you are monitoring by tapping the heart icon on any product page.
          </p>
        </div>
        <Link
          to="/marketplace"
          className="inline-block bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs px-6 py-3 rounded-xl transition-colors uppercase tracking-wider"
        >
          Browse Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-8">
      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Personal Vault
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          My Wishlist
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {wishlist.map((prod) => (
          <div key={prod._id} className="glass-panel p-6 rounded-2xl flex flex-col justify-between relative hover:border-slate-800 transition-colors">
            <button
              onClick={() => removeFromWishlist(prod._id)}
              className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-4.5 h-4.5" />
            </button>

            <div className="space-y-4">
              <span className="text-[9px] font-mono uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">
                {prod.category}
              </span>
              <h3 className="font-bold text-sm text-slate-200 mt-2 line-clamp-1">{prod.name || prod.title}</h3>
              <span className="text-base font-extrabold text-indigo-400 block">{prod.price} ETH</span>
            </div>

            <div className="pt-6 border-t border-slate-900/60 mt-6 flex gap-3">
              <Link
                to={`/product/${prod._id}`}
                className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 py-2.5 rounded-xl text-xs font-bold text-center text-slate-350 transition-colors"
              >
                Inspect listing
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
