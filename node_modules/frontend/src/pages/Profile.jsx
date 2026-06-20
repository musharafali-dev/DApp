import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useWallet } from '../hooks/useWallet';
import { ShieldCheck, User, Star, Loader2 } from 'lucide-react';

export default function Profile() {
  const { user, updateProfile, loading } = useAuth();
  const { address } = useWallet();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      setProfileImage(user.profileImage || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await updateProfile({
        username,
        email,
        bio,
        profileImage
      });
      setSuccessMsg('Profile updated successfully!');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile.');
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 glass-panel rounded-3xl space-y-6">
        <h2 className="text-xl font-bold">Authentication Required</h2>
        <p className="text-slate-400 text-xs">Please connect your wallet and log in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-4 relative bg-grid-mesh">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left Column - Card */}
        <div className="w-full md:w-1/3 glass-panel p-6 rounded-2xl flex flex-col items-center text-center space-y-6">
          <div className="relative">
            <div className="h-24 w-24 rounded-full bg-slate-950 border border-slate-900 flex items-center justify-center overflow-hidden">
              {profileImage ? (
                <img src={profileImage} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-12 w-12 text-slate-700" />
              )}
            </div>
            {user.isVerified && (
              <span className="absolute bottom-0 right-0 bg-indigo-500 text-slate-950 p-1.5 rounded-full border border-slate-900 flex items-center justify-center" title="Verified Seller">
                <ShieldCheck className="w-4 h-4 text-slate-950 fill-current" />
              </span>
            )}
          </div>

          <div className="space-y-1 w-full">
            <h3 className="text-base font-bold text-slate-200">{user.username || 'Anonymous merchant'}</h3>
            <p className="text-[10px] font-mono text-slate-500 break-all">{address}</p>
          </div>

          <div className="w-full border-t border-slate-900 pt-4 flex flex-col gap-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Status</span>
              <span className={user.isVerified ? 'text-indigo-400 font-bold' : 'text-slate-400'}>
                {user.isVerified ? 'Verified Account' : 'Unverified Account'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">User Roles</span>
              <div className="flex gap-1">
                {user.roles?.map(role => (
                  <span key={role} className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded text-[9px] font-bold border border-indigo-500/20 uppercase font-mono">
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {user.reputation && (
            <div className="w-full border-t border-slate-900 pt-4 space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-left">On-Chain Reputation</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 text-center">
                  <div className="text-lg font-bold text-slate-200">{user.reputation.totalReviews || 0}</div>
                  <div className="text-[9px] text-slate-500 uppercase font-semibold">Reviews</div>
                </div>
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 text-center">
                  <div className="text-lg font-bold text-amber-400 flex items-center justify-center gap-0.5">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>{user.reputation.averageRating ? (user.reputation.averageRating / 100).toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="text-[9px] text-slate-500 uppercase font-semibold">Rating</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Form */}
        <div className="flex-1 glass-panel p-8 rounded-2xl space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-100 uppercase tracking-wide">Profile Settings</h2>
            <p className="text-slate-450 text-xs mt-1">Update public merchant profile metadata and email updates.</p>
          </div>

          {successMsg && (
            <div className="bg-emerald-500/10 text-emerald-400 p-4 rounded-xl border border-emerald-500/25 text-xs">
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/25 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                placeholder="Enter username"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                placeholder="Enter email address"
              />
              <p className="text-[9px] text-slate-500 font-mono">Provide an active email address to enable seller role and receive order updates.</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avatar Image URL</label>
              <input
                type="url"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none"
                placeholder="https://example.com/avatar.jpg"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Biography (Bio)</label>
              <textarea
                rows="4"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-200 outline-none resize-none"
                placeholder="Describe your business, shipping times, refund policies, etc."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold py-4 rounded-xl transition-all duration-300 active:scale-95 text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4" />
                  <span>Saving Profile Changes...</span>
                </>
              ) : (
                <span>Save Profile Changes</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
