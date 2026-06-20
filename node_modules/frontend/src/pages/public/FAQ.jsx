import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function FAQ() {
  const faqs = [
    {
      q: 'How does the Escrow Contract protect me?',
      a: 'When a buyer makes a purchase, their payment is locked inside the Escrow smart contract. The merchant can see that the funds are secured. Funds are only released to the merchant once the buyer confirms satisfactory receipt of the goods or service, or the dispute lock timer expires.'
    },
    {
      q: 'What is the role of moderators in Disputes?',
      a: 'If a buyer raises a dispute (e.g. non-delivery or items not matching descriptions), the funds are locked indefinitely. A DAO-appointed moderator evaluates evidence provided by both parties. The moderator then triggers a contract method to either refund the buyer or release the payment to the seller.'
    },
    {
      q: 'How are platform fees structured?',
      a: 'By default, the platform takes a 1.0% escrow fee on successful listings, which is automatically routed to the DAO Governance vault. These fees are used to incentivize staking pools and protocol developers. Staking DMARKET tokens can reduce your listing fees to as low as 0.2%.'
    },
    {
      q: 'How do I participate in DAO Governance?',
      a: 'You must hold DMARKET governance tokens in your connected Web3 wallet. Each token yields 1 vote. You can vote on existing proposals (e.g. listing fee updates, smart contract pauses, moderator additions) or draft your own proposals if you hold more than 10,000 tokens.'
    },
    {
      q: 'Is my personal information stored on-chain?',
      a: 'No. Only wallet addresses, listing states, reviews (cryptographic review hashes), and escrow statuses are stored on the blockchain. Personal details like profiles or shipping information are stored in encrypted databases or routed via secure peer-to-peer tunnels.'
    }
  ];

  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
          Knowledge base
        </span>
        <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent">
          Frequently Answered Questions
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Learn how our trustless escrow protocol operates, fees structure, and community governance mechanics.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="glass-panel rounded-2xl overflow-hidden transition-all duration-300 border-slate-800"
            >
              <button
                onClick={() => toggle(idx)}
                className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 hover:bg-slate-900/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle className={`w-5 h-5 transition-colors ${isOpen ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <span className="font-bold text-sm text-slate-200">{faq.q}</span>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {isOpen && (
                <div className="px-6 pb-6 text-xs text-slate-400 leading-relaxed border-t border-slate-900/60 pt-4 bg-slate-950/20">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
