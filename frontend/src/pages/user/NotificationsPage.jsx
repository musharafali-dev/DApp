import React from 'react';
import { useStore } from '../../services/store';
import { Bell, CheckCircle, Info, ShieldAlert, Check } from 'lucide-react';

export default function NotificationsPage() {
  const { notifications, markAllAsRead, clearNotifications } = useStore();

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
            Activity stream
          </span>
          <h1 className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-slate-100 to-indigo-300 bg-clip-text text-transparent font-heading">
            Notifications
          </h1>
        </div>

        <div className="flex gap-3">
          <button
            onClick={markAllAsRead}
            className="text-xs font-bold text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-1"
          >
            <Check className="w-4 h-4" />
            Mark all read
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="glass-panel p-8 text-center rounded-2xl text-slate-500">
          <Bell className="w-8 h-8 mx-auto mb-2 text-slate-655" />
          <p className="text-sm">You have no new notifications.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`glass-panel p-5 rounded-2xl flex items-start gap-4 transition-all ${
                notif.read ? 'opacity-60' : 'border-indigo-500/30 bg-indigo-950/5'
              }`}
            >
              <div className="mt-0.5">
                {notif.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                ) : notif.type === 'warning' ? (
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                ) : (
                  <Info className="w-5 h-5 text-indigo-400" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm text-slate-200">{notif.message}</p>
                <span className="text-[10px] text-slate-500 block">
                  {new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
