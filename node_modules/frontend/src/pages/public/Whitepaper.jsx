import React from 'react';
import { FileText, ArrowRight, Download, ShieldAlert } from 'lucide-react';

export default function Whitepaper() {
  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-widest">
          Technical specifications
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 via-indigo-200 to-purple-300 bg-clip-text text-transparent">
          DMarket Protocol Whitepaper
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          v1.4.2 Technical Overview — Game-theoretic escrow locks, decentralized dispute arbitration, and consensus reputation models.
        </p>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl transition-all duration-300 text-xs flex items-center gap-2 mx-auto">
          <Download className="w-4 h-4" />
          Download PDF Document
        </button>
      </div>

      <div className="space-y-8 text-slate-300 text-sm leading-relaxed">
        <div className="glass-panel p-8 rounded-2xl space-y-4 border-l-4 border-l-indigo-500">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            1. Executive Summary
          </h3>
          <p>
            Decentralized commerce platforms currently suffer from double-spending risks, merchant review forgery, and high arbitrator transaction overhead. DMarket proposes an autonomous state machine combining deposit-locked escrow smart contracts and staking-incentivized moderators to build a trustless marketplace protocol.
          </p>
        </div>

        <div className="glass-panel p-8 rounded-2xl space-y-4 border-l-4 border-l-purple-500">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-purple-400" />
            2. Trust & Escrow Game Theory
          </h3>
          <p>
            We model interaction between Buyer $B$ and Seller $S$ as a non-cooperative game. Payment $P$ is held in contract $E$. Upon dispute, both parties commit resources. Under equilibrium, both parties are incentivized to fulfill honest transactions to prevent deposit slashes or ratings reductions.
          </p>
          <div className="bg-slate-950 p-4 rounded-xl font-mono text-xs border border-slate-800 text-indigo-300">
            Escrow State Map:
            [Listing Created] -&gt; [Funds Locked (Buyer)] -&gt; [Shipped] -&gt; [Delivered & Released]
                                                      -&gt; [Disputed] -&gt; [Moderator Resolution]
          </div>
        </div>

        <div className="glass-panel p-8 rounded-2xl space-y-4 border-l-4 border-l-emerald-500">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            3. Token Utility & Staking Pools
          </h3>
          <p>
            The $DMARKET token serves three primary utilities:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-slate-400">
            <li><strong>Staking Discount:</strong> Merch listing fees decrease from 1% to 0.2% proportional to DMARKET holdings staked.</li>
            <li><strong>Dispute Bond:</strong> Mediators stake DMARKET to join the jury list; malicious arbitration results in staking slashes.</li>
            <li><strong>Governance voting:</strong> Submitting core parameter updates to contract layers.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
