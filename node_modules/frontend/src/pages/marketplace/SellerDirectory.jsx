import React from 'react';
import { Award, ShieldCheck, Star, ArrowRight } from 'lucide-react';

export default function SellerDirectory() {
  const sellers = [
    {
      name: 'ConsenSys Blueprint Labs',
      address: '0x8F5A...D231',
      rating: 4.95,
      salesCount: 382,
      verified: true,
      category: 'Smart Contracts'
    },
    {
      name: 'Ens Domain Registry Proxy',
      address: '0x12a3...F21c',
      rating: 4.88,
      salesCount: 204,
      verified: true,
      category: 'Domains'
    },
    {
      name: 'Cryptographic Toolchain Inc.',
      address: '0x9a8b...12ea',
      rating: 4.98,
      salesCount: 154,
      verified: false,
      category: 'Software'
    }
  ];

  return (
    <div className="space-y-8 py-8">
      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Verified Merchants
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Seller Directory
        </h1>
        <p className="text-slate-400 text-sm max-w-xl">
          Browse profiles of registered developers and sellers. Trust scores are derived immutably on-chain.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {sellers.map((seller, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col justify-between hover:border-slate-700/80 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-400">
                  {seller.category}
                </span>
                {seller.verified && (
                  <span className="flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-semibold uppercase">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-bold text-base text-slate-200">{seller.name}</h3>
                <span className="font-mono text-[10px] text-slate-500 block mt-1">{seller.address}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-900/60 text-xs">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Rating Score</span>
                  <div className="flex items-center gap-1 text-amber-400 font-bold mt-0.5">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>{seller.rating}</span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Deals Settled</span>
                  <span className="font-bold text-slate-350 mt-0.5 block">{seller.salesCount}</span>
                </div>
              </div>
            </div>

            <button className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 py-2.5 rounded-xl text-xs font-bold text-slate-300 mt-6 transition-all duration-300 flex items-center justify-center gap-2">
              View Merchant Store
              <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
