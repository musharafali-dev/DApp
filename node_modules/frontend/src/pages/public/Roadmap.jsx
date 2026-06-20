import React from 'react';
import { Compass, CheckCircle, Activity, Sparkles } from 'lucide-react';

export default function Roadmap() {
  const steps = [
    {
      phase: 'Phase 1.0 (Q1 2026)',
      title: 'Protocol Genesis',
      desc: 'Smart contract deployment on testnets, Web3 basic marketplace, initial audit report from OpenZeppelin, and seed database generation.',
      status: 'completed'
    },
    {
      phase: 'Phase 2.0 (Q2 2026)',
      title: 'Escrow Overhaul & Admin Launch',
      desc: 'Centralized services integration, local blockchain nodes setup, advanced metrics tracker, and complete moderator dashboard deployment.',
      status: 'active'
    },
    {
      phase: 'Phase 3.0 (Q3 2026)',
      title: 'DAO Voting & Governance Launch',
      desc: 'On-chain proposals registry, DMARKET token staking deployment, fee discounts, and decentralized Dispute jury lists.',
      status: 'upcoming'
    },
    {
      phase: 'Phase 4.0 (Q4 2026)',
      title: 'Multi-Chain Expansion',
      desc: 'Deploying escrow bridges to Arbitrum, Base, and Optimism to reduce gas costs for micro-transactions, and zero-knowledge privacy payments.',
      status: 'upcoming'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Development path
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent font-heading">
          Protocol Roadmap
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          Follow our path as we transition DMarket from a single-chain marketplace into an omni-channel decentralized trade standard.
        </p>
      </div>

      <div className="relative border-l border-slate-800 ml-4 md:ml-32 space-y-12 py-4">
        {steps.map((step, idx) => (
          <div key={idx} className="relative pl-8 md:pl-12">
            {/* Timeline icon */}
            <span className="absolute -left-[17px] top-1 flex items-center justify-center w-8 h-8 rounded-full border border-slate-800 bg-slate-950">
              {step.status === 'completed' ? (
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              ) : step.status === 'active' ? (
                <Activity className="w-4 h-4 text-indigo-400 animate-pulse" />
              ) : (
                <Sparkles className="w-4 h-4 text-slate-500" />
              )}
            </span>

            {/* Left aligned Phase name on desktop */}
            <div className="hidden md:block absolute -left-32 top-2 text-right w-24 text-xs font-mono font-bold text-slate-400">
              {step.phase.split(' ')[2]}
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-indigo-400 block md:hidden">
                {step.phase}
              </span>
              <h3 className="text-lg font-bold text-slate-100">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
