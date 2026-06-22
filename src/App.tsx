import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initialFlights } from './data';
import { Flight, Seat, NotificationLog } from './types';
import { FlightRouteMap } from './components/FlightRouteMap';
import { FlightList } from './components/FlightList';
import { FlightDetailPanel } from './components/FlightDetailPanel';
import { FlightSeats } from './components/FlightSeats';
import { SimulatorControls } from './components/SimulatorControls';
import { NotificationCenter } from './components/NotificationCenter';
import { playAirportChime } from './components/AudioChime';
import { 
  Plane, Bell, Radio, Map, Calendar, 
  Armchair, RefreshCw, Volume2, VolumeX, ShieldAlert,
  Tag, AlertTriangle, Package, Check, X, Users, Signal
} from 'lucide-react';

interface ToastItem {
  id: string;
  title: string;
  message: string;
  type: string;
  priority: string;
  flightNumber: string;
}

export default function App() {
  const [flights, setFlights] = useState<Flight[]>(initialFlights);
  const [selectedFlightId, setSelectedFlightId] = useState<string | null>('fl-737-01');
  const [watchlist, setWatchlist] = useState<string[]>(['fl-737-01', 'fl-737-03']);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isAutoSimulate, setIsAutoSimulate] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'map' | 'details' | 'seats'>('map');
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  
  // Real-time Push Toasts state
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Seed initial notification logs stream
  const [notifications, setNotifications] = useState<NotificationLog[]>([
    {
      id: 'nt-seed-1',
      flightId: 'fl-737-03',
      flightNumber: 'WN845',
      type: 'delay',
      title: 'Departure Delayed: WN845',
      message: 'SFO ➔ SEA has experienced an operational gate delay of +15m due to terminal runway congestion.',
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false,
      priority: 'high',
    },
    {
      id: 'nt-seed-2',
      flightId: 'fl-737-01',
      flightNumber: 'AA1930',
      type: 'gate_change',
      title: 'Gate Update: AA1930',
      message: 'Departure gate changed from H10 to H14. Boarding scheduled to proceed shortly in Terminal T3.',
      timestamp: new Date(Date.now() - 32 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: true,
      priority: 'high',
    },
  ]);

  // Track currently active selected flight
  const selectedFlight = useMemo(() => {
    return flights.find((f) => f.id === selectedFlightId) || null;
  }, [flights, selectedFlightId]);

  // Real-time toast pusher
  const handleAddNotification = (newNotif: NotificationLog) => {
    setNotifications((prev) => [newNotif, ...prev]);

    // Check if the flight is on the watchlist, or if the user is currently focused on it
    const isWatchlisted = watchlist.includes(newNotif.flightId);
    const isFocused = selectedFlightId === newNotif.flightId;

    if (isWatchlisted || isFocused) {
      // Trigger visually rich toast popup
      const newToast: ToastItem = {
        id: newNotif.id,
        title: newNotif.title,
        message: newNotif.message,
        type: newNotif.type,
        priority: newNotif.priority,
        flightNumber: newNotif.flightNumber,
      };
      
      setToasts((prev) => [newToast, ...prev]);

      // Sound chime
      if (soundEnabled) {
        playAirportChime();
      }

      // Auto-erase after 6 seconds
      setTimeout(() => {
        handleDismissToast(newToast.id);
      }, 6000);
    }
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSelectFlight = (id: string) => {
    setSelectedFlightId(id);
    setSelectedSeat(null); // Clear selected seat preview when changing flight
  };

  const handleToggleWatchlist = (id: string) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMarkRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  // Live simulation backend ticker (Simulated ADS-B stream)
  useEffect(() => {
    if (!isAutoSimulate) return;

    const interval = setInterval(() => {
      // 1. Advance telemetry of all "en_route" flights
      setFlights((prevFlights) => {
        let isAnyUpdated = false;
        
        const updated = prevFlights.map((f) => {
          if (f.status === 'en_route') {
            isAnyUpdated = true;
            const progressDelta = Math.floor(Math.random() * 3) + 2; // +2% to +4%
            const nextProgress = Math.min(f.telemetry.progress + progressDelta, 100);
            
            // Generate altitude fluctuation for turbulence realism
            const altitudeOffset = Math.floor(Math.random() * 401) - 200; // -200 to +200 ft
            const currentAltitude = nextProgress >= 95 ? 0 : Math.max(30000, f.telemetry.altitude + altitudeOffset);
            const currentSpeed = nextProgress >= 95 ? 130 : f.telemetry.speed; // decelerate on arrival

            if (nextProgress >= 100) {
              // Airplane arrived! Change status to landed
              const landedNotification: NotificationLog = {
                id: `nt-auto-land-${Date.now()}-${f.id}`,
                flightId: f.id,
                flightNumber: f.flightNumber,
                type: 'arrival',
                title: `Arrived Status: ${f.flightNumber}`,
                message: `${f.flightNumber} from ${f.origin.city} has landed safely. Taxiing to Terminal ${f.terminalArrival}, Gate ${f.gateArrival}. Baggage claim set to ${f.baggageCarousel || 'Carousel 3'}.`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isRead: false,
                priority: 'high',
              };
              
              // We must defer state changes or push notifications gracefully
              setTimeout(() => {
                handleAddNotification(landedNotification);
              }, 10);

              return {
                ...f,
                status: 'landed' as const,
                telemetry: {
                  altitude: 0,
                  speed: 0,
                  heading: f.telemetry.heading,
                  progress: 100,
                },
                actualArrival: new Date().toISOString(),
              };
            }

            return {
              ...f,
              telemetry: {
                ...f.telemetry,
                progress: nextProgress,
                altitude: currentAltitude,
                speed: currentSpeed,
              },
            };
          }
          return f;
        });

        return updated;
      });

      // 2. Random Background Airspace Event Generator (10% chance per 6s interval)
      const isTriggerBackgroundEvent = Math.random() < 0.12;
      if (isTriggerBackgroundEvent) {
        // Pick a flight not currently selected to make it feel like a real airport board
        const candidates = flights.filter((f) => f.id !== selectedFlightId);
        
        if (candidates.length > 0) {
          const randomFlight = candidates[Math.floor(Math.random() * candidates.length)];
          const eventTrigger = Math.random();

          if (eventTrigger < 0.45 && (randomFlight.status === 'scheduled' || randomFlight.status === 'boarding')) {
            // Trigger Gate Change on background flight
            const alphabet = 'ABCDEF';
            const randomGate = `${alphabet[Math.floor(Math.random() * alphabet.length)]}${Math.floor(Math.random() * 20) + 1}`;
            
            setFlights((prev) => prev.map((f) => f.id === randomFlight.id ? { ...f, gateDeparture: randomGate } : f));
            
            const backgroundGateNotification: NotificationLog = {
              id: `nt-bg-gate-${Date.now()}`,
              flightId: randomFlight.id,
              flightNumber: randomFlight.flightNumber,
              type: 'gate_change',
              title: `Gate Change: ${randomFlight.flightNumber}`,
              message: `Flight ${randomFlight.flightNumber} to ${randomFlight.destination.city} has relocated departure boarding to Gate ${randomGate}.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isRead: false,
              priority: 'high',
            };
            handleAddNotification(backgroundGateNotification);
          } 
          else if (eventTrigger < 0.8 && randomFlight.status === 'scheduled') {
            // Transition Scheduled ➔ Boarding
            setFlights((prev) => prev.map((f) => f.id === randomFlight.id ? { ...f, status: 'boarding' as const } : f));
            
            const backgroundBoardingNotification: NotificationLog = {
              id: `nt-bg-board-${Date.now()}`,
              flightId: randomFlight.id,
              flightNumber: randomFlight.flightNumber,
              type: 'boarding',
              title: `Boarding Call: ${randomFlight.flightNumber}`,
              message: `Now boarding Flight ${randomFlight.flightNumber} for ${randomFlight.destination.city} at Terminal ${randomFlight.terminalDeparture}, Gate ${randomFlight.gateDeparture}.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isRead: false,
              priority: 'high',
            };
            handleAddNotification(backgroundBoardingNotification);
          }
          else if (randomFlight.status === 'landed') {
            // Update baggage carousel re-allocation
            const carousels = ['Carousel 1', 'Carousel 3', 'Carousel 5', 'Carousel 9'];
            const newCarousel = carousels[Math.floor(Math.random() * carousels.length)];
            
            setFlights((prev) => prev.map((f) => f.id === randomFlight.id ? { ...f, baggageCarousel: newCarousel } : f));

            const backgroundBaggageNotification: NotificationLog = {
              id: `nt-bg-baggage-${Date.now()}`,
              flightId: randomFlight.id,
              flightNumber: randomFlight.flightNumber,
              type: 'baggage',
              title: `Baggage Track: ${randomFlight.flightNumber}`,
              message: `Baggage claim from ${randomFlight.origin.city} is assigned to ${newCarousel}.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isRead: false,
              priority: 'info',
            };
            handleAddNotification(backgroundBaggageNotification);
          }
        }
      }
    }, 6000); // Ticks every 6s

    return () => clearInterval(interval);
  }, [isAutoSimulate, flights, selectedFlightId, watchlist, soundEnabled]);

  const handleSeatSelect = (seat: Seat) => {
    // Generate a copy of the selected flight's seats with the newly reserved one
    if (!selectedFlight) return;

    const updatedSeats = selectedFlight.seats.map((s) => {
      // toggle availability/selected state
      if (s.id === seat.id) {
        return {
          ...s,
          status: s.status === 'selected' ? 'available' as const : 'selected' as const,
        };
      }
      // deselect other selected seats for convenience
      if (s.status === 'selected') {
        return { ...s, status: 'available' as const };
      }
      return s;
    });

    setFlights((prev) =>
      prev.map((f) => (f.id === selectedFlight.id ? { ...f, seats: updatedSeats } : f))
    );

    // Track state of current active seat selection
    const newlySelected = updatedSeats.find((s) => s.id === seat.id && s.status === 'selected') || null;
    setSelectedSeat(newlySelected);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      
      {/* 1. TOP STATS BAR HEADER */}
      <header className="bg-slate-900/60 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-40 px-4 md:px-8 py-3.5 flex flex-wrap justify-between items-center gap-4">
        
        {/* Branding Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Plane className="w-5 h-5 text-slate-950 transform rotate-45" />
          </div>
          <div>
            <h1 className="text-base font-black font-display tracking-tight text-slate-100 flex items-center gap-1.5 leading-none">
              MAX FLIGHT TRACKER
              <span className="text-[9px] font-mono font-bold bg-cyan-950/60 border border-cyan-800 text-cyan-400 px-1.5 py-0.5 rounded uppercase leading-none">
                B737 SPECIALIST
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5 font-mono">ATC AIRSPACE COMMAND CENTER PORTAL</p>
          </div>
        </div>

        {/* Global Live Statistics ticker */}
        <div className="hidden lg:flex items-center gap-6 font-mono text-[10px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AIRSPACE: <span className="text-slate-300 font-bold">100% SECURE</span></span>
          </div>
          <div>
            ACTIVE CHANNELS: <span className="text-slate-300 font-bold">ADS-B DUAL IN</span>
          </div>
          <div>
            SYSTEM CHIME: <span className="text-slate-300 font-bold">{soundEnabled ? 'ENABLED' : 'MUTED'}</span>
          </div>
        </div>

        {/* Real-time system actions / clock */}
        <div className="flex items-center gap-4">
          
          {/* Sounds quick toggling */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border cursor-pointer transition ${
              soundEnabled
                ? 'bg-cyan-950/20 text-cyan-400 border-cyan-800/60 shadow-[0_0_10px_rgba(6,182,212,0.05)]'
                : 'bg-slate-800/40 text-slate-500 border-slate-800'
            }`}
            title={soundEnabled ? 'Chimes are active' : 'Chimes are muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Clock timer */}
          <div className="bg-slate-950 border border-slate-800/80 px-3 py-1.5 rounded-xl font-mono text-xs text-slate-300 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span>UTC Clock:</span>
            <span className="font-bold text-slate-100">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
            </span>
          </div>
        </div>
      </header>

      {/* 2. BODY MULTI-PANEL GRID */}
      <main className="flex-1 w-full max-w-[1700px] mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
        
        {/* LEFT COLUMN: FLIGHT SELECTION BOARD (Grid: col-span-4) */}
        <section className="lg:col-span-4 xl:col-span-3 h-full flex flex-col gap-6">
          <FlightList
            flights={flights}
            selectedFlightId={selectedFlightId}
            onSelectFlight={handleSelectFlight}
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
          />
        </section>

        {/* MID COLUMN: INTERACTIVE CONSOLE TABS (Grid: col-span-8 / 9) */}
        <section className="lg:col-span-8 xl:col-span-6 flex flex-col gap-6">
          
          {/* Radar Dashboard Visual Connector */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-1">
            
            {/* Tabs Selector headers */}
            <div className="flex border-b border-slate-800 bg-slate-950/40 p-1 rounded-t-xl gap-1">
              <button
                onClick={() => setActiveTab('map')}
                className={`flex-1 py-3 px-4 font-mono text-xs font-black tracking-wider rounded-lg border uppercase transition flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'map'
                    ? 'bg-cyan-950/40 border-cyan-800 text-cyan-400'
                    : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Map className="w-4 h-4" />
                Live Radar Map
              </button>
              <button
                onClick={() => setActiveTab('details')}
                className={`flex-1 py-3 px-4 font-mono text-xs font-black tracking-wider rounded-lg border uppercase transition flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'details'
                    ? 'bg-cyan-950/40 border-cyan-800 text-cyan-400'
                    : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Calendar className="w-4 h-4" />
                Flight Milestones
              </button>
              <button
                onClick={() => setActiveTab('seats')}
                className={`flex-1 py-3 px-4 font-mono text-xs font-black tracking-wider rounded-lg border uppercase transition flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'seats'
                    ? 'bg-cyan-950/40 border-cyan-800 text-cyan-400'
                    : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Armchair className="w-4 h-4" />
                Boeing Seat Cabin
              </button>
            </div>

            {/* Tab Body views */}
            <div className="p-3 bg-slate-900">
              {activeTab === 'map' && (
                <div className="space-y-4">
                  <FlightRouteMap flight={selectedFlight} allFlights={flights} />
                  {selectedFlight && (
                    <div className="bg-slate-950/50 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between font-mono text-[11px] text-slate-400">
                      <div>
                        <span>Altitude:</span>
                        <span className="text-slate-100 font-bold ml-1.5">
                          {selectedFlight.telemetry.altitude > 0 
                            ? `${selectedFlight.telemetry.altitude.toLocaleString()} FT` 
                            : 'GND'}
                        </span>
                      </div>
                      <div>
                        <span>Airspeed:</span>
                        <span className="text-slate-100 font-bold ml-1.5">
                          {selectedFlight.telemetry.speed > 0 
                            ? `${selectedFlight.telemetry.speed} KTS` 
                            : 'HOLD'}
                        </span>
                      </div>
                      <div>
                        <span>Departure Terminal:</span>
                        <span className="text-cyan-400 font-bold ml-1.5">Terminal {selectedFlight.terminalDeparture}</span>
                      </div>
                      <div>
                        <span>Registration:</span>
                        <span className="text-slate-200 font-semibold ml-1.5">{selectedFlight.aircraft.registration}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'details' && selectedFlight && (
                <div className="animate-fade-in text-slate-100">
                  <FlightDetailPanel flight={selectedFlight} />
                </div>
              )}
              {activeTab === 'seats' && selectedFlight && (
                <div className="animate-fade-in text-slate-100">
                  <FlightSeats
                    flight={selectedFlight}
                    onSeatSelect={handleSeatSelect}
                    selectedSeat={selectedSeat}
                  />
                </div>
              )}
            </div>

          </div>

          {/* Operation deck simulator controls */}
          <SimulatorControls
            selectedFlight={selectedFlight}
            allFlights={flights}
            onUpdateFlights={setFlights}
            onAddNotification={handleAddNotification}
            isAutoSimulate={isAutoSimulate}
            setIsAutoSimulate={setIsAutoSimulate}
          />

        </section>

        {/* RIGHT COLUMN: ATC LIVE FEED SIDEBAR (Grid: col-span-3) */}
        <section className="lg:col-span-12 xl:col-span-3 h-full">
          <NotificationCenter
            notifications={notifications}
            onMarkRead={handleMarkRead}
            onMarkAllRead={handleMarkAllRead}
            onClearNotifications={handleClearNotifications}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled(!soundEnabled)}
            onSelectFlightById={handleSelectFlight}
            flights={flights}
          />
        </section>

      </main>

      {/* 3. REAL-TIME OVERLAY PUSH TOAST ALERTS */}
      <div className="fixed top-20 right-4 md:right-8 w-full max-w-sm flex flex-col gap-3 z-50 pointer-events-none select-none">
        {toasts.map((toast) => {
          const isCritical = toast.priority === 'critical';
          const isHigh = toast.priority === 'high';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto bg-slate-900/95 backdrop-blur-xl border rounded-2xl p-4 shadow-2xl flex gap-3 relative transition-all duration-300 transform translate-y-0 w-full animate-fade-in border-slate-800`}
            >
              {/* Push Category indicator stripe */}
              <div className={`absolute top-0 bottom-0 left-0 w-[4px] rounded-l-2xl ${
                isCritical ? 'bg-rose-500' : isHigh ? 'bg-amber-500' : 'bg-cyan-500'
              }`} />

              {/* Priority icon details */}
              <div className="flex-shrink-0 mt-0.5">
                {isCritical ? (
                  <div className="w-8 h-8 rounded-full bg-rose-950/40 border border-rose-800/50 flex items-center justify-center">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                  </div>
                ) : isHigh ? (
                  <div className="w-8 h-8 rounded-full bg-amber-950/40 border border-amber-800/50 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-cyan-950/40 border border-cyan-800/50 flex items-center justify-center">
                    <Users className="w-4 h-4 text-cyan-400" />
                  </div>
                )}
              </div>

              {/* Toast Message details content */}
              <div className="flex-1 pr-4">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-bold tracking-wider text-cyan-400 uppercase">
                    PUSH ALERT • WATCHLIST
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-1.5 py-0.5 rounded">
                    {toast.flightNumber}
                  </span>
                </div>
                <h5 className="text-[11px] font-black text-slate-100 font-display mt-1 tracking-tight leading-snug">
                  {toast.title}
                </h5>
                <p className="text-[10px] text-slate-400 mt-1 leading-snug">{toast.message}</p>
              </div>

              {/* Dismiss push button */}
              <button
                onClick={() => handleDismissToast(toast.id)}
                className="absolute right-3.5 top-3.5 p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

    </div>
  );
}
