import React from 'react';
import { Briefcase, MapPin, DollarSign, ArrowRight } from 'lucide-react';

export default function Careers() {
  const jobs = [
    {
      title: 'Senior Solidity Architect',
      dept: 'Engineering',
      location: 'Remote (Worldwide)',
      salary: '$140k - $200k + DAO Token Pool',
      type: 'Full-time'
    },
    {
      title: 'Senior Frontend Engineer (React / Ethers)',
      dept: 'Engineering',
      location: 'Remote (Europe / Americas)',
      salary: '$110k - $160k + DAO Token Pool',
      type: 'Full-time'
    },
    {
      title: 'Product UI/UX Architect',
      dept: 'Product & Design',
      location: 'Remote',
      salary: '$95k - $140k + DAO Token Pool',
      type: 'Full-time'
    },
    {
      title: 'Community Lead & Developer Advocate',
      dept: 'Marketing & Community',
      location: 'Remote (Asia / Europe)',
      salary: '$70k - $100k + Token Incentives',
      type: 'Full-time'
    }
  ];

  return (
    <div className="space-y-12 py-8 max-w-4xl mx-auto">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Join the DAO
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Shape the Future of Commerce
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          We are a fully decentralized team of developers, researchers, and designers building the foundational protocol for peer-to-peer web3 trade.
        </p>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold tracking-wide border-b border-slate-800 pb-2">Open Protocols</h2>
        <div className="space-y-4">
          {jobs.map((job, idx) => (
            <div
              key={idx}
              className="glass-panel-interactive p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  {job.dept}
                </span>
                <h3 className="text-lg font-bold text-slate-100">{job.title}</h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <DollarSign className="w-3.5 h-3.5" />
                    {job.salary}
                  </span>
                  <span>{job.type}</span>
                </div>
              </div>
              <button className="self-start md:self-auto bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-2">
                Apply Position
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
