import React, { useState } from 'react';
import { Share2, Users, Award, Copy, Check } from 'lucide-react';

export default function ReferralProgram() {
  const [copied, setCopied] = useState(false);
  const refLink = 'https://dmarket.io/ref/0x8F5AD231';

  const stats = [
    { label: 'Total Referred', value: '14 Wallets' },
    { label: 'Tokens Earned', value: '450 DMARKET' },
    { label: 'Commission Tier', value: '5% (Silver)' }
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(refLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Growth Engine
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Referral Program
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Share your referral link with merchants or buyers. Earn 5% on every listing fee collected from their settled orders.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((s, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-2xl text-center">
            <div className="text-xl font-extrabold text-indigo-400 mb-1">{s.value}</div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Link box */}
      <div className="glass-panel p-8 rounded-2xl space-y-6 glow-indigo">
        <h3 className="text-base font-bold text-slate-200">Your Referral link</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            readOnly
            value={refLink}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-slate-350 focus:outline-none"
          />
          <button
            onClick={handleCopy}
            className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold px-6 py-3 rounded-xl transition-colors text-xs flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied Link
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Link
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
