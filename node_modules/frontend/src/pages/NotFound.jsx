import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto text-center py-16 bg-slate-900/30 border border-slate-800/80 p-8 rounded-2xl backdrop-blur-sm space-y-6">
      <div className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">
        404
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-100">Page Not Found</h2>
        <p className="text-slate-400 text-xs">The requested page has been removed, renamed, or is temporarily unavailable.</p>
      </div>
      <Link
        to="/"
        className="inline-block bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 text-slate-950 hover:text-white font-bold px-6 py-3 rounded-xl text-xs transition-all duration-300"
      >
        Return to Home Page
      </Link>
    </div>
  );
}
