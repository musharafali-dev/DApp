import React from 'react';
import { FileText, Compass, Search, ArrowRight } from 'lucide-react';

export default function KnowledgeBase() {
  const sections = [
    {
      title: 'Merchant Onboarding',
      items: [
        'How to list digital goods',
        'Configuring your store delivery window',
        'Withdrawing staking rewards'
      ]
    },
    {
      title: 'Escrow Operations',
      items: [
        'How to verify delivery as a buyer',
        'Raising disputes on faulty listings',
        'Escrow timelocks explained'
      ]
    },
    {
      title: 'DAO & Tokens',
      items: [
        'Staking DMARKET for fee discounts',
        'How to vote on active proposals',
        'Adding customized proposals'
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Developer Support
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Knowledge Base
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Deep-dives, tutorials, and configuration guides to help you maximize your Web3 commerce capabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {sections.map((section, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-200 border-b border-slate-900 pb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              {section.title}
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              {section.items.map((item, i) => (
                <li key={i} className="hover:text-indigo-400 cursor-pointer flex items-center gap-1">
                  <ArrowRight className="w-3.5 h-3.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
