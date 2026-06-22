import React, { useMemo } from 'react';
import { Flight } from '../types';
import { airports } from '../data';
import { Plane, Compass, Globe } from 'lucide-react';

interface FlightRouteMapProps {
  flight: Flight | null;
  allFlights: Flight[];
}

// Maps code to SVG layout coordinate points (defined to look nice on a 800x400 canvas)
export const mapCoords: Record<string, { x: number; y: number; label: string }> = {
  LAX: { x: 100, y: 220, label: 'LAX' },
  SFO: { x: 80, y: 170, label: 'SFO' },
  SEA: { x: 110, y: 90, label: 'SEA' },
  ORD: { x: 320, y: 140, label: 'ORD' },
  MIA: { x: 420, y: 290, label: 'MIA' },
  JFR: { x: 430, y: 130, label: 'JFK' }, // Map index key adjustment for ease of search, but we use strict codes
  JFK: { x: 430, y: 130, label: 'JFK' },
  LHR: { x: 570, y: 110, label: 'LHR' },
  CDG: { x: 610, y: 140, label: 'CDG' },
  DXB: { x: 700, y: 250, label: 'DXB' },
  SIN: { x: 780, y: 340, label: 'SIN' },
};

export const FlightRouteMap: React.FC<FlightRouteMapProps> = ({ flight, allFlights }) => {
  // Compute quadratic bezier curve details for selected flight
  const curveDetails = useMemo(() => {
    if (!flight) return null;
    const originCode = flight.origin.code;
    const destCode = flight.destination.code;
    
    const p0 = mapCoords[originCode] || { x: 100, y: 200 };
    const p2 = mapCoords[destCode] || { x: 700, y: 200 };
    
    // Control point P1 pulled upward to create a beautiful high arc
    const dx = p2.x - p0.x;
    const dy = p2.y - p0.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    // Midpoint
    const mx = (p0.x + p2.x) / 2;
    const my = (p0.y + p2.y) / 2;
    
    // Offset perpendicular to the line connecting airports to create a curve
    const ux = -dy / dist;
    const uy = dx / dist;
    const curveAmount = Math.max(dist * 0.15, 40); // curve depth
    
    const p1 = {
      x: mx + ux * curveAmount,
      y: my + uy * curveAmount - 30, // pull slightly upward
    };
    
    // Compute current position along bezier curve based on progress percentage
    const t = Math.min(Math.max((flight.telemetry.progress || 0) / 100, 0), 1);
    
    // Bezier formula: B(t) = (1-t)^2 * P0 + 2*(1-t)*t * P1 + t^2 * P2
    const mt = 1 - t;
    const planeX = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
    const planeY = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
    
    // Compute tangent for airplane angle: B'(t) = 2*(1-t)*(P1-P0) + 2*t*(P2-P1)
    const tx = 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
    const ty = 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
    const angleRotation = Math.atan2(ty, tx) * (180 / Math.PI);
    
    return { p0, p1, p2, planeX, planeY, rotation: angleRotation };
  }, [flight]);

  return (
    <div id="flight-dashboard-map" className="relative bg-slate-950 border border-slate-900 rounded-2xl overflow-hidden p-1 shadow-inner h-[380px] md:h-[420px] flex flex-col justify-between">
      {/* Map Grid / Radar concentric overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 50% 50%, #475569 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }} />
      </div>

      {/* Grid crosshairs & concentric lines in corner */}
      <div className="absolute top-4 right-4 text-slate-500 font-mono text-[10px] space-y-1 select-none z-10 bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded border border-slate-800/40">
        <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>LIVE TELEMETRY STREAM</span>
        </div>
        <div>SCAN RANGE: 4200 NM</div>
        <div>SWEEP PERIOD: 6.0 Sec</div>
        <div>
          {flight ? `FOCUS: ${flight.flightNumber} (${flight.aircraft.model})` : 'SECTOR: ACTIVE CONUS/TRANSCON'}
        </div>
      </div>

      {/* Ambient Radial sweep effect from top corner when empty, or centered */}
      <div className="absolute left-[30px] bottom-[30px] w-[500px] h-[500px] border border-slate-900/10 rounded-full pointer-events-none z-0">
        <div className="w-full h-full animate-radar origin-center opacity-10 bg-gradient-to-tr from-cyan-500/20 via-transparent to-transparent rounded-full" />
      </div>

      {/* SVG Canvas for drawing paths & positions */}
      <svg className="w-full h-full z-10" viewBox="0 0 900 450" preserveAspectRatio="xMidYMid slice">
        <defs>
          {/* Path gradient for activated flight plan */}
          <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.3" />
          </linearGradient>

          {/* Radar scan grid gradient */}
          <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e293b" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="1" />
          </radialGradient>
        </defs>

        {/* Radar Rings as guidelines */}
        <circle cx="450" cy="225" r="100" fill="none" stroke="#334155" strokeWidth="0.5" strokeDasharray="4 6" opacity="0.4" />
        <circle cx="450" cy="225" r="220" fill="none" stroke="#334155" strokeWidth="0.5" strokeDasharray="4 6" opacity="0.3" />
        <circle cx="450" cy="225" r="350" fill="none" stroke="#334155" strokeWidth="0.5" strokeDasharray="4 6" opacity="0.15" />

        {/* Crosshair axis */}
        <line x1="50" y1="225" x2="850" y2="225" stroke="#334155" strokeWidth="0.5" opacity="0.2" />
        <line x1="450" y1="30" x2="450" y2="420" stroke="#334155" strokeWidth="0.5" opacity="0.2" />

        {/* Render ALL other active flights as small faint dots or symbols flying in background */}
        {allFlights.map((f) => {
          if (flight && f.id === flight.id) return null; // skip focused
          
          const originNode = mapCoords[f.origin.code];
          const destNode = mapCoords[f.destination.code];
          if (!originNode || !destNode) return null;

          // Simple linear interpolation for background flights, or static points
          const progressDec = (f.telemetry.progress || 0) / 100;
          const bgX = originNode.x + (destNode.x - originNode.x) * progressDec;
          const bgY = originNode.y + (destNode.y - originNode.y) * progressDec;

          return (
            <g key={`bg-fl-${f.id}`} className="transition-all duration-1000">
              {/* Background flight track route */}
              {f.status === 'en_route' && (
                <line 
                  x1={originNode.x} 
                  y1={originNode.y} 
                  x2={destNode.x} 
                  y2={destNode.y} 
                  stroke="#334155" 
                  strokeWidth="1" 
                  strokeDasharray="2 4" 
                  opacity="0.3" 
                />
              )}
              {/* Airplane icon */}
              <g transform={`translate(${bgX}, ${bgY}) scale(0.65)`} opacity="0.35">
                <circle cx="0" cy="0" r="8" fill="#1e293b" stroke="#475569" strokeWidth="1" />
                <circle cx="0" cy="0" r="2" fill="#38bdf8" />
                <text x="10" y="3" fill="#64748b" className="text-[7px] font-mono leading-none select-none">
                  {f.flightNumber}
                </text>
              </g>
            </g>
          );
        })}

        {/* Static Airport Hub Nodes */}
        {Object.entries(mapCoords).map(([code, pt]) => {
          const isOrigin = flight ? flight.origin.code === code : false;
          const isDest = flight ? flight.destination.code === code : false;
          
          return (
            <g key={`apt-${code}`} transform={`translate(${pt.x}, ${pt.y})`} className="cursor-default select-none group">
              {/* Pulsing ring if active departure or arrival port */}
              {(isOrigin || isDest) && (
                <circle 
                  cx="0" 
                  cy="0" 
                  r="5" 
                  fill="none" 
                  stroke={isOrigin ? '#38bdf8' : '#c084fc'} 
                  strokeWidth="1.5" 
                  className="animate-ring-expand" 
                />
              )}
              
              {/* Node dot */}
              <circle 
                cx="0" 
                cy="0" 
                r="4.5" 
                fill={isOrigin ? '#0284c7' : isDest ? '#7e22ce' : '#1e293b'} 
                stroke={isOrigin ? '#38bdf8' : isDest ? '#c084fc' : '#475569'} 
                strokeWidth="1.5" 
                className="transition-all duration-300 group-hover:scale-125"
              />

              {/* Tag Label */}
              <text 
                x="8" 
                y="4" 
                fill={isOrigin ? '#38bdf8' : isDest ? '#c084fc' : '#64748b'} 
                className={`text-[9px] font-mono font-bold select-none tracking-wider transition-all ${
                  isOrigin || isDest ? 'text-[10px] text-slate-200' : ''
                }`}
              >
                {code}
              </text>
            </g>
          );
        })}

        {/* Focused Active Flight details: Route & Plane */}
        {flight && curveDetails && (
          <g>
            {/* Departure path line */}
            <path
              d={`M ${curveDetails.p0.x} ${curveDetails.p0.y} Q ${curveDetails.p1.x} ${curveDetails.p1.y} ${curveDetails.p2.x} ${curveDetails.p2.y}`}
              fill="none"
              stroke="url(#route-gradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="6 3"
              className="drop-shadow-[0_0_8px_rgba(56,189,248,0.25)]"
            />

            {/* Solid underlying path completed portion */}
            <path
              d={`M ${curveDetails.p0.x} ${curveDetails.p0.y} Q ${curveDetails.p1.x} ${curveDetails.p1.y} ${curveDetails.p2.x} ${curveDetails.p2.y}`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="1000"
              strokeDashoffset={1000 - (1000 * (flight.telemetry.progress || 0)) / 100}
              className="opacity-20 pointer-events-none"
            />

            {/* active plane radar pinging target ring */}
            <circle
              cx={curveDetails.planeX}
              cy={curveDetails.planeY}
              r="20"
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="0.75"
              strokeDasharray="4 4"
              className="animate-spin opacity-40"
              style={{ transformOrigin: `${curveDetails.planeX}px ${curveDetails.planeY}px`, animationDuration: '8s' }}
            />

            {/* Main Interactive Aircraft Symbol */}
            {flight.status !== 'landed' && flight.status !== 'scheduled' && (
              <g 
                transform={`translate(${curveDetails.planeX}, ${curveDetails.planeY}) rotate(${curveDetails.rotation})`}
                className="transition-all duration-300"
              >
                {/* Visual shadow underneath */}
                <ellipse cx="-4" cy="10" rx="6" ry="2" fill="black" opacity="0.3" transform={`rotate(${-curveDetails.rotation})`} />

                {/* Metallic glow back drop */}
                <circle cx="0" cy="0" r="12" fill="#0284c7" className="animate-pulse opacity-20" />

                {/* Precise vector aircraft drawing using group */}
                <g transform="scale(0.85) translate(-12, -12)" className="text-light text-cyan-400 drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                  </svg>
                </g>
              </g>
            )}

            {/* Status indicators floating labels beside the aircraft */}
            <g transform={`translate(${curveDetails.planeX + 16}, ${curveDetails.planeY - 14})`} className="font-mono text-[9px] pointer-events-none select-none">
              <rect x="-4" y="-8" width="65" height="26" rx="3" fill="#020617" stroke="#38bdf8" strokeWidth="0.75" opacity="0.9" />
              <text x="2" y="4" fill="#f8fafc" className="font-bold">{flight.flightNumber}</text>
              <text x="2" y="14" fill="#38bdf8">{flight.aircraft.model.includes('737 MAX') ? '737 MAX' : 'JET'}</text>
              {flight.status === 'en_route' && (
                <text x="36" y="14" fill="#10b981" className="font-bold">{flight.telemetry.progress}%</text>
              )}
            </g>
          </g>
        )}
      </svg>

      {/* Map Bottom Stats Bar */}
      <div className="z-10 bg-slate-900/65 backdrop-blur-md px-3 py-2 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono text-slate-400 select-none">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>PROJECTED AIRWAYS: WGS84</span>
          </div>
          {flight && (
            <div className="hidden sm:flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-slate-500" />
              <span>HEADING: <span className="text-slate-200">{flight.telemetry.heading}°</span></span>
              <span className="text-slate-600">|</span>
              <span>ALTITUDE: <span className="text-slate-200">{flight.telemetry.altitude.toLocaleString()} FT</span></span>
            </div>
          )}
        </div>
        {flight ? (
          <div>
            {flight.origin.code} ➔ {flight.destination.code} ({flight.aircraft.registration})
          </div>
        ) : (
          <div>Sector: global-active-max-tracking</div>
        )}
      </div>
    </div>
  );
};
