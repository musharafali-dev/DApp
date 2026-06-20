import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { useAuth } from '../context/AuthContext';
import { KeyRound, ShieldCheck, Wallet, ArrowRight, AlertTriangle, Loader2 } from 'lucide-react';
import { parseWeb3Error } from '../utils/errorHelper';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isConnected, address, isConnecting, connectWallet } = useWallet();
  const { login, token, user, loading: authLoading } = useAuth();
  const [error, setError] = useState('');
  const [signing, setSigning] = useState(false);

  const redirectUrl = searchParams.get('redirect') || '/marketplace';

  // Automatically redirect if already authenticated
  useEffect(() => {
    if (token && user) {
      navigate(redirectUrl);
    }
  }, [token, user, navigate, redirectUrl]);

  const handleWalletConnect = async () => {
    setError('');
    try {
      await connectWallet('metamask');
    } catch (err) {
      setError(parseWeb3Error(err));
    }
  };

  const handleLogin = async () => {
    setError('');
    setSigning(true);
    try {
      await login();
      // Success will trigger the redirect in useEffect
    } catch (err) {
      setError(parseWeb3Error(err));
    } finally {
      setSigning(false);
    }
  };

  const shortenAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 relative bg-grid-mesh">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-md glass-panel p-8 rounded-3xl space-y-8 relative z-10 hover:border-slate-800 transition-all duration-300">
        <div className="text-center space-y-3">
          <div className="mx-auto w-12 h-12 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-2xl flex items-center justify-center">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-100 uppercase tracking-wide">Web3 Authentication</h2>
          <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
            DMarket uses cryptographic wallet signatures to log in securely without email/passwords.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-6">
          {!isConnected ? (
            /* Step 1: Connect Wallet */
            <div className="space-y-4">
              <div className="bg-slate-950/40 border border-slate-905 p-5 rounded-2xl space-y-3 text-center">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Step 1</span>
                <p className="text-slate-350 text-xs">Connect your Ethereum browser wallet (MetaMask) to start the authentication sequence.</p>
              </div>

              <button
                onClick={handleWalletConnect}
                disabled={isConnecting}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold py-4 rounded-xl transition-all duration-300 active:scale-95 text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4" />
                    <span>Connecting metamask...</span>
                  </>
                ) : (
                  <>
                    <Wallet className="w-4 h-4" />
                    <span>Connect Web3 Wallet</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Step 2: Sign Message */
            <div className="space-y-4">
              <div className="bg-slate-950/40 border border-slate-905 p-5 rounded-2xl space-y-3">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block text-center">Step 2</span>
                <div className="flex items-center justify-between text-xs border-b border-slate-900 pb-3">
                  <span className="text-slate-500">Connected Account:</span>
                  <span className="font-mono text-indigo-400 font-bold">{shortenAddress(address)}</span>
                </div>
                <p className="text-slate-355 text-slate-400 text-xs leading-relaxed">
                  Now, sign a one-time random challenge with your wallet signer to prove ownership. No gas or transaction fees required.
                </p>
              </div>

              <button
                onClick={handleLogin}
                disabled={signing || authLoading}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold py-4 rounded-xl transition-all duration-300 active:scale-95 text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10"
              >
                {signing || authLoading ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4" />
                    <span>Requesting signature...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sign Security Challenge</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="border-t border-slate-900 pt-6 flex justify-between items-center text-xs">
            <span className="text-slate-500">First time using DMarket?</span>
            <Link to="/signup" className="text-indigo-400 hover:text-indigo-305 hover:underline font-bold flex items-center gap-1">
              <span>Register Profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
