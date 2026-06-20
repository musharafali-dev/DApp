import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 py-12 relative z-10">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {/* Logo & Description */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-base font-extrabold bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent tracking-widest font-heading">
                DMARKET
              </span>
            </Link>
            <p className="text-slate-500 text-xs leading-relaxed max-w-xs">
              Autonomous commerce infrastructure driving secure Web3 trade, on-chain deposits escrow, and decentralized DAO settlements.
            </p>
          </div>

          {/* Marketplace Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-heading">Marketplace</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li><Link to="/marketplace" className="hover:text-indigo-400 transition-colors">Catalog</Link></li>
              <li><Link to="/collections" className="hover:text-indigo-400 transition-colors">Curated Collections</Link></li>
              <li><Link to="/trending" className="hover:text-indigo-400 transition-colors">Trending Products</Link></li>
              <li><Link to="/sellers" className="hover:text-indigo-400 transition-colors">Verified Sellers</Link></li>
              <li><Link to="/categories" className="hover:text-indigo-400 transition-colors">Categories</Link></li>
            </ul>
          </div>

          {/* Company Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-heading">Protocol</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li><Link to="/about" className="hover:text-indigo-400 transition-colors">About Us</Link></li>
              <li><Link to="/careers" className="hover:text-indigo-400 transition-colors">Careers</Link></li>
              <li><Link to="/roadmap" className="hover:text-indigo-400 transition-colors">Roadmap</Link></li>
              <li><Link to="/blog" className="hover:text-indigo-400 transition-colors">Blog</Link></li>
              <li><Link to="/press" className="hover:text-indigo-400 transition-colors">Press Assets</Link></li>
            </ul>
          </div>

          {/* Support Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-heading">Developer Desk</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li><Link to="/docs" className="hover:text-indigo-400 transition-colors">Documentation</Link></li>
              <li><Link to="/whitepaper" className="hover:text-indigo-400 transition-colors">Whitepaper</Link></li>
              <li><Link to="/faq" className="hover:text-indigo-400 transition-colors">FAQ</Link></li>
              <li><Link to="/support/tickets" className="hover:text-indigo-400 transition-colors">Help Tickets</Link></li>
              <li><Link to="/support/forum" className="hover:text-indigo-400 transition-colors">DAO Forums</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom area */}
        <div className="border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[10px] uppercase font-semibold tracking-wider">
          <div className="mb-4 sm:mb-0">
            &copy; {new Date().getFullYear()} DMarket Protocol. All rights reserved.
          </div>
          <div className="flex space-x-6">
            <Link to="/contact" className="hover:text-indigo-400 transition-colors">Contact Support</Link>
            <Link to="/governance-overview" className="hover:text-indigo-400 transition-colors">DAO Parameters</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
