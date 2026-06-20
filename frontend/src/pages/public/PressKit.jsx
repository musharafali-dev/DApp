import React from 'react';
import { Download, Award, Shield, FileText } from 'lucide-react';

export default function PressKit() {
  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Media resources
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Press Kit & Assets
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          Brand guides, assets, screenshots, and boilerplate information to help you feature DMarket Protocol in publications.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Boilerplate */}
        <div className="glass-panel p-8 rounded-2xl space-y-4">
          <h3 className="text-lg font-bold text-slate-100">About DMarket</h3>
          <p className="text-slate-400 text-xs leading-relaxed">
            DMarket is a decentralized, on-chain commerce protocol that enables trustless, secure peer-to-peer transactions using Ethereum smart contracts and automated escrows. By shifting reputation systems directly to the ledger and introducing staking-based mediator pools, DMarket eliminates the middleman and reduces listing fees.
          </p>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 text-xs">
            <span className="font-bold block mb-1">Founded:</span>
            <span className="text-slate-400 block">Q1 2026</span>
          </div>
        </div>

        {/* Brand Colors */}
        <div className="glass-panel p-8 rounded-2xl space-y-6">
          <h3 className="text-lg font-bold text-slate-100">Brand Palette</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center space-y-2">
              <div className="h-12 w-full rounded-xl bg-indigo-600 border border-indigo-400/20" />
              <span className="font-mono text-[10px] text-slate-400">#4F46E5</span>
            </div>
            <div className="text-center space-y-2">
              <div className="h-12 w-full rounded-xl bg-purple-600 border border-purple-400/20" />
              <span className="font-mono text-[10px] text-slate-400">#7C3AED</span>
            </div>
            <div className="text-center space-y-2">
              <div className="h-12 w-full rounded-xl bg-slate-950 border border-slate-800" />
              <span className="font-mono text-[10px] text-slate-400">#030712</span>
            </div>
          </div>
          <button className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2">
            <Download className="w-4 h-4 text-indigo-400" />
            Download Brand Pack (.ZIP)
          </button>
        </div>
      </div>
    </div>
  );
}
