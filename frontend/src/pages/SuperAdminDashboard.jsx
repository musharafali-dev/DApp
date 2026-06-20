import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/admin';
import { useContract } from '../hooks/useContract';
import { ABIS, CONTRACT_ADDRESSES } from '../services/blockchain';
import {
  ShieldAlert, Settings, ShieldCheck, Database, RefreshCw, Key, Lock, Unlock, PlayCircle, Eye
} from 'lucide-react';

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const escrowContract = useContract('escrow');

  const [activeTab, setActiveTab] = useState('settings');
  const [loading, setLoading] = useState(false);
  const [isContractPaused, setIsContractPaused] = useState(false);

  // Settings states
  const [feeSettings, setFeeSettings] = useState({
    marketplaceFee: '1.0',
    escrowFee: '0.5',
    minStakingRequirement: '1000'
  });

  // Simulated Audit logs
  const auditLogs = [
    { id: 1, action: 'Role Assigned (Moderator)', target: '0x12a3...F21c', timestamp: 'June 18, 2026 14:32:10', status: 'Success' },
    { id: 2, action: 'Contract Method Call (resolveDispute)', target: 'Escrow #102', timestamp: 'June 17, 2026 09:12:45', status: 'Success' },
    { id: 3, action: 'Failed Signature Check', target: '0x9a8b...12ea', timestamp: 'June 16, 2026 23:54:12', status: 'Blocked' }
  ];

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await adminService.updateSettings(feeSettings);
      if (res.success) {
        alert('Platform parameters updated on database.');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePauseToggle = async () => {
    // Escrow contract pause/resume trigger (if Pausable is implemented)
    // Here we can call escrowContract.pause() or resume() if available
    alert(`Triggered pause toggle. Current local paused state: ${!isContractPaused}`);
    setIsContractPaused(!isContractPaused);
  };

  return (
    <div className="space-y-8 py-4 relative bg-grid-mesh">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
            Security Clearance Level: Super Admin
          </span>
          <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent mt-2">
            SuperAdmin Suite
          </h1>
        </div>
      </div>

      {/* Grid Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-900 pb-2">
        {['settings', 'contracts', 'security'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-250 ${
              activeTab === tab 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl glow-indigo space-y-6">
            <h3 className="text-base font-bold text-slate-200">DAO Platform Parameters</h3>
            <form onSubmit={handleUpdateSettings} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Marketplace Fee (%)</label>
                  <input
                    type="text"
                    value={feeSettings.marketplaceFee}
                    onChange={e => setFeeSettings({ ...feeSettings, marketplaceFee: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Escrow Fee (%)</label>
                  <input
                    type="text"
                    value={feeSettings.escrowFee}
                    onChange={e => setFeeSettings({ ...feeSettings, escrowFee: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Min. Staking to Unlock Discounts (DMARKET)</label>
                <input
                  type="text"
                  value={feeSettings.minStakingRequirement}
                  onChange={e => setFeeSettings({ ...feeSettings, minStakingRequirement: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-colors"
              >
                {loading ? 'Updating parameters...' : 'Commit updates'}
              </button>
            </form>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <h3 className="text-base font-bold text-slate-200">Status & Actions</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Escrow Contract Lock:</span>
                <span className={`px-2 py-0.5 rounded font-mono ${isContractPaused ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                  {isContractPaused ? 'PAUSED' : 'ACTIVE'}
                </span>
              </div>
              <button
                onClick={handlePauseToggle}
                className={`w-full py-3 rounded-xl text-xs font-bold transition-all uppercase flex items-center justify-center gap-2 ${
                  isContractPaused 
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {isContractPaused ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {isContractPaused ? 'Unpause Transactions' : 'Pause Transactions'}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'contracts' && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <h3 className="text-base font-bold text-slate-200">Registered Smart Contract Pointers</h3>
          <div className="space-y-4">
            {Object.keys(CONTRACT_ADDRESSES).map((name) => (
              <div key={name} className="glass-panel p-4 rounded-xl flex items-center justify-between text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wide">{name}</span>
                <span className="font-mono text-slate-350">{CONTRACT_ADDRESSES[name] || 'Not Configured'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <h3 className="text-base font-bold text-slate-200">Core Auditing Trails</h3>
          <div className="space-y-4">
            {auditLogs.map((log) => (
              <div key={log.id} className="glass-panel p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-200">{log.action}</h4>
                  <span className="text-[10px] text-slate-500">Target: {log.target} | {log.timestamp}</span>
                </div>
                <span className={`px-2 py-0.5 rounded font-mono text-[10px] border ${
                  log.status === 'Success' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
