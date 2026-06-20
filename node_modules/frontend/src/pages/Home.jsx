import React from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { Shield, Users, Target, ArrowRight, Zap, Award, BarChart2 } from 'lucide-react';

export default function Home() {
  const { isConnected, connectWallet } = useWallet();

  const metrics = [
    { label: 'Total Volume', value: '$24.5M ETH' },
    { label: 'Settled Escrows', value: '18,400+' },
    { label: 'Registered Sellers', value: '4,200' },
    { label: 'Moderators Pool', value: '180' }
  ];

  return (
    <div className="space-y-24 py-8 relative overflow-hidden bg-grid-mesh">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto space-y-8 pt-12 relative z-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 uppercase tracking-widest font-heading mb-4">
          <Zap className="w-3 h-3 text-indigo-400" />
          Decentralized Commerce Protocol
        </span>
        
        <h1 className="text-4xl sm:text-7xl font-black tracking-wider leading-none bg-gradient-to-r from-slate-100 via-indigo-300 to-purple-400 bg-clip-text text-transparent font-heading">
          The Trustless Web3 Marketplace
        </h1>
        
        <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          DMarket is an enterprise-grade peer-to-peer web3 marketplace. Secure your funds in automated escrow contracts, build immutable on-chain reputation, and shape policies through DAO governance.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
          <Link
            to="/marketplace"
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold px-10 py-4 rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/10 active:scale-95 text-center text-sm tracking-wider uppercase font-heading"
          >
            Enter Marketplace
          </Link>
          {!isConnected ? (
            <button
              onClick={() => connectWallet('metamask')}
              className="w-full sm:w-auto bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-200 font-semibold px-10 py-4 rounded-xl transition-all duration-300 active:scale-95 text-sm tracking-wider uppercase font-heading"
            >
              Connect Wallet
            </button>
          ) : (
            <Link
              to="/dashboard"
              className="w-full sm:w-auto bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-200 font-semibold px-10 py-4 rounded-xl transition-all duration-300 active:scale-95 text-center text-sm tracking-wider uppercase font-heading"
            >
              Merchant Dashboard
            </Link>
          )}
        </div>
      </div>

      {/* Live Metrics Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto relative z-10">
        {metrics.map((m, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl text-center glow-indigo">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-100 mb-1">
              {m.value}
            </div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              {m.label}
            </div>
          </div>
        ))}
      </div>

      {/* Feature Grid */}
      <div className="space-y-12 max-w-6xl mx-auto relative z-10">
        <div className="text-center space-y-4">
          <h2 className="text-2xl sm:text-4xl font-black">Core Protocol Features</h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
            Our smart contract suite handles financial security, merchant feedback, and platform dispute arbitration autonomously.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel-interactive p-8 rounded-3xl space-y-4 cursor-pointer">
            <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 rounded-2xl flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-200">Secure Escrow Locks</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Payments remain securely locked in individual escrow contracts. Released only upon buyer delivery verification or arbitrator settlement.
            </p>
          </div>

          <div className="glass-panel-interactive p-8 rounded-3xl space-y-4 cursor-pointer">
            <div className="w-12 h-12 bg-purple-500/10 text-purple-400 border border-purple-500/25 rounded-2xl flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-200">On-Chain Reputation</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Ratings and review hashes are committed directly to the blockchain ledger, providing an unalterable merchant history.
            </p>
          </div>

          <div className="glass-panel-interactive p-8 rounded-3xl space-y-4 cursor-pointer">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-2xl flex items-center justify-center">
              <BarChart2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-200">Decentralized Governance</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Protocol update proposals, transaction fees, and moderator lists are directly defined and voted on by DMARKET token holders.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
