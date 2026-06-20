import React from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, Users, Target, ArrowRight, Zap, Award, BarChart2, CheckCircle2, 
  ShoppingBag, ShieldCheck, Hammer, Sparkles, Cpu
} from 'lucide-react';

export default function Home() {
  const { isConnected, connectWallet } = useWallet();
  const { user } = useAuth();

  const metrics = [
    { label: 'Total Volume', value: '$24.5M ETH' },
    { label: 'Settled Escrows', value: '18,400+' },
    { label: 'Registered Sellers', value: '4,200' },
    { label: 'Moderators Pool', value: '180' }
  ];

  const roles = [
    {
      title: 'Buyers & Collectors',
      icon: <ShoppingBag className="w-5 h-5 text-indigo-400" />,
      desc: 'Purchase digital assets, electronics, or services using smart contract escrow security. Release funds only after validating delivery, or raise disputes if shipment standards are missed.',
      link: '/marketplace',
      linkText: 'Browse Marketplace'
    },
    {
      title: 'Merchants & Sellers',
      icon: <Award className="w-5 h-5 text-purple-400" />,
      desc: 'Mint your products directly on-chain, manage decentralized inventory, update logistics/tracking codes, and grow your immutable reputation score calculated directly by smart contracts.',
      link: '/dashboard',
      linkText: 'Merchant Console'
    },
    {
      title: 'Dispute Moderators',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      desc: 'Mediate locked escrow conflicts. Inspect shipment logs, check communication hashes, and cast binding settlements to split escrow percentages between merchants and buyers.',
      link: '/admin',
      linkText: 'Mediation Hub'
    },
    {
      title: 'DAO Administrators',
      icon: <Hammer className="w-5 h-5 text-amber-400" />,
      desc: 'Govern protocol parameter settings. Stake DMARKET tokens, adjust platform fee structures, nominate moderators, and sponsor updates to the marketplace contract interfaces.',
      link: '/governance',
      linkText: 'DAO Governance'
    }
  ];

  const steps = [
    {
      step: '01',
      title: 'Connect Web3 Wallet',
      desc: 'Integrate your MetaMask account to access the decentralized ledger.'
    },
    {
      step: '02',
      title: 'Sign & Onboard',
      desc: 'Submit a cryptographic signature to verify ownership and complete your profile.'
    },
    {
      step: '03',
      title: 'Transact Securely',
      desc: 'Buy, list, review, or mediate with fully automated escrow smart contract rules.'
    }
  ];

  return (
    <div className="space-y-32 py-12 relative overflow-hidden bg-grid-mesh">
      {/* Background decoration glows */}
      <div className="absolute top-20 left-10 w-96 h-96 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-[800px] right-10 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto space-y-8 pt-16 relative z-10 px-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 uppercase tracking-widest font-heading mb-4 animate-pulse">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          DMarket Protocol Active
        </span>
        
        <h1 className="text-4xl sm:text-7xl font-black tracking-wider leading-none bg-gradient-to-r from-slate-100 via-indigo-300 to-purple-400 bg-clip-text text-transparent font-heading">
          The Trustless Web3 Marketplace
        </h1>
        
        <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          DMarket is an enterprise-grade hybrid dCommerce platform. Lock funds in secure escrow contracts, establish immutable reputation profiles, and cast votes in DAO governance.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
          <Link
            to="/marketplace"
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold px-10 py-4 rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/10 active:scale-95 text-center text-xs tracking-widest uppercase font-heading"
          >
            Enter Marketplace
          </Link>
          {!isConnected ? (
            <Link
              to="/login"
              className="w-full sm:w-auto bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-200 font-semibold px-10 py-4 rounded-xl transition-all duration-300 active:scale-95 text-center text-xs tracking-widest uppercase font-heading"
            >
              Sign In / Connect
            </Link>
          ) : !user ? (
            <Link
              to="/login"
              className="w-full sm:w-auto bg-indigo-650 hover:bg-indigo-750 text-white font-semibold px-10 py-4 rounded-xl transition-all duration-300 active:scale-95 text-center text-xs tracking-widest uppercase font-heading border border-indigo-500/25 text-glow-indigo animate-pulse"
            >
              Verify Signature
            </Link>
          ) : (
            <Link
              to="/user-dashboard"
              className="w-full sm:w-auto bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-200 font-semibold px-10 py-4 rounded-xl transition-all duration-300 active:scale-95 text-center text-xs tracking-widest uppercase font-heading"
            >
              Go to Dashboard
            </Link>
          )}
        </div>
      </div>

      {/* Metrics Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto relative z-10 px-4">
        {metrics.map((m, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl text-center glow-indigo hover:border-slate-800 transition-colors">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-100 mb-1">
              {m.value}
            </div>
            <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
              {m.label}
            </div>
          </div>
        ))}
      </div>

      {/* Roles & Journeys Section */}
      <div className="max-w-6xl mx-auto relative z-10 px-4 space-y-16">
        <div className="text-center space-y-4">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">Custom Portals</span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-wide">Tailored User Roles</h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
            DMarket accommodates the needs of every participant in the decentralized network ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {roles.map((role, idx) => (
            <div key={idx} className="glass-panel p-8 rounded-3xl flex flex-col justify-between space-y-6 hover:border-slate-700/60 transition-all duration-300 group hover:shadow-xl hover:shadow-indigo-950/5">
              <div className="space-y-4">
                <div className="w-10 h-10 bg-slate-950 border border-slate-900 rounded-xl flex items-center justify-center">
                  {role.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-100 uppercase tracking-wide group-hover:text-indigo-455 group-hover:text-indigo-400 transition-colors">
                  {role.title}
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed">
                  {role.desc}
                </p>
              </div>
              <Link 
                to={role.link} 
                className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-400 hover:text-indigo-305 transition-colors uppercase tracking-widest font-heading self-start"
              >
                <span>{role.linkText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* How it Works Section */}
      <div className="bg-slate-950/40 border-y border-slate-900 py-24 relative z-10 px-4">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-wide">How the Protocol Works</h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
              Step-by-step cryptographic onboarding to ensure security and trust.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, idx) => (
              <div key={idx} className="relative bg-slate-950 border border-slate-900 p-8 rounded-2xl space-y-4">
                <span className="absolute -top-6 left-6 font-mono text-5xl font-black text-indigo-500/10">
                  {s.step}
                </span>
                <h3 className="text-base font-bold text-slate-200 mt-2">{s.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Protocols & Safety Section */}
      <div className="max-w-6xl mx-auto relative z-10 px-4 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-6">
          <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-2xl flex items-center justify-center">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-wide leading-tight">Secured by On-Chain Smart Contracts</h2>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            All code in the DMarket suite undergoes strict verification. Payment balances reside locked under state conditions on the Ethereum network, releasing automatically or settling disputes via multisig mediation parameters.
          </p>
          <ul className="space-y-3">
            {[
              'Funds locked securely in escrow state contracts',
              'Seller trust and score computed strictly on-chain',
              'Proposal checks and parameter voting governed by DMARKET token holders',
              'Automatic escrow timeout release at 7-day threshold limit'
            ].map((item, idx) => (
              <li key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-450 text-emerald-400 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="glass-panel p-8 rounded-3xl relative overflow-hidden flex flex-col justify-center h-80 bg-slate-950/20 hover:border-slate-800 transition-colors">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 mix-blend-color-dodge" />
          <div className="space-y-4 text-center relative z-10">
            <Sparkles className="w-8 h-8 text-indigo-400 mx-auto animate-bounce" />
            <h3 className="text-xl font-bold text-slate-100 uppercase tracking-wide">Ready to Get Started?</h3>
            <p className="text-slate-400 text-xs max-w-xs mx-auto">
              Initialize your profile, connect MetaMask, and start trading web3 assets securely today.
            </p>
            <div className="pt-4">
              <Link
                to="/signup"
                className="inline-block bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold px-8 py-3.5 rounded-xl text-xs uppercase tracking-widest transition-all duration-300 active:scale-95 shadow-lg shadow-indigo-500/10"
              >
                Register Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
