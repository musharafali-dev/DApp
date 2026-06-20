import React from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '../../hooks/useWallet';
import { useAuth } from '../../context/AuthContext';

export default function ConnectWallet() {
  const { isConnected, address, balance, isConnecting, connectWallet, disconnectWallet } = useWallet();
  const { user } = useAuth();

  const shortenAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  if (isConnecting) {
    return (
      <button disabled className="bg-slate-900 text-slate-400 px-4 py-2 rounded-xl font-medium text-xs flex items-center space-x-2 border border-slate-800">
        <svg className="animate-spin h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span>Connecting wallet...</span>
      </button>
    );
  }

  if (isConnected && address) {
    if (!user) {
      return (
        <div className="flex items-center space-x-2">
          <Link
            to="/login"
            className="bg-indigo-600 hover:bg-indigo-750 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 active:scale-95 uppercase tracking-wider"
          >
            Authenticate
          </Link>
          <button
            onClick={disconnectWallet}
            className="bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white px-3 py-2 rounded-xl border border-red-500/20 text-xs font-bold transition-all duration-300 active:scale-95 uppercase tracking-wider"
          >
            Disconnect
          </button>
        </div>
      );
    }

    return (
      <div className="flex items-center space-x-2">
        <div className="hidden sm:flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono font-semibold">
          <span className="hidden xl:inline text-indigo-400 mr-2">{parseFloat(balance).toFixed(4)} ETH</span>
          <span className="hidden xl:inline text-slate-800">|</span>
          <span className="text-slate-300 xl:ml-2">{shortenAddress(address)}</span>
        </div>
        <button
          onClick={disconnectWallet}
          className="bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-xl border border-red-500/20 text-xs font-bold transition-all duration-300 uppercase tracking-wider"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => connectWallet('metamask')}
      className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 border border-indigo-400/20 active:scale-95 uppercase tracking-wider"
    >
      Connect Wallet
    </button>
  );
}
