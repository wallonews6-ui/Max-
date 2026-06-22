import React from 'react';
import { Flight } from '../types';
import { 
  Building, MapPin, Milestone, PlaneTakeoff, 
  PlaneLanding, Shield, Calendar, Layers, Navigation 
} from 'lucide-react';

interface FlightDetailPanelProps {
  flight: Flight;
}

export const FlightDetailPanel: React.FC<FlightDetailPanelProps> = ({ flight }) => {
  const isDeparture = flight.status === 'scheduled' || flight.status === 'boarding' || flight.status === 'delayed';

  // Compute flight duration details
  const durationText = React.useMemo(() => {
    const dep = new Date(flight.scheduledDeparture).getTime();
    const arr = new Date(flight.scheduledArrival).getTime();
    const diff = Math.abs(arr - dep);
    const hrs = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hrs}h ${mins}m`;
  }, [flight]);

  // Generate milestone status states
  const milestones = React.useMemo(() => {
    const status = flight.status;
    return [
      { id: 'ms-scheduled', label: 'Flight Scheduled', desc: 'Flight plan logged with ATC', active: true, done: ['boarding', 'en_route', 'landed'].includes(status) || status === 'scheduled' || status === 'delayed' },
      { id: 'ms-boarding', label: 'Boarding Active', desc: `Terminal ${flight.terminalDeparture}, Gate ${flight.gateDeparture}`, active: status === 'boarding', done: ['en_route', 'landed'].includes(status) },
      { id: 'ms-airborne', label: 'Airborne / Cruising', desc: `Altitude: ${flight.status === 'en_route' ? flight.telemetry.altitude.toLocaleString() + ' FT' : '---'}`, active: status === 'en_route' && flight.telemetry.progress < 85, done: status === 'landed' || (status === 'en_route' && flight.telemetry.progress >= 85) },
      { id: 'ms-descent', label: 'Descent Protocol', desc: 'Pre-landing safety check', active: status === 'en_route' && flight.telemetry.progress >= 85, done: status === 'landed' },
      { id: 'ms-landed', label: 'Arrived / Taxi', desc: `Terminal ${flight.terminalArrival}, Gate ${flight.gateArrival}`, active: status === 'landed', done: status === 'landed' }
    ];
  }, [flight]);

  return (
    <div id="flight-dashboard-details" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-6">
      
      {/* Flight Main Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center font-bold text-slate-950 font-display">
            {flight.airline.code}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-slate-200">{flight.flightNumber}</span>
              <span className="text-[10px] bg-slate-800 border border-slate-700/60 text-slate-400 font-mono px-1.5 py-0.5 rounded">
                {flight.aircraft.registration}
              </span>
            </div>
            <span className="text-xs text-slate-400">{flight.airline.name}</span>
          </div>
        </div>

        {/* Aircraft details badge highlights */}
        <div className="text-right sm:text-right font-mono text-[10px]">
          <div className="text-slate-100 font-semibold">{flight.aircraft.model}</div>
          <div className="text-cyan-400 font-medium">B737 MAX Fleet Category</div>
        </div>
      </div>

      {/* Origin ports to Arrival ports Visual Timeline */}
      <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 relative">
        {/* Origin */}
        <div className="space-y-1">
          <div className="text-slate-500 font-mono text-[9px] uppercase">DEPARTURE PORT</div>
          <div className="text-2xl font-black font-display text-slate-100 tracking-tight">{flight.origin.code}</div>
          <div className="text-xs font-semibold text-slate-300 leading-none">{flight.origin.city}</div>
          <div className="text-[10px] text-slate-500 font-mono leading-none">{flight.origin.timezone}</div>
          <div className="pt-2 flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
            <Building className="w-3.5 h-3.5 text-slate-600" />
            <span>Terminal {flight.terminalDeparture} • Gate {flight.gateDeparture}</span>
          </div>
        </div>

        {/* Mid arrow direction bar */}
        <div className="flex flex-row md:flex-col items-center justify-center gap-1.5 text-center px-2">
          <span className="text-[10px] text-slate-500 font-mono">EST: {durationText}</span>
          <div className="flex items-center gap-1.5 w-full">
            <div className="h-[1px] bg-slate-800 flex-1 border-t border-dashed" />
            <PlaneTakeoff className="w-4 h-4 text-cyan-400 transform rotate-90" />
            <div className="h-[1px] bg-slate-800 flex-1 border-t border-dashed" />
          </div>
          {flight.status === 'en_route' && (
            <span className="text-[9px] text-emerald-400 font-mono font-bold uppercase animate-pulse">
              TELEMETRY PROGRESS: {flight.telemetry.progress}%
            </span>
          )}
        </div>

        {/* Destination */}
        <div className="space-y-1 md:text-right">
          <div className="text-slate-500 font-mono text-[9px] uppercase">ARRIVAL PORT</div>
          <div className="text-2xl font-black font-display text-slate-100 tracking-tight">{flight.destination.code}</div>
          <div className="text-xs font-semibold text-slate-300 leading-none">{flight.destination.city}</div>
          <div className="text-[10px] text-slate-500 font-mono leading-none">{flight.destination.timezone}</div>
          <div className="pt-2 flex flex-row-reverse items-center gap-1.5 text-[10px] font-mono text-slate-400">
            <Building className="w-3.5 h-3.5 text-slate-600" />
            <span>Terminal {flight.terminalArrival} • Gate {flight.gateArrival}</span>
          </div>
        </div>
      </div>

      {/* Main Stats metrics panel */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-xl">
          <div className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Scheduled Dep.</div>
          <div className="text-xs font-bold text-slate-200 mt-1">
            {new Date(flight.scheduledDeparture).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="text-[9px] text-slate-500 font-mono mt-0.5">
            {new Date(flight.scheduledDeparture).toLocaleDateString([], { month: 'short', day: 'numeric' })}
          </div>
        </div>

        <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-xl">
          <div className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Scheduled Arr.</div>
          <div className="text-xs font-bold text-slate-200 mt-1">
            {new Date(flight.scheduledArrival).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="text-[9px] text-slate-500 font-mono mt-0.5">
            {new Date(flight.scheduledArrival).toLocaleDateString([], { month: 'short', day: 'numeric' })}
          </div>
        </div>

        <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-xl">
          <div className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Baggage Carousel</div>
          <div className="text-xs font-bold text-teal-400 mt-1">
            {flight.baggageCarousel || 'STANDBY'}
          </div>
          <div className="text-[9px] text-slate-500 font-mono mt-0.5">Assigned Baggage</div>
        </div>

        <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-xl">
          <div className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Arrival Status</div>
          <div className="mt-1">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
              flight.status === 'delayed' 
                ? 'bg-rose-950/30 text-rose-400 border border-rose-500/20' 
                : flight.status === 'boarding' 
                ? 'bg-cyan-950/30 text-cyan-400 border border-cyan-500/20' 
                : flight.status === 'en_route' 
                ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20 animate-pulse'
                : flight.status === 'landed'
                ? 'bg-blue-950/30 text-blue-400 border border-blue-500/20'
                : 'bg-slate-800 text-slate-300'
            }`}>
              {flight.status.toUpperCase().replace('_', ' ')}
            </span>
          </div>
          <div className="text-[9px] text-slate-500 font-mono mt-2">Active Flight</div>
        </div>
      </div>

      {/* Twin Columns: Milestone Tracker & Boeing 737 MAX Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Milestone Steps */}
        <div className="space-y-3">
          <h5 className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800/60 pb-1.5">
            <Milestone className="w-3.5 h-3.5 text-cyan-500" />
            Flight Stage Timeline
          </h5>

          <div className="relative pl-4 space-y-3 border-l border-slate-800 pt-1 pb-1">
            {milestones.map((ms, idx) => (
              <div key={ms.id} className="relative">
                {/* Visual Bullet dot representing milestone */}
                <span className={`absolute -left-[20.5px] top-[2px] w-3 h-3 rounded-full border transition-all ${
                  ms.active 
                    ? 'bg-cyan-500 border-cyan-400 animate-pulse ring-4 ring-cyan-500/10' 
                    : ms.done 
                    ? 'bg-emerald-500 border-emerald-400' 
                    : 'bg-slate-900 border-slate-700'
                }`} />

                <div>
                  <div className={`text-[11px] font-bold ${
                    ms.active 
                      ? 'text-cyan-400' 
                      : ms.done 
                      ? 'text-slate-200' 
                      : 'text-slate-500'
                  }`}>
                    {ms.label}
                  </div>
                  <div className="text-[9px] text-slate-400 leading-none mt-0.5">{ms.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Aircraft Technical Details */}
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4 space-y-3">
          <h5 className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800/60 pb-1.5">
            <Navigation className="w-3.5 h-3.5 text-cyan-400" />
            Aircraft Specifications Layout
          </h5>

          <div className="text-[10px] space-y-2 font-mono text-slate-400">
            <p className="text-[10.5px] text-slate-300 font-sans leading-relaxed mb-3">
              The <strong>Boeing 737 MAX</strong> is equipped with advanced LEAP-1B engines, high-efficiency winglets, and updated flight control telemetry.
            </p>

            <div className="flex justify-between py-1 border-b border-slate-900">
              <span className="text-slate-500">POWERPLANT:</span>
              <span className="text-slate-200">2x CFM International LEAP-1B</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-900">
              <span className="text-slate-500">WINGLET TYPE:</span>
              <span className="text-slate-200">Advanced Technology Scimitar</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-900">
              <span className="text-slate-500">FLIGHT RANGE:</span>
              <span className="text-emerald-400 font-bold">3,550 nautical miles (6,570 km)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-900">
              <span className="text-slate-500">MAX SPEED / MACH:</span>
              <span className="text-slate-200">521 knots (Mach 0.79)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">CABIN PRESSURIZATION:</span>
              <span className="text-sky-400 font-bold">New Quiet-Flow ECS</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
