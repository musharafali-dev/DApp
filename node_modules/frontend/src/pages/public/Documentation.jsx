import React from 'react';
import { BookOpen, Code, Terminal, Layers } from 'lucide-react';

export default function Documentation() {
  return (
    <div className="max-w-6xl mx-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Sidebar nav */}
      <div className="lg:col-span-3 space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Developer docs</h3>
        <nav className="space-y-1">
          <a href="#intro" className="block text-sm px-3 py-2 rounded-xl bg-indigo-500/10 text-indigo-400 font-semibold border border-indigo-500/20">Introduction</a>
          <a href="#contracts" className="block text-sm px-3 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors">Smart Contracts</a>
          <a href="#sdk" className="block text-sm px-3 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors">Client SDK</a>
          <a href="#webhooks" className="block text-sm px-3 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors">API & Webhooks</a>
        </nav>
      </div>

      {/* Main doc content */}
      <div className="lg:col-span-9 space-y-12">
        <section id="intro" className="space-y-6">
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase font-bold tracking-widest text-indigo-400">Section 1.0</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100">Protocol Integration</h1>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed">
            DMarket provides a fully decentralized commerce infrastructure. Developers can interact with our contracts directly on-chain or use our REST APIs and SDK wrappers to list products, retrieve reviews, or listen to escrow status updates.
          </p>
          <div className="glass-panel p-6 rounded-2xl flex gap-4">
            <Terminal className="w-6 h-6 text-indigo-400 shrink-0 mt-0.5" />
            <div className="space-y-2 w-full">
              <h4 className="font-bold text-sm">Quick Installation</h4>
              <p className="text-xs text-slate-400">Install the DMarket JavaScript client SDK into your Node or browser project:</p>
              <pre className="bg-slate-950 p-4 rounded-xl text-xs border border-slate-800 text-indigo-300 overflow-x-auto w-full">
                npm install @dmarket/protocol-sdk
              </pre>
            </div>
          </div>
        </section>

        <section id="contracts" className="space-y-6 border-t border-slate-900 pt-8">
          <h2 className="text-2xl font-bold">On-Chain Smart Contracts</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Our contracts are audited and run on Ethereum-compatible networks. All critical interactions (escrow locks, dispute settlement, reviews) are secure and gas-optimized.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <Layers className="w-4 h-4" />
                <span>Marketplace.sol</span>
              </div>
              <p className="text-xs text-slate-400">Handles product listing registry, stock tracking, and item metadata pointers (IPFS).</p>
            </div>
            <div className="glass-panel p-6 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <Code className="w-4 h-4" />
                <span>Escrow.sol</span>
              </div>
              <p className="text-xs text-slate-400">Stores buyer funds and releases payments upon shipping confirmations or moderator intervention.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
