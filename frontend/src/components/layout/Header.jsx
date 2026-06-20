import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../services/store';
import ConnectWallet from '../wallet/ConnectWallet';
import { Bell, Search, Menu, X, Heart, ArrowLeftRight, ShoppingCart } from 'lucide-react';

export default function Header() {
  const { user } = useAuth();
  const { notifications, wishlist, comparison, cart, setCartOpen } = useStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;
  const cartTotalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/marketplace?search=${encodeURIComponent(searchVal)}`);
    }
  };

  const isSeller = user?.roles?.includes('seller');
  const isAdmin = user?.roles?.includes('admin');
  const isModerator = user?.roles?.includes('moderator');
  const isSuperAdmin = user?.roles?.includes('super-admin');

  const navLinkClass = ({ isActive }) => 
    `text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:text-indigo-400 ${
      isActive ? 'text-indigo-400 text-glow-indigo' : 'text-slate-350'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-slate-950/75 backdrop-blur-xl border-b border-slate-900">
      <div className="container mx-auto px-4 py-4 max-w-7xl flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 shrink-0">
          <span className="text-lg font-black bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent tracking-widest font-heading">
            DMARKET
          </span>
          <span className="bg-indigo-500/10 text-indigo-400 text-[9px] px-2 py-0.5 rounded-full font-mono font-semibold uppercase border border-indigo-500/20">
            Protocol
          </span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden xl:flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 w-64 max-w-xs focus-within:border-indigo-500/80 transition-colors">
          <Search className="w-4 h-4 text-slate-500 mr-2" />
          <input
            type="text"
            placeholder="Search listings..."
            value={searchVal}
            onChange={e => setSearchVal(e.target.value)}
            className="bg-transparent border-none focus:outline-none text-xs text-slate-200 placeholder-slate-500 w-full"
          />
        </form>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-6">
          <NavLink to="/" className={navLinkClass}>Home</NavLink>
          <NavLink to="/marketplace" className={navLinkClass}>Marketplace</NavLink>
          {user && (
            <>
              <NavLink to="/user-dashboard" className={navLinkClass}>User Hub</NavLink>
              {(isSeller || isAdmin || isSuperAdmin) && (
                <NavLink to="/dashboard" className={navLinkClass}>Merchant Hub</NavLink>
              )}
              <NavLink to="/orders" className={navLinkClass}>Orders</NavLink>
              {(isAdmin || isModerator || isSuperAdmin) && (
                <NavLink to="/governance" className={navLinkClass}>DAO</NavLink>
              )}
              {(isAdmin || isModerator || isSuperAdmin) && (
                <NavLink to="/admin" className={navLinkClass}>Admin</NavLink>
              )}
              {isSuperAdmin && (
                <NavLink to="/super-admin" className={navLinkClass}>SuperAdmin</NavLink>
              )}
            </>
          )}
        </nav>

        {/* Right side buttons */}
        <div className="flex items-center space-x-3">
          {/* Wishlist */}
          {user && (
            <Link to="/wishlist" className="p-2 bg-slate-900 border border-slate-800 rounded-xl hover:border-indigo-500/50 hover:bg-slate-850 text-slate-400 hover:text-indigo-400 transition-all relative">
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-500 text-slate-950 text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
          )}

          {/* Comparison */}
          {user && comparison.length > 0 && (
            <Link to="/compare" className="p-2 bg-slate-900 border border-slate-800 rounded-xl hover:border-indigo-500/50 hover:bg-slate-850 text-slate-400 hover:text-indigo-400 transition-all relative">
              <ArrowLeftRight className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 bg-purple-500 text-slate-950 text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                {comparison.length}
              </span>
            </Link>
          )}

          {/* Cart Icon */}
          {user && (
            <button
              onClick={() => setCartOpen(true)}
              className="p-2 bg-slate-900 border border-slate-800 rounded-xl hover:border-indigo-500/50 hover:bg-slate-850 text-slate-400 hover:text-indigo-400 transition-all relative"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartTotalQty > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-500 text-slate-950 text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {cartTotalQty}
                </span>
              )}
            </button>
          )}

          {/* Notifications */}
          {user && (
            <Link to="/notifications" className="p-2 bg-slate-900 border border-slate-800 rounded-xl hover:border-indigo-500/50 hover:bg-slate-850 text-slate-400 hover:text-indigo-400 transition-all relative">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}

          <ConnectWallet />

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-indigo-400"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-900 bg-slate-950 px-4 py-4 space-y-4">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 w-full">
            <Search className="w-4 h-4 text-slate-500 mr-2" />
            <input
              type="text"
              placeholder="Search listings..."
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-xs text-slate-200 placeholder-slate-500 w-full"
            />
          </form>

          {/* Mobile Nav Links */}
          <nav className="flex flex-col space-y-3">
            <NavLink to="/" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>Home</NavLink>
            <NavLink to="/marketplace" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>Marketplace</NavLink>
            {user && (
              <>
                <NavLink to="/user-dashboard" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>User Hub</NavLink>
                {(isSeller || isAdmin || isSuperAdmin) && (
                  <NavLink to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>Merchant Hub</NavLink>
                )}
                <NavLink to="/orders" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>Orders</NavLink>
                {(isAdmin || isModerator || isSuperAdmin) && (
                  <NavLink to="/governance" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>DAO</NavLink>
                )}
                {(isAdmin || isModerator || isSuperAdmin) && (
                  <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>Admin Panel</NavLink>
                )}
                {isSuperAdmin && (
                  <NavLink to="/super-admin" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>SuperAdmin</NavLink>
                )}
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
