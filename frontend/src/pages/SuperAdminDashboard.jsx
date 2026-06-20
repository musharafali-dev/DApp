import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SuperAdminDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/admin', { replace: true });
  }, [navigate]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] bg-slate-950/20 backdrop-blur-sm rounded-2xl border border-slate-900">
      <p className="text-slate-400 text-xs font-mono animate-pulse">
        Centralizing system views... Redirecting to Unified Operations Center...
      </p>
    </div>
  );
}
