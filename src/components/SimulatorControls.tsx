import React, { useState } from 'react';
import { Flight, NotificationLog } from '../types';
import { playAirportChime } from './AudioChime';
import { 
  Radio, Play, Square, Shuffle, Clock, 
  MapPin, HelpCircle, Package, ArrowRight, RefreshCw 
} from 'lucide-react';

interface SimulatorControlsProps {
  selectedFlight: Flight | null;
  allFlights: Flight[];
  onUpdateFlights: (updatedFlights: Flight[]) => void;
  onAddNotification: (notification: NotificationLog) => void;
  isAutoSimulate: boolean;
  setIsAutoSimulate: React.Dispatch<React.SetStateAction<boolean>>;
}

export const SimulatorControls: React.FC<SimulatorControlsProps> = ({
  selectedFlight,
  allFlights,
  onUpdateFlights,
  onAddNotification,
  isAutoSimulate,
  setIsAutoSimulate,
}) => {
  const [lastAction, setLastAction] = useState<string>('Simulator Ready');

  // Trigger Gate Change simulation
  const handleSimulateGateChange = () => {
    if (!selectedFlight) return;

    const alphabet = 'ABCDEFGH';
    const num = Math.floor(Math.random() * 30) + 1;
    const newGate = `${alphabet[Math.floor(Math.random() * alphabet.length)]}${num}`;
    const oldGate = selectedFlight.gateArrival;

    if (newGate === oldGate) {
      handleSimulateGateChange(); // retry
      return;
    }

    const updatedFlights = allFlights.map((f) => {
      if (f.id === selectedFlight.id) {
        // Change gate departure or arrival depending on status
        if (f.status === 'scheduled' || f.status === 'boarding') {
          return { ...f, gateDeparture: newGate };
        } else {
          return { ...f, gateArrival: newGate };
        }
      }
      return f;
    });

    const isDepartureGate = selectedFlight.status === 'scheduled' || selectedFlight.status === 'boarding';
    const gateLabel = isDepartureGate ? 'Departure Gate' : 'Arrival Gate';
    const oldVal = isDepartureGate ? selectedFlight.gateDeparture : selectedFlight.gateArrival;

    const newNotification: NotificationLog = {
      id: `nt-${Date.now()}`,
      flightId: selectedFlight.id,
      flightNumber: selectedFlight.flightNumber,
      type: 'gate_change',
      title: `Gate Update: ${selectedFlight.flightNumber}`,
      message: `${gateLabel} changed from ${oldVal} to ${newGate} at Terminal ${
        isDepartureGate ? selectedFlight.terminalDeparture : selectedFlight.terminalArrival
      }.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isRead: false,
      priority: 'high',
    };

    onUpdateFlights(updatedFlights);
    onAddNotification(newNotification);
    playAirportChime();
    setLastAction(`Changed ${selectedFlight.flightNumber} gate to ${newGate}`);
  };

  // Trigger Arrival Delay simulation
  const handleSimulateDelay = () => {
    if (!selectedFlight) return;

    const delayMinutes = (Math.floor(Math.random() * 3) + 1) * 15; // 15, 30, 45 mins
    const originArrivalSec = new Date(selectedFlight.scheduledArrival).getTime();
    const newArrival = new Date(originArrivalSec + delayMinutes * 60 * 1000).toISOString();

    const updatedFlights = allFlights.map((f) => {
      if (f.id === selectedFlight.id) {
        return {
          ...f,
          status: 'delayed' as const,
          scheduledArrival: newArrival,
        };
      }
      return f;
    });

    const newNotification: NotificationLog = {
      id: `nt-${Date.now()}`,
      flightId: selectedFlight.id,
      flightNumber: selectedFlight.flightNumber,
      type: 'delay',
      title: `Flight Delayed: ${selectedFlight.flightNumber}`,
      message: `${selectedFlight.origin.code} ➔ ${selectedFlight.destination.code} is delayed. New ETA is ${new Date(
        newArrival
      ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (+${delayMinutes}m).`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isRead: false,
      priority: 'critical',
    };

    onUpdateFlights(updatedFlights);
    onAddNotification(newNotification);
    playAirportChime();
    setLastAction(`Delayed ${selectedFlight.flightNumber} by ${delayMinutes} mins`);
  };

  // Trigger Baggage Carousel assignment change
  const handleSimulateBaggageCarousel = () => {
    if (!selectedFlight) return;

    const carousels = ['Carousel 1', 'Carousel 3', 'Carousel 4', 'Carousel 7', 'Carousel 11', 'Carousel 12'];
    const oldCarousel = selectedFlight.baggageCarousel || 'None';
    const newCarousel = carousels[Math.floor(Math.random() * carousels.length)];

    const updatedFlights = allFlights.map((f) => {
      if (f.id === selectedFlight.id) {
        return { ...f, baggageCarousel: newCarousel };
      }
      return f;
    });

    const newNotification: NotificationLog = {
      id: `nt-${Date.now()}`,
      flightId: selectedFlight.id,
      flightNumber: selectedFlight.flightNumber,
      type: 'baggage',
      title: `Baggage Claim: ${selectedFlight.flightNumber}`,
      message: `Baggage for arrivals from ${selectedFlight.origin.city} is reassigned to ${newCarousel} (shifted from ${oldCarousel}).`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isRead: false,
      priority: 'info',
    };

    onUpdateFlights(updatedFlights);
    onAddNotification(newNotification);
    playAirportChime();
    setLastAction(`Baggage reassigned to ${newCarousel}`);
  };

  // Manual Milestone update cycles
  const handleCycleStatus = () => {
    if (!selectedFlight) return;

    const statuses: ('scheduled' | 'boarding' | 'en_route' | 'landed' | 'cancelled')[] = [
      'scheduled',
      'boarding',
      'en_route',
      'landed',
    ];
    const currentIndex = statuses.indexOf(selectedFlight.status);
    const nextIndex = (currentIndex + 1) % statuses.length;
    const nextStatus = statuses[nextIndex];

    const updatedFlights = allFlights.map((f) => {
      if (f.id === selectedFlight.id) {
        let telemetry = { ...f.telemetry };
        let actualDeparture = f.actualDeparture;
        let actualArrival = f.actualArrival;

        if (nextStatus === 'scheduled') {
          telemetry = { altitude: 0, speed: 0, heading: telemetry.heading, progress: 0 };
          actualDeparture = undefined;
          actualArrival = undefined;
        } else if (nextStatus === 'boarding') {
          telemetry = { altitude: 0, speed: 0, heading: telemetry.heading, progress: 0 };
        } else if (nextStatus === 'en_route') {
          // just taking off
          telemetry = { altitude: 12000, speed: 280, heading: telemetry.heading, progress: 5 };
          actualDeparture = new Date().toISOString();
        } else if (nextStatus === 'landed') {
          telemetry = { altitude: 0, speed: 0, heading: telemetry.heading, progress: 100 };
          actualArrival = new Date().toISOString();
        }

        return {
          ...f,
          status: nextStatus,
          telemetry,
          actualDeparture,
          actualArrival,
        };
      }
      return f;
    });

    let message = '';
    let category: 'departure' | 'boarding' | 'arrival' = 'boarding';
    let priority: 'info' | 'high' | 'critical' = 'info';

    if (nextStatus === 'boarding') {
      message = `${selectedFlight.flightNumber} has begun passenger boarding at Gate ${selectedFlight.gateDeparture}.`;
      category = 'boarding';
      priority = 'high';
    } else if (nextStatus === 'en_route') {
      message = `${selectedFlight.flightNumber} is airborne. Terminal Gate ${selectedFlight.gateDeparture} fully closed. En route tracking active.`;
      category = 'departure';
      priority = 'high';
    } else if (nextStatus === 'landed') {
      message = `${selectedFlight.flightNumber} has safely landed at terminal ${selectedFlight.terminalArrival}, Gate ${
        selectedFlight.gateArrival
      }. Baggage assigned: ${selectedFlight.baggageCarousel || 'TBD'}`;
      category = 'arrival';
      priority = 'high';
    } else {
      message = `${selectedFlight.flightNumber} status reset to Scheduled flights log.`;
    }

    if (message) {
      const newNotification: NotificationLog = {
        id: `nt-${Date.now()}`,
        flightId: selectedFlight.id,
        flightNumber: selectedFlight.flightNumber,
        type: category,
        title: `${nextStatus.replace('_', ' ').toUpperCase()}: ${selectedFlight.flightNumber}`,
        message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        isRead: false,
        priority,
      };
      onAddNotification(newNotification);
      playAirportChime();
    }

    onUpdateFlights(updatedFlights);
    setLastAction(`Cycled status of ${selectedFlight.flightNumber} to ${nextStatus.toUpperCase()}`);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-5 shadow-2xl relative overflow-hidden">
      {/* Absolute indicator pulse layout */}
      <div className="absolute top-0 right-0 p-3 flex gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${isAutoSimulate ? 'bg-emerald-500 animate-ping' : 'bg-slate-700'}`} />
      </div>

      <div className="flex items-center gap-2.5 mb-4 border-b border-slate-800/80 pb-3">
        <Radio className={`w-5 h-5 ${isAutoSimulate ? 'text-emerald-500 animate-pulse' : 'text-slate-400'}`} />
        <div>
          <h4 className="text-sm font-bold text-slate-100 font-display">ATC Operations Flight Deck</h4>
          <p className="text-[10px] text-slate-500">
            Simulate real-time telemetry changes, airspace events, gate reallocations, and carousel schedules.
          </p>
        </div>
      </div>

      {/* Simulator Actions Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        
        {/* Toggle Automated Simulation */}
        <div className="bg-slate-950/65 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-mono text-slate-500">SIMULATOR FREQUENCY</div>
            <div className="text-xs font-bold text-slate-200 mt-0.5 flex items-center gap-1.5">
              <span>Automated Airspace Stream</span>
            </div>
            <p className="text-[9px] text-slate-500 mt-1 leading-snug">
              Triggers linear aircraft movement (+2%), coordinates recalculation, background gate changes, and autopilot landing updates automatically.
            </p>
          </div>
          <button
            onClick={() => setIsAutoSimulate(!isAutoSimulate)}
            className={`w-full py-2 px-3 mt-3 font-mono text-[10px] font-bold rounded-lg border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              isAutoSimulate
                ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-900/30'
                : 'bg-slate-800/80 text-slate-300 border-slate-700/60 hover:bg-slate-700'
            }`}
          >
            {isAutoSimulate ? (
              <>
                <Square className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                Stop Live Stream
              </>
            ) : (
              <>
                <Play className="w-3 h-3 text-slate-400 fill-slate-400" />
                Initialize Live Stream
              </>
            )}
          </button>
        </div>

        {/* Gate change action */}
        <div className="bg-slate-950/65 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-mono text-slate-500">GATE REALLOCATION</div>
            <div className="text-xs font-bold text-slate-200 mt-0.5">Instant Gate Shift</div>
            <p className="text-[9px] text-slate-500 mt-1 leading-snug">
              Triggers a random gate change (departure/arrival) on the active flight. Sends a real-time 'High Priority' push notification.
            </p>
          </div>
          <button
            onClick={handleSimulateGateChange}
            disabled={!selectedFlight}
            id="sim-gate-btn"
            className="w-full py-2 px-3 mt-3 bg-slate-800/80 hover:bg-slate-700 disabled:opacity-45 disabled:hover:bg-slate-800/80 text-slate-200 border border-slate-700/60 transition font-mono text-[10px] font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3 h-3" />
            Change Terminal Gate
          </button>
        </div>

        {/* Delay action */}
        <div className="bg-slate-950/65 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-mono text-slate-500">SCHEDULE RESCHEDULER</div>
            <div className="text-xs font-bold text-slate-200 mt-0.5">Inject Operational Delay</div>
            <p className="text-[9px] text-slate-500 mt-1 leading-snug">
              Postpones scheduled arrival by +15, 30, or 45 mins. Changes status code to DELAYED and shoots a high-contrast 'Critical Alert' banner.
            </p>
          </div>
          <button
            onClick={handleSimulateDelay}
            disabled={!selectedFlight || selectedFlight.status === 'landed'}
            id="sim-delay-btn"
            className="w-full py-2 px-3 mt-3 bg-slate-800/80 hover:bg-slate-700 disabled:opacity-45 disabled:hover:bg-slate-800/80 text-slate-200 border border-slate-700/60 transition font-mono text-[10px] font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Clock className="w-3 h-3" />
            Delay Active Arrival
          </button>
        </div>

        {/* Milestone stepper / Baggage */}
        <div className="bg-slate-950/65 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-mono text-slate-500">OPERATIONAL MILESTONES</div>
            <div className="text-xs font-bold text-slate-200 mt-0.5">Force Status / Carousel</div>
            <p className="text-[9px] text-slate-500 mt-1 leading-snug">
              Cycle active flight status through boarding/en_route/landed milestone limits, or shuffle baggage arrival carousel numbers.
            </p>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleCycleStatus}
              disabled={!selectedFlight}
              id="sim-cycle-btn"
              className="flex-1 py-2 px-2 bg-slate-800/80 hover:bg-slate-700 disabled:opacity-45 disabled:hover:bg-slate-800/80 text-slate-200 border border-slate-700/60 transition font-mono text-[9px] font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
              title="Cycle status: Scheduled -> Boarding -> En-Route -> Landed"
            >
              <RefreshCw className="w-3 h-3" />
              Cycle Status
            </button>
            <button
              onClick={handleSimulateBaggageCarousel}
              disabled={!selectedFlight || selectedFlight.status !== 'landed'}
              id="sim-baggage-btn"
              className="flex-1 py-2 px-2 bg-slate-800/80 hover:bg-slate-700 disabled:opacity-45 disabled:hover:bg-slate-800/80 text-slate-200 border border-slate-700/60 transition font-mono text-[9px] font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
              title="Assigned baggage carousels (Available only on LANDED flights)"
            >
              <Package className="w-3 h-3" />
              Baggage Shift
            </button>
          </div>
        </div>

      </div>

      {/* Simulator Terminal Log bar */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10px] font-mono text-slate-400 bg-slate-950/20 px-3 py-1.5 rounded-lg border border-slate-800/40">
        <div className="flex items-center gap-1.5 text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-slate-600" />
          <span>SIMULATOR CONSOLE LOG:</span>
          <span className="text-cyan-400">{lastAction}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-[9px]">
          <span>AUTOPLAY RULE:</span>
          <span className={isAutoSimulate ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
            {isAutoSimulate ? 'REAL-TIME TRACKING ACTIVE (SPEED x60)' : 'STANDBY'}
          </span>
        </div>
      </div>
    </div>
  );
};
