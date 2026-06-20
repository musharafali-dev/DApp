import React from 'react';
import { Award, CheckCircle, Users, TrendingUp } from 'lucide-react';

export default function GovernanceOverview() {
  const proposalStats = [
    { label: 'Active Proposals', value: '4' },
    { label: 'Total Votes Cast', value: '1.2M' },
    { label: 'DAO Treasury', value: '$8.4M Value' },
    { label: 'Quorum Requirement', value: '4%' }
  ];

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Decentralized Governance
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Governance Dashboard Overview
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          The DMarket Protocol is completely owned and directed by the community of DMARKET token holders. Vote on platform settings directly.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {proposalStats.map((stat, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl text-center">
            <div className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 mb-1">
              {stat.value}
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold tracking-wide">Recent Proposals</h2>
        <div className="space-y-4">
          <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                Succeeded
              </span>
              <h3 className="font-bold text-sm text-slate-200">DIP-012: Lower Marketplace Escrow Fee from 1.0% to 0.8%</h3>
              <p className="text-xs text-slate-400">Proposed by: 0x8F5A...D231 | 94% Yes | Ended June 12, 2026</p>
            </div>
            <button className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs font-bold text-slate-300">
              View Voting Details
            </button>
          </div>

          <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20">
                Active Voting
              </span>
              <h3 className="font-bold text-sm text-slate-200">DIP-013: Add Arbitrator Pool Rewards for Dispute Resolutions</h3>
              <p className="text-xs text-slate-400">Proposed by: 0x3a4b...e0a2 | 76% Yes | Ends in 2 days</p>
            </div>
            <button className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl text-xs font-bold text-white transition-colors">
              Cast Vote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
