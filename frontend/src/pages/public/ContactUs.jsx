import React, { useState } from 'react';
import { Mail, MessageSquare, ShieldAlert, Send } from 'lucide-react';

export default function ContactUs() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'support', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setForm({ name: '', email: '', subject: 'support', message: '' });
      setSent(false);
    }, 3000);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Contact info */}
      <div className="lg:col-span-5 space-y-8">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
            Support Desk
          </span>
          <h1 className="text-3xl sm:text-5xl font-black mt-4 bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
            Get in touch
          </h1>
          <p className="text-slate-400 text-sm mt-3 leading-relaxed">
            Need support regarding transactions, dispute resolutions, or seller accounts? Our team is available 24/7.
          </p>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl flex items-start gap-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/25">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Email Support</h3>
              <p className="text-xs text-slate-400 mt-1">support@dmarket.io</p>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl flex items-start gap-4">
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/25">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Discord Community</h3>
              <p className="text-xs text-slate-400 mt-1">discord.gg/dmarket-protocol</p>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl flex items-start gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/25">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Report Vulnerability</h3>
              <p className="text-xs text-slate-400 mt-1">security@dmarket.io</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="lg:col-span-7 glass-panel p-8 rounded-2xl glow-indigo">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="Vitalik Buterin"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="vitalik@ethereum.org"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Subject Topic</label>
            <select
              value={form.subject}
              onChange={e => setForm({ ...form, subject: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors text-slate-300"
            >
              <option value="support">Technical Support / Escrow</option>
              <option value="seller">Seller Onboarding</option>
              <option value="security">DAO Proposals & Governance</option>
              <option value="partnership">Partnerships / Enterprise</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Detailed Message</label>
            <textarea
              rows="5"
              required
              value={form.message}
              onChange={e => setForm({ ...form, message: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors resize-none"
              placeholder="Tell us details regarding your issue..."
            />
          </div>

          <button
            type="submit"
            disabled={sent}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
          >
            {sent ? 'Sending Ticket...' : 'Send Message'}
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
