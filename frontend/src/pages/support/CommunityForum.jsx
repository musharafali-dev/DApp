import React from 'react';
import { MessageSquare, Users, Eye, ArrowUp } from 'lucide-react';

export default function CommunityForum() {
  const threads = [
    {
      title: 'Should we deploy DMarket escrow to Arbitrum or Base next?',
      author: '0x8F5A...D231',
      replies: 42,
      views: 310,
      upvotes: 89,
      tag: 'DAO Proposals'
    },
    {
      title: 'Guide: Setting up your local Hardhat node for custom dev testnets',
      author: '0x12a3...F21c',
      replies: 15,
      views: 184,
      upvotes: 45,
      tag: 'Tutorials'
    },
    {
      title: 'Request: Multi-sig wallets support inside checkout pages',
      author: '0x9a8b...12ea',
      replies: 8,
      views: 74,
      upvotes: 21,
      tag: 'Feature Requests'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          DAO Coordination
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent font-heading">
          Community Forums
        </h1>
        <p className="text-slate-400 text-sm">
          Discuss technical improvements, community proposals, and support questions with other merchants.
        </p>
      </div>

      <div className="space-y-4">
        {threads.map((thread, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-400">
                {thread.tag}
              </span>
              <h3 className="font-bold text-sm text-slate-200">{thread.title}</h3>
              <span className="text-[10px] text-slate-500 block">Created by: {thread.author}</span>
            </div>

            <div className="flex items-center gap-6 self-start md:self-auto text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <ArrowUp className="w-4 h-4 text-indigo-400" />
                <span>{thread.upvotes}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>{thread.replies}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                <span>{thread.views}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
