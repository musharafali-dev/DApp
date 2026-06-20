import React, { useState } from 'react';
import { TrendingUp, Flame, Star, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TrendingProducts() {
  const [timeframe, setTimeframe] = useState('7d');

  const products = [
    {
      id: '1',
      title: 'Decentralized Escrow SDK v2',
      rating: 4.9,
      salesCount: 142,
      price: '0.08 ETH',
      tag: 'Software'
    },
    {
      id: '2',
      title: 'Ethers.js Smart Contract Wallet template',
      rating: 4.8,
      salesCount: 89,
      price: '0.04 ETH',
      tag: 'Assets'
    },
    {
      id: '3',
      title: 'Zk-SNARK Proof of Identity Verifier',
      rating: 5.0,
      salesCount: 61,
      price: '0.15 ETH',
      tag: 'Digital'
    }
  ];

  return (
    <div className="space-y-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
            Hot Contracts
          </span>
          <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
            Trending Listings
          </h1>
        </div>

        {/* Timeframe filters */}
        <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 self-start">
          {['24h', '7d', '30d'].map((time) => (
            <button
              key={time}
              onClick={() => setTimeframe(time)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase ${
                timeframe === time ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {time}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {products.map((prod) => (
          <div key={prod.id} className="glass-panel-interactive p-6 rounded-2xl flex flex-col justify-between cursor-pointer">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  {prod.tag}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-amber-400 font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {prod.rating}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-150">{prod.title}</h3>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>{prod.salesCount} listings settled this week</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-900/60 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Price</span>
                <span className="text-base font-extrabold text-indigo-400">{prod.price}</span>
              </div>
              <Link
                to={`/product/${prod.id}`}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-xl transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
