import React from 'react';
import { Eye, Bell, ArrowRight, TrendingDown } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SavedProducts() {
  const saved = [
    {
      id: '1',
      title: 'Solidity Governance Vault Template',
      basePrice: '0.12 ETH',
      currentPrice: '0.10 ETH',
      alertThreshold: '0.11 ETH',
      priceDrop: true
    },
    {
      id: '2',
      title: 'ENS Premium Hub Domain Proxy',
      basePrice: '0.50 ETH',
      currentPrice: '0.50 ETH',
      alertThreshold: '0.45 ETH',
      priceDrop: false
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Market Monitors
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Saved Listings & Alerts
        </h1>
        <p className="text-slate-400 text-sm">
          Monitor pricing fluctuations on key listings. Receive email or wallet alerts when bids drop below threshold targets.
        </p>
      </div>

      <div className="space-y-4">
        {saved.map((item, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <h3 className="font-bold text-sm text-slate-200">{item.title}</h3>
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span>Base Price: {item.basePrice}</span>
                <span>Alert Trigger: &lt; {item.alertThreshold}</span>
              </div>
            </div>

            <div className="flex items-center gap-6 self-start md:self-auto">
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">Current Bids</span>
                <span className={`font-mono text-sm font-extrabold ${item.priceDrop ? 'text-emerald-400' : 'text-slate-300'}`}>
                  {item.currentPrice}
                  {item.priceDrop && <span className="text-[10px] ml-1 font-bold">(-16%)</span>}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-indigo-400 transition-colors">
                  <Bell className="w-4 h-4" />
                </button>
                <Link
                  to={`/product/${item.id}`}
                  className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold p-2.5 rounded-xl transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
