import React from 'react';
import { BookOpen, Calendar, Clock, ArrowRight } from 'lucide-react';

export default function Blog() {
  const posts = [
    {
      title: 'How to Secure Your Decentralized Marketplace Storefront',
      desc: 'Learn the best practices of managing keys, handling client-side signatures, and auditing escrow contract state variables.',
      date: 'June 18, 2026',
      readTime: '6 min read',
      tag: 'Security'
    },
    {
      title: 'DMarket DIP-012 Proposal Passes: Platform Fees Cut to 0.8%',
      desc: 'The community has voted. Find out how this listing fee reduction affects sellers, staking rewards, and governance treasury payouts.',
      date: 'June 14, 2026',
      readTime: '4 min read',
      tag: 'DAO News'
    },
    {
      title: 'Optimizing Solidity Gas Costs in Escrow Settlements',
      desc: 'An in-depth look at our updated Escrow contract mechanisms and how we shaved 15,000 gas off dispute settlements.',
      date: 'May 28, 2026',
      readTime: '9 min read',
      tag: 'Tech Deepdive'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Protocol Publications
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          The DMarket Journal
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          Deep dives, technical reviews, proposal announcements, and Web3 merchant guides from our core contributors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {posts.map((post, idx) => (
          <div key={idx} className="glass-panel-interactive p-6 rounded-2xl flex flex-col justify-between cursor-pointer">
            <div className="space-y-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                {post.tag}
              </span>
              <h3 className="font-bold text-base text-slate-150 leading-snug hover:text-indigo-400 transition-colors">
                {post.title}
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">{post.desc}</p>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-6 border-t border-slate-900/60 mt-6">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{post.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{post.readTime}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
