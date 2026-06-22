import React, { useState } from 'react';
import { NotificationLog, Flight } from '../types';
import { 
  Bell, BellOff, Trash2, CheckCircle, ArrowUpRight, 
  AlertTriangle, Check, ShieldAlert, Tag, Package, Info, X, MapPin
} from 'lucide-react';

interface NotificationCenterProps {
  notifications: NotificationLog[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSelectFlightById: (id: string) => void;
  flights: Flight[];
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearNotifications,
  soundEnabled,
  onToggleSound,
  onSelectFlightById,
  flights,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('all');

  const filteredNotifications = React.useMemo(() => {
    return notifications.filter((nt) => {
      if (filter === 'unread') return !nt.isRead;
      if (filter === 'critical') return nt.priority === 'critical' || nt.priority === 'high';
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getLogIcon = (type: string, priority: string) => {
    if (priority === 'critical') return <ShieldAlert className="w-4 h-4 text-rose-500" />;
    switch (type) {
      case 'gate_change':
        return <Tag className="w-4 h-4 text-amber-500" />;
      case 'delay':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'baggage':
        return <Package className="w-4 h-4 text-teal-400" />;
      case 'boarding':
        return <Bell className="w-4 h-4 text-cyan-400" />;
      default:
        return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
        return <span className="text-[8px] px-1.5 py-0.5 rounded font-mono font-bold bg-rose-950/40 text-rose-400 border border-rose-500/30">CRITICAL</span>;
      case 'high':
        return <span className="text-[8px] px-1.5 py-0.5 rounded font-mono font-bold bg-amber-950/40 text-amber-400 border border-amber-500/30">ALERT</span>;
      default:
        return <span className="text-[8px] px-1.5 py-0.5 rounded font-mono font-semibold bg-slate-800 text-slate-400">INFO</span>;
    }
  };

  return (
    <div id="flight-dashboard-notifs" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-5 shadow-2xl h-full flex flex-col justify-between min-h-[500px]">
      
      {/* Header and Control row */}
      <div>
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Bell className="w-5 h-5 text-slate-100" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-100 font-display">Notification Center</h4>
              <p className="text-[10px] text-slate-500 font-mono">ATC SIMULATOR ALERTS STREAM</p>
            </div>
          </div>

          {/* Sound Toggle and Clear controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleSound}
              id="sound-toggle-btn"
              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                soundEnabled 
                  ? 'bg-slate-800/80 hover:bg-slate-700 text-cyan-400 border-slate-700/60' 
                  : 'bg-slate-950/50 hover:bg-slate-800 text-slate-600 border-slate-900'
              }`}
              title={soundEnabled ? "Mute airport chimes" : "Unmute airport chimes"}
            >
              {soundEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onClearNotifications}
              disabled={notifications.length === 0}
              id="clear-notifs-btn"
              className="p-1.5 rounded-lg border border-slate-700/60 bg-slate-800 hover:bg-rose-950/30 hover:text-rose-400 hover:border-rose-900/40 disabled:opacity-35 disabled:hover:bg-slate-800 disabled:hover:text-slate-400 disabled:hover:border-slate-700 transition-all cursor-pointer"
              title="Clear alert logs"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 my-3.5">
          {(['all', 'unread', 'critical'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilter(mode)}
              id={`filter-notif-${mode}`}
              className={`text-[10px] font-mono px-2.5 py-1 rounded-md border capitalize cursor-pointer transition-all ${
                filter === mode
                  ? 'bg-cyan-950/40 border-cyan-800 text-cyan-400 font-bold'
                  : 'bg-slate-950/60 border-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {mode} ({mode === 'all' ? notifications.length : mode === 'unread' ? unreadCount : notifications.filter(n => n.priority !== 'info').length})
            </button>
          ))}
        </div>

        {/* Notifications Scroll container */}
        <div className="space-y-2.5 overflow-y-auto max-h-[350px] pr-1">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12 text-slate-600 font-mono text-[11px] border border-slate-800/40 border-dashed rounded-xl">
              <BellOff className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <span>No notifications matching sector criteria.</span>
            </div>
          ) : (
            filteredNotifications.map((nt) => {
              const matchedFlight = flights.find(f => f.id === nt.flightId);
              
              return (
                <div
                  key={nt.id}
                  className={`border rounded-xl p-3 relative group transition duration-300 ${
                    !nt.isRead 
                      ? 'bg-slate-950 border-slate-800 shadow-[0_0_12px_rgba(34,211,238,0.03)]' 
                      : 'bg-slate-950/40 border-slate-800/50 opacity-70'
                  }`}
                >
                  {/* Status strip */}
                  <div className={`absolute top-0 bottom-0 left-0 w-[3px] rounded-l-xl ${
                    nt.priority === 'critical' 
                      ? 'bg-rose-500' 
                      : nt.priority === 'high' 
                      ? 'bg-amber-500' 
                      : 'bg-cyan-500'
                  }`} />

                  {/* Header Row */}
                  <div className="flex justify-between items-start pl-1 gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {getLogIcon(nt.type, nt.priority)}
                      <span className="font-bold text-[11px] text-slate-200 font-mono">{nt.flightNumber}</span>
                      {getPriorityBadge(nt.priority)}
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono flex-shrink-0">{nt.timestamp}</span>
                  </div>

                  {/* Message body */}
                  <div className="mt-1.5 pl-1">
                    <h5 className="text-[11px] font-bold text-slate-200 pr-4">{nt.title}</h5>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{nt.message}</p>
                  </div>

                  {/* Bottom Actions row */}
                  <div className="mt-2.5 pt-2 border-t border-slate-900/60 pl-1 flex justify-between items-center text-[9px] font-mono">
                    <div className="flex items-center gap-1 text-slate-500">
                      <MapPin className="w-2.5 h-2.5" />
                      <span>{matchedFlight ? `${matchedFlight.origin.code} ➔ ${matchedFlight.destination.code}` : 'Global airspace'}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!nt.isRead && (
                        <button
                          onClick={() => onMarkRead(nt.id)}
                          className="text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5 cursor-pointer"
                        >
                          <Check className="w-2.5 h-2.5" />
                          <span>Clear</span>
                        </button>
                      )}
                      
                      {matchedFlight && (
                        <button
                          onClick={() => onSelectFlightById(nt.flightId)}
                          className="text-slate-400 hover:text-cyan-400 font-bold flex items-center gap-0.5 whitespace-nowrap cursor-pointer"
                        >
                          <span>Track Flight</span>
                          <ArrowUpRight className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer statistics summary card */}
      <div className="border-t border-slate-800/80 pt-3 mt-4">
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            id="mark-all-read-btn"
            className="w-full text-center py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-slate-900 hover:border-slate-800 text-[10px] font-mono font-bold rounded-lg transition-all cursor-pointer mb-3"
          >
            Mark all alerts as read
          </button>
        )}
        <div className="grid grid-cols-3 gap-1 bg-slate-950/40 border border-slate-800/40 p-2 rounded-lg text-center font-mono text-[9px]">
          <div>
            <div className="text-slate-500 uppercase">UNREAD</div>
            <div className="text-sm font-bold text-slate-300 mt-0.5">{unreadCount}</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase">CRITICALS</div>
            <div className="text-sm font-bold text-rose-400 mt-0.5">
              {notifications.filter((n) => n.priority === 'critical').length}
            </div>
          </div>
          <div>
            <div className="text-slate-500 uppercase">TOTAL LOGS</div>
            <div className="text-sm font-bold text-slate-300 mt-0.5">{notifications.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
