import React from 'react';
import { Users, Shield, Target, Award } from 'lucide-react';

export default function AboutUs() {
  const stats = [
    { label: 'Platform Volume', value: '$28M+' },
    { label: 'Sellers Worldwide', value: '4,500+' },
    { label: 'Smart Contracts Deployed', value: '12' },
    { label: 'DAO Governance Members', value: '18K+' }
  ];

  return (
    <div className="space-y-16 py-8">
      {/* Hero section */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Our Mission
        </span>
        <h1 className="text-4xl sm:text-6xl font-black leading-none bg-gradient-to-r from-slate-100 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
          Decentralizing Commerce
        </h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          DMarket is built to eliminate intermediaries, establish trustless transactions, and put platform ownership back into the hands of buyers, sellers, and creators worldwide.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl text-center glow-indigo">
            <div className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 mb-2">
              {stat.value}
            </div>
            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Core Values */}
      <div className="space-y-8">
        <h2 className="text-2xl sm:text-3xl text-center font-bold">Core Protocol Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-8 rounded-2xl space-y-4 hover:border-indigo-500/50 transition-colors duration-300">
            <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/25">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold">Trustless Escrow</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              We leverage smart contracts to guarantee fund safety, ensuring payment is only finalized upon verified item or service delivery.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-2xl space-y-4 hover:border-purple-500/50 transition-colors duration-300">
            <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-xl flex items-center justify-center border border-purple-500/25">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold">DAO Governed</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              No single corporation governs DMarket. Protocol rules, transaction fee thresholds, and code updates are directly voted on by token holders.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-2xl space-y-4 hover:border-emerald-500/50 transition-colors duration-300">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-500/25">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold">Immutable Reputation</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              User reviews are stored immutably on-chain, preventing fake merchant statistics or review manipulation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
