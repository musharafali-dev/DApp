import React, { useState } from 'react';
import { Compass, Code, Smartphone, Gift, Layers, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CategoryExplorer() {
  const categories = [
    { name: 'Software', count: 124, icon: Code, color: 'text-indigo-400' },
    { name: 'Electronics', count: 98, icon: Smartphone, color: 'text-cyan-400' },
    { name: 'Collectibles', count: 47, icon: Gift, color: 'text-purple-400' },
    { name: 'Domains', count: 32, icon: Layers, color: 'text-emerald-400' },
    { name: 'Assets & Datasets', count: 19, icon: Database, color: 'text-amber-400' }
  ];

  return (
    <div className="space-y-8 py-8">
      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Listing Indexes
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Category Explorer
        </h1>
        <p className="text-slate-400 text-sm max-w-xl">
          Browse digital goods, templates, hardware, and assets categorized to help you secure the ideal items.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {categories.map((cat, idx) => {
          const Icon = cat.icon;
          return (
            <Link
              key={idx}
              to={`/marketplace?category=${cat.name}`}
              className="glass-panel-interactive p-6 rounded-2xl text-center flex flex-col items-center justify-center gap-4 cursor-pointer"
            >
              <div className={`p-4 bg-slate-950 border border-slate-900 rounded-2xl ${cat.color} group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-200">{cat.name}</h3>
                <span className="text-[10px] text-slate-500 mt-1 block">{cat.count} active listings</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
