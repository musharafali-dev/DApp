import React, { useState } from 'react';
import { Send, FileText, CheckCircle, Clock } from 'lucide-react';

export default function TicketSystem() {
  const [tickets, setTickets] = useState([
    { id: 1042, subject: 'Escrow Funds Lock Delay', status: 'open', date: 'June 18, 2026' },
    { id: 1018, subject: 'Refund on Disputed Domain Listing', status: 'closed', date: 'June 10, 2026' }
  ]);
  const [form, setForm] = useState({ subject: '', txHash: '', msg: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setTickets([
      { id: Date.now().toString().slice(-4), subject: form.subject, status: 'open', date: 'Just now' },
      ...tickets
    ]);
    setForm({ subject: '', txHash: '', msg: '' });
  };

  return (
    <div className="max-w-5xl mx-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Form */}
      <div className="lg:col-span-7 glass-panel p-8 rounded-2xl glow-indigo">
        <h2 className="text-xl font-bold mb-6">Open Support Ticket</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase">Subject Topic</label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={e => setForm({ ...form, subject: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
              placeholder="e.g. Escrow payout error"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase">Transaction Hash (Optional)</label>
            <input
              type="text"
              value={form.txHash}
              onChange={e => setForm({ ...form, txHash: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 font-mono"
              placeholder="e.g. 0xef3a...1092"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase">Explain details</label>
            <textarea
              rows="4"
              required
              value={form.msg}
              onChange={e => setForm({ ...form, msg: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 resize-none"
              placeholder="Please provide full details..."
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 uppercase tracking-wider"
          >
            Submit Ticket
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* History */}
      <div className="lg:col-span-5 space-y-6">
        <h2 className="text-xl font-bold">Ticket History</h2>
        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="glass-panel p-5 rounded-2xl flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-mono">#TK-{t.id}</span>
                <h4 className="font-bold text-sm text-slate-200 leading-snug">{t.subject}</h4>
                <span className="text-[10px] text-slate-500 block">{t.date}</span>
              </div>
              <div className="shrink-0">
                {t.status === 'open' ? (
                  <span className="flex items-center gap-1 text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full font-semibold uppercase">
                    <Clock className="w-3.5 h-3.5" />
                    Open
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-semibold uppercase">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Resolved
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
