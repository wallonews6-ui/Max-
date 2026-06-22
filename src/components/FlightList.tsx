import React, { useState } from 'react';
import { Flight, FlightStatus } from '../types';
import { Search, Star, Plane, Compass, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface FlightListProps {
  flights: Flight[];
  selectedFlightId: string | null;
  onSelectFlight: (id: string) => void;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
}

export const FlightList: React.FC<FlightListProps> = ({
  flights,
  selectedFlightId,
  onSelectFlight,
  watchlist,
  onToggleWatchlist,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'delayed' | 'watchlist'>('all');

  // Filter flights list
  const filteredFlights = React.useMemo(() => {
    return flights.filter((f) => {
      // 1. Search filter
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        f.flightNumber.toLowerCase().includes(query) ||
        f.origin.city.toLowerCase().includes(query) ||
        f.origin.code.toLowerCase().includes(query) ||
        f.destination.city.toLowerCase().includes(query) ||
        f.destination.code.toLowerCase().includes(query) ||
        f.aircraft.model.toLowerCase().includes(query);

      if (!matchesSearch) return false;

      // 2. Filter mode filters
      if (filterMode === 'watchlist') return watchlist.includes(f.id);
      if (filterMode === 'delayed') return f.status === 'delayed';
      if (filterMode === 'active') return f.status === 'en_route' || f.status === 'boarding';
      return true; // Mode 'all'
    });
  }, [flights, searchQuery, filterMode, watchlist]);

  const getStatusBadge = (status: FlightStatus) => {
    switch (status) {
      case 'en_route':
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded leading-none">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            LIVE
          </span>
        );
      case 'boarding':
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono font-bold bg-cyan-950/40 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded leading-none">
            BOARDING
          </span>
        );
      case 'delayed':
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono font-bold bg-rose-950/40 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded leading-none">
            <AlertTriangle className="w-2.5 h-2.5 text-rose-400" />
            DELAYED
          </span>
        );
      case 'landed':
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono font-bold bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded leading-none">
            LANDED
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono font-bold bg-slate-900 text-slate-500 px-1.5 py-0.5 rounded leading-none">
            SCHEDULED
          </span>
        );
    }
  };

  return (
    <div id="flight-dashboard-board" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-5 shadow-2xl flex flex-col gap-4 h-full">
      
      {/* Search Input bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
        <input
          type="text"
          placeholder="Search by flight, destination, model..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          id="flight-search-input"
          className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-xs rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/25 transition-all font-sans"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 font-mono text-[10px]"
          >
            Clear
          </button>
        )}
      </div>

      {/* Segment Controllers (Filters) */}
      <div className="flex border-b border-slate-800 pb-2 overflow-x-auto gap-1">
        {(['all', 'active', 'delayed', 'watchlist'] as const).map((mode) => {
          const count = flights.filter((f) => {
            if (mode === 'watchlist') return watchlist.includes(f.id);
            if (mode === 'delayed') return f.status === 'delayed';
            if (mode === 'active') return f.status === 'en_route' || f.status === 'boarding';
            return true;
          }).length;

          return (
            <button
              key={mode}
              onClick={() => setFilterMode(mode)}
              id={`filter-board-${mode}`}
              className={`text-[10px] font-mono font-bold px-2.5 py-1.5 rounded-lg border flex-shrink-0 transition-all cursor-pointer ${
                filterMode === mode
                  ? 'bg-cyan-950/40 border-cyan-800 text-cyan-400'
                  : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800/60'
              }`}
            >
              {mode === 'watchlist' ? 'Starred' : mode.toUpperCase()} ({count})
            </button>
          );
        })}
      </div>

      {/* Flight scroll boards list */}
      <div className="space-y-2.5 overflow-y-auto max-h-[500px] pr-1 flex-1">
        {filteredFlights.length === 0 ? (
          <div className="text-center py-20 text-slate-600 font-mono text-xs border border-dashed border-slate-800 rounded-xl">
            <span>No flights found in this sector.</span>
          </div>
        ) : (
          filteredFlights.map((flight) => {
            const isSelected = selectedFlightId === flight.id;
            const isStarred = watchlist.includes(flight.id);

            return (
              <div
                key={flight.id}
                onClick={() => onSelectFlight(flight.id)}
                id={`flight-card-${flight.id}`}
                className={`group border rounded-xl p-3 cursor-pointer relative transition-all duration-300 select-none ${
                  isSelected
                    ? 'bg-slate-950 border-cyan-500/80 shadow-[0_0_15px_rgba(34,211,238,0.06)]'
                    : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-950 hover:border-slate-800'
                }`}
              >
                
                {/* Watchlist Star Toggle in absolute corner position */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWatchlist(flight.id);
                  }}
                  className={`absolute right-3 top-3 p-1 rounded-md transition-all cursor-pointer ${
                    isStarred
                      ? 'text-yellow-400 hover:text-yellow-350 bg-yellow-950/10'
                      : 'text-slate-600 hover:text-slate-400 hover:bg-slate-900'
                  }`}
                  title={isStarred ? "Tracked in pushes" : "Enable push updates for this flight"}
                >
                  <Star className="w-3.5 h-3.5" fill={isStarred ? 'currentColor' : 'none'} />
                </button>

                {/* Card Title Carrier Route */}
                <div className="flex items-center gap-2 pr-6">
                  <div className={`w-6 h-6 rounded flex items-center justify-center font-black text-[10px] ${flight.airline.logo}`}>
                    {flight.airline.code}
                  </div>
                  <div>
                    <span className="font-bold text-[12px] text-slate-200 group-hover:text-cyan-400 transition-colors font-mono tracking-tight">
                      {flight.flightNumber}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono ml-2">
                      {flight.aircraft.model.includes('737 MAX') ? '737 MAX' : 'JET'}
                    </span>
                  </div>
                </div>

                {/* Route connecting cities */}
                <div className="flex justify-between items-center mt-2.5 font-mono">
                  <div className="text-left">
                    <div className="text-sm font-black text-slate-100">{flight.origin.code}</div>
                    <div className="text-[9px] text-slate-500 leading-none">{flight.origin.city}</div>
                  </div>
                  
                  {/* Progress Connector segment line */}
                  <div className="flex-1 mx-3 relative flex items-center justify-center">
                    <div className="absolute inset-x-0 h-[1.5px] bg-slate-800 group-hover:bg-slate-700/60" />
                    {flight.status === 'en_route' ? (
                      <div 
                        className="absolute left-0 h-[1.5px] bg-emerald-500 group-hover:bg-emerald-400" 
                        style={{ width: `${flight.telemetry.progress}%` }}
                      />
                    ) : null}
                    
                    {/* Plane position pointer icon */}
                    <div 
                      className={`z-10 transition-all ${
                        flight.status === 'en_route' ? 'absolute text-emerald-400' : 'text-slate-600'
                      }`}
                      style={flight.status === 'en_route' ? { left: `${flight.telemetry.progress}%`, transform: 'translateX(-50%)' } : {}}
                    >
                      <Plane className="w-3.5 h-3.5 transform rotate-90" />
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-black text-slate-100">{flight.destination.code}</div>
                    <div className="text-[9px] text-slate-500 leading-none">{flight.destination.city}</div>
                  </div>
                </div>

                {/* Time statistics and Badge row */}
                <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-900">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-mono">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>
                      ETA: {new Date(flight.scheduledArrival).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div>
                    {getStatusBadge(flight.status)}
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Bottom information note */}
      <div className="bg-slate-950/40 border border-slate-800/40 rounded-xl p-2.5 font-sans text-[10px] text-slate-500 leading-normal">
        <span className="font-semibold text-slate-400 block mb-0.5">💡 Watchlist Feature</span>
        Star a flight to automatically receive live in-app push notifications when gates change, delays occur, or landing cycles terminate.
      </div>

    </div>
  );
};
