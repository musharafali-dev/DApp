import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Wallet, ShieldCheck, FileText, AlertTriangle, Loader2, Award } from 'lucide-react';
import { parseWeb3Error } from '../utils/errorHelper';

export default function SignUp() {
  const navigate = useNavigate();
  const { isConnected, address, isConnecting, connectWallet } = useWallet();
  const { login, token, user, updateProfile, loading: authLoading } = useAuth();

  // Onboarding Form States
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80');
  
  const [error, setError] = useState('');
  const [signing, setSigning] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Set form fields if user already exists but is updating
  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      if (user.profileImage) setProfileImage(user.profileImage);
    }
  }, [user]);

  // Redirect to dashboard if profile is fully set up
  useEffect(() => {
    if (token && user && user.username && user.email) {
      navigate('/user-dashboard');
    }
  }, [token, user, navigate]);

  const handleWalletConnect = async () => {
    setError('');
    try {
      await connectWallet('metamask');
    } catch (err) {
      setError(parseWeb3Error(err));
    }
  };

  const handleAuth = async () => {
    setError('');
    setSigning(true);
    try {
      await login();
    } catch (err) {
      setError(parseWeb3Error(err));
    } finally {
      setSigning(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await updateProfile({
        username,
        email,
        bio,
        profileImage
      });
      // Success triggers the redirect via useEffect
    } catch (err) {
      setError(parseWeb3Error(err));
    } finally {
      setSubmitting(false);
    }
  };

  const shortenAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const avatarPresets = [
    { name: 'Cyberpunk Red', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80' },
    { name: 'Synthwave Blue', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80' },
    { name: 'Neon Green', url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80' },
    { name: 'OLED Purple', url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80' }
  ];

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 relative bg-grid-mesh">
      {/* Glow background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-purple-500/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="w-full max-w-lg glass-panel p-8 rounded-3xl space-y-8 relative z-10 hover:border-slate-800 transition-all duration-300">
        <div className="text-center space-y-3">
          <div className="mx-auto w-12 h-12 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-2xl flex items-center justify-center">
            <UserPlus className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-100 uppercase tracking-wide">Register Profile</h2>
          <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
            Set up your on-chain identities, configure merchant parameters, and join the network.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!isConnected ? (
          /* Step 1: Connect Wallet */
          <div className="space-y-4">
            <div className="bg-slate-950/40 border border-slate-905 p-5 rounded-2xl space-y-3 text-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Step 1</span>
              <p className="text-slate-350 text-xs">Connect your MetaMask Web3 wallet to authorize a secure session.</p>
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
        ) : !token ? (
          /* Step 2: Sign Signature */
          <div className="space-y-4">
            <div className="bg-slate-950/40 border border-slate-905 p-5 rounded-2xl space-y-3">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block text-center">Step 2</span>
              <div className="flex items-center justify-between text-xs border-b border-slate-900 pb-3">
                <span className="text-slate-500">Connected Wallet:</span>
                <span className="font-mono text-indigo-400 font-bold">{shortenAddress(address)}</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                Sign the security challenge with your wallet signer. This verifies your cryptographic identity and generates a secure session.
              </p>
            </div>

            <button
              onClick={handleAuth}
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
                  <span>Sign & Authenticate Wallet</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Step 3: Complete Profile Details */
          <form onSubmit={handleRegister} className="space-y-6">
            <div className="bg-slate-950/20 border border-slate-905 p-4 rounded-2xl text-[10px] text-slate-500 font-mono space-y-1">
              <div className="flex justify-between">
                <span>Verified Account:</span>
                <span className="text-indigo-400">{shortenAddress(address)}</span>
              </div>
              <div className="flex justify-between">
                <span>Autogranted Role:</span>
                <span className="text-emerald-400 font-bold">Seller Onboarding Active</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-450 uppercase tracking-wider">Username</label>
              <input
                type="text"
                required
                placeholder="e.g. SatoshiCoder"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-purple-500 rounded-xl px-4 py-3 text-xs text-slate-205 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-455 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                required
                placeholder="e.g. developer@dmarket.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-purple-500 rounded-xl px-4 py-3 text-xs text-slate-205 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-450 uppercase tracking-wider">Biography (Optional)</label>
              <textarea
                rows="3"
                placeholder="Tell the community about your specifications, assets, or services..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-purple-500 rounded-xl px-4 py-3 text-xs text-slate-205 outline-none resize-none"
              />
            </div>

            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-450 uppercase tracking-wider block">Select Profile Avatar</label>
              <div className="grid grid-cols-4 gap-2">
                {avatarPresets.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setProfileImage(preset.url)}
                    className={`rounded-xl overflow-hidden border-2 transition-all relative aspect-square flex items-center justify-center bg-slate-950 ${
                      profileImage === preset.url ? 'border-purple-550 border-purple-500' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={preset.url} alt={preset.name} className="object-cover w-full h-full" />
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-650 hover:to-indigo-750 text-white font-bold py-4 rounded-xl transition-all duration-300 active:scale-95 text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-purple-500/10"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4" />
                  <span>Registering Profile...</span>
                </>
              ) : (
                <>
                  <Award className="w-4 h-4" />
                  <span>Complete Onboarding</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="border-t border-slate-900 pt-6 flex justify-between items-center text-xs">
          <span className="text-slate-500">Already registered?</span>
          <Link to="/login" className="text-indigo-400 hover:text-indigo-350 hover:underline font-bold">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
