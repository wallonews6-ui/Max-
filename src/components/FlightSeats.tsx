import React, { useState } from 'react';
import { Seat, Flight } from '../types';
import { Armchair, Shield, Sparkles, CheckCircle, Ticket, Info, Check } from 'lucide-react';

interface FlightSeatsProps {
  flight: Flight;
  onSeatSelect: (seat: Seat) => void;
  selectedSeat: Seat | null;
}

export const FlightSeats: React.FC<FlightSeatsProps> = ({ flight, onSeatSelect, selectedSeat }) => {
  const [isBooked, setIsBooked] = useState(false);
  const [passengerName, setPassengerName] = useState('Abdu Mohammed');

  // Group seats by rows for easier grid rendering
  const rows = React.useMemo(() => {
    const rowMap: Record<number, Seat[]> = {};
    flight.seats.forEach((seat) => {
      const rowNum = parseInt(seat.id.replace(/\D/g, ''), 10);
      if (!rowMap[rowNum]) rowMap[rowNum] = [];
      rowMap[rowNum].push(seat);
    });
    // Sort columns A to F within each row
    Object.keys(rowMap).forEach((r) => {
      rowMap[Number(r)].sort((a, b) => a.id.localeCompare(b.id));
    });
    return rowMap;
  }, [flight]);

  const handleBookSeat = () => {
    if (!selectedSeat) return;
    setIsBooked(true);
  };

  const handleResetBooking = () => {
    setIsBooked(false);
  };

  return (
    <div id="flight-dashboard-seats" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col lg:flex-row gap-6">
      
      {/* Fuselage/Cabin visual representation */}
      <div className="flex-1 flex flex-col items-center">
        <div className="text-center mb-4">
          <div className="text-xs font-semibold text-sky-400 tracking-wider uppercase font-mono">Fuselage Profile</div>
          <h4 className="text-base font-bold text-slate-100 font-display">Boeing 737 MAX Cabin View</h4>
          <p className="text-[11px] text-slate-400 max-w-sm mt-0.5">
            Select a seat to review specific dimensions, configurations, and in-cabin features.
          </p>
        </div>

        {/* Fuselage Container */}
        <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-t-[100px] rounded-b-3xl p-6 relative pb-10">
          
          {/* Nose of the plane */}
          <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-slate-900 to-transparent rounded-t-[150px] border-t border-slate-800" />
          
          {/* Cockpit / Flight Deck Indicator */}
          <div className="w-full text-center border-b border-slate-800/80 pb-4 mb-4 flex flex-col items-center relative z-10">
            <div className="text-[9px] font-mono text-slate-500 tracking-widest uppercase">FLIGHT DECK / COCKPIT</div>
            <div className="w-24 h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden">
              <div className="w-full h-full bg-slate-700"></div>
            </div>
          </div>

          {/* Cabin Divider */}
          <div className="flex justify-between items-center px-4 py-1.5 mb-3 bg-slate-900/60 rounded border border-slate-800/40 text-[10px] text-slate-400 font-mono">
            <span>First Class (Rows 1-3)</span>
            <Sparkles className="w-3 h-3 text-amber-400" />
          </div>

          {/* Seat Grid Layout */}
          <div className="space-y-2 select-none">
            {Object.entries(rows).map(([rowStr, rowSeats]) => {
              const rowNum = Number(rowStr);
              const isFirstClass = rowNum <= 3;
              const isExitRow = rowNum === 9;

              return (
                <div key={`row-${rowNum}`} className="flex flex-col gap-0.5">
                  {/* Exit Row Alert Panel */}
                  {isExitRow && (
                    <div className="flex items-center justify-between px-3 py-1 mb-1.5 bg-amber-500/10 border border-amber-500/20 rounded text-[9px] text-amber-400 font-mono">
                      <span className="flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        EXIT ROW - ACTIVE ASSISTANCE REQ
                      </span>
                      <span>+2 INCH LEG SPACE</span>
                    </div>
                  )}

                  {/* Seat Row */}
                  <div className="flex items-center justify-between">
                    {/* Row Indicator L */}
                    <span className="text-[10px] font-mono font-semibold text-slate-600 w-5 text-right pr-1">
                      {rowNum}
                    </span>

                    {/* Left Hand Seats */}
                    <div className="flex gap-1.5 flex-1 justify-end pr-3">
                      {rowSeats.slice(0, isFirstClass ? 2 : 3).map((seat) => {
                        const isSelected = selectedSeat?.id === seat.id;
                        return (
                          <button
                            key={seat.id}
                            disabled={seat.status === 'occupied' || isBooked}
                            onClick={() => onSeatSelect(seat)}
                            id={`seat-btn-${seat.id}`}
                            className={`w-8 h-8 rounded-md flex items-center justify-center transition-all cursor-pointer border ${
                              seat.status === 'occupied'
                                ? 'bg-slate-800/50 border-slate-800 text-slate-600 cursor-not-allowed'
                                : isSelected
                                ? 'bg-cyan-500 border-cyan-400 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                                : isFirstClass
                                ? 'bg-amber-950/20 border-amber-500/30 hover:bg-amber-900/40 text-amber-500 hover:border-amber-400'
                                : seat.class === 'business'
                                ? 'bg-sky-950/20 border-sky-500/30 hover:bg-sky-900/40 text-sky-400 hover:border-sky-400'
                                : 'bg-slate-900 border-slate-700/60 hover:bg-slate-800 text-slate-300 hover:border-slate-500'
                            }`}
                            title={`Seat ${seat.id} (${seat.class.toUpperCase()}) - ${seat.status}`}
                          >
                            <span className="text-[9px] font-mono font-bold">{seat.id}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Aisle */}
                    <div className="flex justify-center items-center w-6 relative">
                      <div className="absolute inset-y-0 w-[1px] bg-slate-800/60 border-dashed" />
                      <span className="block text-[8px] font-mono font-bold text-slate-700 transform rotate-90 leading-none">
                        AISLE
                      </span>
                    </div>

                    {/* Right Hand Seats */}
                    <div className="flex gap-1.5 flex-1 justify-start pl-3">
                      {rowSeats.slice(isFirstClass ? 2 : 3).map((seat) => {
                        const isSelected = selectedSeat?.id === seat.id;
                        return (
                          <button
                            key={seat.id}
                            disabled={seat.status === 'occupied' || isBooked}
                            onClick={() => onSeatSelect(seat)}
                            id={`seat-btn-${seat.id}`}
                            className={`w-8 h-8 rounded-md flex items-center justify-center transition-all cursor-pointer border ${
                              seat.status === 'occupied'
                                ? 'bg-slate-800/50 border-slate-800 text-slate-600 cursor-not-allowed'
                                : isSelected
                                ? 'bg-cyan-500 border-cyan-400 text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                                : isFirstClass
                                ? 'bg-amber-950/20 border-amber-500/30 hover:bg-amber-900/40 text-amber-500 hover:border-amber-400'
                                : seat.class === 'business'
                                ? 'bg-sky-950/20 border-sky-500/30 hover:bg-sky-900/40 text-sky-400 hover:border-sky-400'
                                : 'bg-slate-900 border-slate-700/60 hover:bg-slate-800 text-slate-300 hover:border-slate-500'
                            }`}
                            title={`Seat ${seat.id} (${seat.class.toUpperCase()}) - ${seat.status}`}
                          >
                            <span className="text-[9px] font-mono font-bold">{seat.id}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Row Indicator R */}
                    <span className="text-[10px] font-mono font-semibold text-slate-600 w-5 text-left pl-1">
                      {rowNum}
                    </span>
                  </div>

                  {/* Economy Label Marker */}
                  {rowNum === 3 && (
                    <div className="flex justify-between items-center px-4 py-1 my-2 bg-slate-900/60 rounded border border-slate-800/40 text-[10px] text-slate-400 font-mono">
                      <span>Preferred Cabin (Row 4-6)</span>
                      <Shield className="w-3 h-3 text-sky-400" />
                    </div>
                  )}
                  {rowNum === 6 && (
                    <div className="flex justify-between items-center px-4 py-1 my-2 bg-slate-900/60 rounded border border-slate-800/40 text-[10px] text-slate-400 font-mono">
                      <span>Standard Economy (Row 7-15)</span>
                      <Armchair className="w-3 h-3 text-slate-500" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Map Color Keys */}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-8 border-t border-slate-800/80 pt-4 text-[10px] font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-slate-800 border border-slate-700 rounded" />
              <span className="text-slate-500">Occupied</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-amber-950/30 border border-amber-500/80 rounded" />
              <span className="text-amber-400 font-semibold">First</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-sky-950/30 border border-sky-500/80 rounded" />
              <span className="text-sky-400 font-semibold">Business+</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-slate-900 border border-slate-700 rounded" />
              <span className="text-slate-300">Economy</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-cyan-500 border border-cyan-400 rounded" />
              <span className="text-cyan-400 font-bold">Selected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Side Panel / Boarding Pass */}
      <div className="w-full lg:w-80 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800 pt-6 lg:pt-0 lg:pl-6">
        
        {!selectedSeat ? (
          <div className="h-full flex flex-col justify-center items-center text-center p-6 text-slate-500 border border-slate-800 border-dashed rounded-xl min-h-[300px]">
            <Armchair className="w-10 h-10 text-slate-600 mb-3" />
            <span className="text-sm font-semibold text-slate-400">No Seat Selected</span>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Click any available seat row on the Boeing 737 cabin grid to review details, select, and print your virtual ticket.
            </p>
          </div>
        ) : isBooked ? (
          /* Printed Boarding Pass Visual pass representation */
          <div className="animate-fade-in space-y-4">
            <div className="rounded-xl border border-dashed border-emerald-500/50 bg-emerald-950/10 p-3 flex items-center gap-2 text-[11px] text-emerald-400 font-mono">
              <CheckCircle className="w-4 h-4" />
              <span>VIRTUAL BOARDING PASS CONFLICT-CLEARED</span>
            </div>

            {/* Simulated Printed Ticket */}
            <div className="bg-white text-slate-950 rounded-2xl shadow-2xl overflow-hidden font-sans border-r-8 border-cyan-600 relative">
              {/* Semi circle notches to look like real ticket */}
              <div className="absolute left-[-10px] top-1/2 -translate-y-1/2 w-5 h-5 bg-slate-950 rounded-full" />
              
              {/* Airline Header */}
              <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded bg-cyan-500 flex items-center justify-center font-bold text-slate-950 text-xs">
                    {flight.airline.code}
                  </div>
                  <span className="text-xs font-mono font-bold tracking-widest uppercase">{flight.airline.name}</span>
                </div>
                <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded uppercase">
                  Boarding Pass
                </span>
              </div>

              {/* Ticket Details */}
              <div className="p-4 space-y-4">
                <div className="flex justify-between border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-[8px] uppercase tracking-wider text-slate-400">PASSENGER NAME</div>
                    <input
                      type="text"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      className="text-xs font-bold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-200 focus:outline-none focus:border-slate-400 py-0.5 transition"
                    />
                  </div>
                  <div className="text-right">
                    <div className="text-[8px] uppercase tracking-wider text-slate-400 font-mono">FLIGHT</div>
                    <div className="text-xs font-bold font-mono text-slate-800">{flight.flightNumber}</div>
                  </div>
                </div>

                <div className="flex justify-between items-center border-b border-slate-100 pb-3 font-mono">
                  <div>
                    <div className="text-xl font-black font-display text-slate-900">{flight.origin.code}</div>
                    <div className="text-[8px] uppercase text-slate-400">{flight.origin.city}</div>
                  </div>
                  
                  {/* Arrow Curve */}
                  <div className="flex flex-col items-center flex-1 mx-2">
                    <div className="text-[8px] text-slate-400 font-sans">{flight.aircraft.model.includes('737 MAX') ? 'B737-MAX' : 'JET'}</div>
                    <div className="w-full flex items-center gap-1">
                      <div className="h-[1px] bg-slate-300 flex-1" />
                      <Plane className="w-3.5 h-3.5 text-cyan-600 transform rotate-90" />
                      <div className="h-[1px] bg-slate-300 flex-1" />
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <div className="text-xl font-black font-display text-slate-900">{flight.destination.code}</div>
                    <div className="text-[8px] uppercase text-slate-400">{flight.destination.city}</div>
                  </div>
                </div>

                {/* Seat & Times Details Row */}
                <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-3 text-xs">
                  <div>
                    <div className="text-[8px] uppercase text-slate-400 font-mono">SEAT</div>
                    <div className="font-mono font-bold text-slate-900">{selectedSeat.id}</div>
                  </div>
                  <div>
                    <div className="text-[8px] uppercase text-slate-400 font-mono">GATE</div>
                    <div className="font-mono font-bold text-slate-900">{flight.gateDeparture || 'A10'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[8px] uppercase text-slate-400 font-mono">CLASS</div>
                    <div className="font-semibold text-slate-900 text-[10px] capitalize font-sans">{selectedSeat.class}</div>
                  </div>
                </div>

                {/* Simulated QR barcode barcode for ticket */}
                <div className="pt-2 flex flex-col items-center">
                  <div className="flex gap-0.5 justify-center opacity-85 select-none my-1" title="Virtual QR Boarding Ticket Code">
                    {/* Programmatic simulated zebra-barcode vertical blocks */}
                    {[8, 14, 24, 6, 12, 18, 4, 16, 20, 8, 12, 18, 22, 6, 14, 18, 20, 8, 4, 12, 16].map((h, i) => (
                      <div 
                        key={i} 
                        className="bg-slate-900" 
                        style={{ 
                          width: i % 3 === 0 ? '3px' : i % 2 === 0 ? '1px' : '2px', 
                          height: '24px' 
                        }} 
                      />
                    ))}
                  </div>
                  <div className="text-[8px] font-mono text-slate-400 tracking-widest mt-1">
                    TXN-737-{flight.id.replace(/\D/g, '')}-{selectedSeat.id}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleResetBooking}
              className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs font-semibold rounded-xl border border-slate-700/60 transition cursor-pointer"
            >
              Select Another Seat
            </button>
          </div>
        ) : (
          /* Preview Seat Details */
          <div className="flex flex-col h-full justify-between gap-6">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono bg-cyan-950/40 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded">
                    SEAT PROFILE
                  </span>
                  <h4 className="text-xl font-bold text-slate-100 font-display mt-1">Seat {selectedSeat.id}</h4>
                </div>
                <span className="text-2xl font-black text-cyan-400 font-sans">
                  ${selectedSeat.price}
                </span>
              </div>

              {/* Seat Specs Box */}
              <div className="space-y-2 text-xs font-mono text-slate-400 bg-slate-950/60 border border-slate-800/80 rounded-xl p-3">
                <div className="flex justify-between items-center py-1 border-b border-slate-900">
                  <span className="text-slate-500">Cabin Class:</span>
                  <span className="text-slate-200 capitalize">{selectedSeat.class}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-900">
                  <span className="text-slate-500">Fuselage Row:</span>
                  <span className="text-slate-200">{selectedSeat.id.replace(/\D/g, '')}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-900">
                  <span className="text-slate-500">Location:</span>
                  <span className="text-slate-150">
                    {selectedSeat.id.endsWith('A') || selectedSeat.id.endsWith('F') 
                      ? 'Window Seat' 
                      : selectedSeat.id.endsWith('C') || selectedSeat.id.endsWith('D') 
                      ? 'Aisle Seat' 
                      : 'Middle Seat'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-500">Legroom Dimension:</span>
                  <span className="text-emerald-400 font-bold">
                    {selectedSeat.class === 'first' 
                      ? '42 in. (Extra Large)' 
                      : selectedSeat.id.replace(/\D/g, '') === '9' 
                      ? '35 in. (Exit Row Advantage)' 
                      : '31 in. (Standard)'}
                  </span>
                </div>
              </div>

              {/* Cabin Amenities bullet board */}
              <div className="space-y-2 border border-slate-800 rounded-xl p-3.5 bg-slate-900/40">
                <div className="font-semibold text-slate-200 text-xs font-mono flex items-center gap-1.5 mb-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Amenities Included:
                </div>
                <ul className="text-[11px] space-y-1.5 text-slate-400">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-cyan-500" />
                    USB-C 45W Seat Power Supply
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-cyan-500" />
                    Live 737 MAX In-flight WiFi System
                  </li>
                  {selectedSeat.class === 'first' && (
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-amber-400" />
                      Premium lounge invitation & priority baggage
                    </li>
                  )}
                  {selectedSeat.id.replace(/\D/g, '') === '9' && (
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-cyan-500" />
                      Assigned exit row quick evacuation tag
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Confirm button */}
            <div className="space-y-3">
              <button
                onClick={handleBookSeat}
                className="w-full py-3 px-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.15)] flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Ticket className="w-4 h-4 text-slate-950" />
                Confirm Virtual Booking
              </button>
              <div className="flex gap-1 items-start text-[10px] text-slate-500 p-1 font-sans">
                <Info className="w-3 h-3 text-slate-500 flex-shrink-0 mt-0.5" />
                <span>
                  No credit card is required. Virtual booking immediately generates simulation Boarding Ticket.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
