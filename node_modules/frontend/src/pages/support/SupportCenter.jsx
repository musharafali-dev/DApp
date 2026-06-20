import React from 'react';
import { HelpCircle, FileText, MessageSquare, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SupportCenter() {
  const cards = [
    {
      title: 'Dispute & Ticket Center',
      desc: 'Open a support ticket or escalate a listing dispute to our moderator pools.',
      link: '/support/tickets',
      icon: ShieldAlert,
      color: 'text-red-400'
    },
    {
      title: 'Knowledge Base',
      desc: 'Browse user guides, system FAQs, and contract interactions manuals.',
      link: '/support/kb',
      icon: FileText,
      color: 'text-indigo-400'
    },
    {
      title: 'Community Forums',
      desc: 'Discuss updates, propose listings, and coordinate with other DAO members.',
      link: '/support/forum',
      icon: MessageSquare,
      color: 'text-purple-400'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Platform Help Desk
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent font-heading">
          Support Center
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Need assistance with transactions, escrow releases, or platform policies? Select a support channel below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={idx}
              to={card.link}
              className="glass-panel-interactive p-8 rounded-2xl flex flex-col justify-between cursor-pointer"
            >
              <div className="space-y-4">
                <div className={`p-3 bg-slate-950 border border-slate-900 rounded-xl w-fit ${card.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-150">{card.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{card.desc}</p>
              </div>
              <span className="text-xs font-bold text-indigo-400 mt-6 inline-flex items-center gap-1">
                Enter Channel &rarr;
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
