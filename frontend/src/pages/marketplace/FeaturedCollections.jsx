import React from 'react';
import { Sparkles, ArrowRight, TrendingUp, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FeaturedCollections() {
  const collections = [
    {
      name: 'Smart Contract Blueprints',
      desc: 'Audited Solidity and Huff code repositories for DAO management, token staking, and custom AMMs.',
      itemsCount: 42,
      floorPrice: '0.05 ETH',
      volume: '18.4 ETH'
    },
    {
      name: 'Decentralized Domain Names',
      desc: 'Top-tier handshake, ENS, and Unstoppable domains pointing to static decentralized IPFS portals.',
      itemsCount: 18,
      floorPrice: '0.12 ETH',
      volume: '34.2 ETH'
    },
    {
      name: 'Zero-Knowledge Cryptographic Assets',
      desc: 'Proof generators, circuit repositories (Circom/SnarkJS), and cryptographic setup keys.',
      itemsCount: 15,
      floorPrice: '0.25 ETH',
      volume: '12.0 ETH'
    }
  ];

  return (
    <div className="space-y-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
            Curated Assets
          </span>
          <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
            Featured Collections
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>Volume calculated in real-time</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {collections.map((col, idx) => (
          <div key={idx} className="glass-panel-interactive p-6 rounded-2xl flex flex-col justify-between cursor-pointer">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/20">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-150">{col.name}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{col.desc}</p>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-900/60 grid grid-cols-3 gap-2 text-center">
              <div>
                <span className="text-[10px] text-slate-500 block">Items</span>
                <span className="text-xs font-bold text-slate-350">{col.itemsCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Floor</span>
                <span className="text-xs font-bold text-indigo-400">{col.floorPrice}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Volume</span>
                <span className="text-xs font-bold text-emerald-400">{col.volume}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
