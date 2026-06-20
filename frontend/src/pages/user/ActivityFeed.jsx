import React from 'react';
import { Activity, ShieldCheck, ShoppingCart, Award } from 'lucide-react';

export default function ActivityFeed() {
  const activities = [
    {
      type: 'purchase',
      title: 'Solidity Governance Vault purchased',
      txHash: '0x32a1...fa9b',
      amount: '0.12 ETH',
      date: 'June 18, 2026',
      icon: ShoppingCart,
      color: 'text-indigo-400'
    },
    {
      type: 'escrow',
      title: 'Funds released from Escrow to 0x12a3...',
      txHash: '0xef3a...1092',
      amount: '0.08 ETH',
      date: 'June 14, 2026',
      icon: ShieldCheck,
      color: 'text-emerald-400'
    },
    {
      type: 'vote',
      title: 'Voted YES on DIP-012 proposal',
      txHash: '0x9a8b...12ea',
      amount: '1,200 Voting Power',
      date: 'June 12, 2026',
      icon: Award,
      color: 'text-purple-400'
    }
  ];

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Ledger logs
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Account Activity Feed
        </h1>
        <p className="text-slate-400 text-sm">
          A list of all transaction triggers, smart contract calls, and DAO votes tied to your connected wallet.
        </p>
      </div>

      <div className="space-y-4">
        {activities.map((act, idx) => {
          const Icon = act.icon;
          return (
            <div key={idx} className="glass-panel p-5 rounded-2xl flex items-start gap-4">
              <div className={`p-2.5 bg-slate-950 border border-slate-900 rounded-xl ${act.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm text-slate-200">{act.title}</h3>
                  <div className="flex items-center gap-3 text-[10px] text-slate-500 mt-1">
                    <span className="font-mono">Tx: {act.txHash}</span>
                    <span>•</span>
                    <span>{act.date}</span>
                  </div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-xs font-extrabold text-indigo-400 block">{act.amount}</span>
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-semibold">Volume</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
