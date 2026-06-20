import React, { useState } from 'react';
import { Award, Compass, TrendingUp, HelpCircle } from 'lucide-react';

export default function RewardsCenter() {
  const [claimed, setClaimed] = useState(false);
  const claimable = '120.45 DMARKET';

  const handleClaim = () => {
    setClaimed(true);
    setTimeout(() => {
      setClaimed(false);
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Protocol Vault
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent font-heading">
          Rewards Center
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Stakers, moderators, and active governance voters receive rewards distributed from the DMarket platform vault pools.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Pool 1 */}
        <div className="glass-panel p-8 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-colors">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">
                Staking APR
              </span>
              <span className="text-emerald-400 font-bold text-sm">8.42% APR</span>
            </div>
            <h3 className="font-bold text-base text-slate-200">DMARKET Staking Vault</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Lock your DMARKET governance tokens inside our staking contract to earn continuous compounding yields and reduce your listing fees.
            </p>
          </div>
          <button className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-3 rounded-xl text-xs mt-6 transition-colors">
            Stake Tokens
          </button>
        </div>

        {/* Claim box */}
        <div className="glass-panel p-8 rounded-2xl flex flex-col justify-between border-slate-800 glow-indigo">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded">
                Claimable Yields
              </span>
              <Award className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="font-bold text-base text-slate-200">Pending Activity Rewards</h3>
            <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 py-2">
              {claimed ? '0.00 DMARKET' : claimable}
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Accumulated rewards from escrow fee splits and active moderator validations.
            </p>
          </div>
          <button
            onClick={handleClaim}
            disabled={claimed}
            className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 py-3 rounded-xl text-xs font-bold text-slate-300 mt-6 transition-all duration-300"
          >
            {claimed ? 'Claiming Tokens...' : 'Claim Rewards'}
          </button>
        </div>
      </div>
    </div>
  );
}
