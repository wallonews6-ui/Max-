import { Flight, Seat, Airport } from './types';

// Helper to generate a standardized list of seats for a Boeing 737 MAX 8 or equivalent
export function generateSeats(flightId: string): Seat[] {
  const seats: Seat[] = [];
  
  // First Class: Rows 1-3 (2-2 Configuration: A, D, E, F)
  for (let row = 1; row <= 3; row++) {
    ['A', 'C', 'D', 'F'].forEach((letter) => {
      // Deterministic occupancy based on seat coordinates to feel alive
      const occupancyHash = (flightId.charCodeAt(0) + row + letter.charCodeAt(0)) % 10;
      const status = occupancyHash < 5 ? 'occupied' : 'available';
      seats.push({
        id: `${row}${letter}`,
        class: 'first',
        status,
        price: 150 + row * 20,
      });
    });
  }

  // Economy Class: Rows 4-15 (3-3 Configuration: A, B, C, D, E, F)
  for (let row = 4; row <= 15; row++) {
    ['A', 'B', 'C', 'D', 'E', 'F'].forEach((letter) => {
      const occupancyHash = (flightId.charCodeAt(1) + row + letter.charCodeAt(0)) % 10;
      // Exit row (row 9)
      const isExitRow = row === 9;
      const seatClass = row <= 6 ? 'business' : 'economy'; // Front economy as premium/business
      const status = occupancyHash < 6 ? 'occupied' : 'available';
      seats.push({
        id: `${row}${letter}`,
        class: seatClass,
        status,
        price: seatClass === 'business' ? 90 + row * 5 : 45 + row * 3 + (isExitRow ? 25 : 0),
      });
    });
  }

  return seats;
}

export const airports: Record<string, Airport> = {
  JFK: { code: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'USA', timezone: 'EST (UTC-5)' },
  LAX: { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'USA', timezone: 'PST (UTC-8)' },
  ORD: { code: 'ORD', name: 'O\'Hare International', city: 'Chicago', country: 'USA', timezone: 'CST (UTC-6)' },
  MIA: { code: 'MIA', name: 'Miami International', city: 'Miami', country: 'USA', timezone: 'EST (UTC-5)' },
  SFO: { code: 'SFO', name: 'San Francisco International', city: 'San Francisco', country: 'USA', timezone: 'PST (UTC-8)' },
  SEA: { code: 'SEA', name: 'Seattle-Tacoma International', city: 'Seattle', country: 'USA', timezone: 'PST (UTC-8)' },
  LHR: { code: 'LHR', name: 'London Heathrow', city: 'London', country: 'UK', timezone: 'GMT (UTC+0)' },
  CDG: { code: 'CDG', name: 'Charles de Gaulle', city: 'Paris', country: 'France', timezone: 'CET (UTC+1)' },
  DXB: { code: 'DXB', name: 'Dubai International', city: 'Dubai', country: 'UAE', timezone: 'GST (UTC+4)' },
  SIN: { code: 'SIN', name: 'Singapore Changi', city: 'Singapore', country: 'Singapore', timezone: 'SGT (UTC+8)' }
};

export const initialFlights: Flight[] = [
  {
    id: 'fl-737-01',
    flightNumber: 'AA1930',
    airline: { name: 'American Airlines', code: 'AA', logo: 'bg-blue-600 text-white' },
    aircraft: { model: 'Boeing 737 MAX 8', registration: 'N324AA', capacity: 172 },
    origin: airports.ORD,
    destination: airports.MIA,
    status: 'en_route',
    scheduledDeparture: new Date(Date.now() - 40 * 60 * 1000).toISOString(), // 40m ago
    actualDeparture: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    scheduledArrival: new Date(Date.now() + 110 * 60 * 1000).toISOString(), // 1h50m from now
    terminalDeparture: 'T3',
    gateDeparture: 'H14',
    terminalArrival: 'NT',
    gateArrival: 'D24',
    baggageCarousel: 'Carousel 4',
    telemetry: {
      altitude: 36000,
      speed: 465,
      heading: 145,
      progress: 25,
    },
    seats: [] // generated in code or lazy
  },
  {
    id: 'fl-737-02',
    flightNumber: 'UA2364',
    airline: { name: 'United Airlines', code: 'UA', logo: 'bg-sky-700 text-white' },
    aircraft: { model: 'Boeing 737 MAX 9', registration: 'N37513', capacity: 179 },
    origin: airports.LAX,
    destination: airports.SFO,
    status: 'boarding',
    scheduledDeparture: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15m from now
    scheduledArrival: new Date(Date.now() + 95 * 60 * 1000).toISOString(),
    terminalDeparture: 'T7',
    gateDeparture: '71B',
    terminalArrival: 'T3',
    gateArrival: 'F12',
    baggageCarousel: 'Carousel 2',
    telemetry: {
      altitude: 0,
      speed: 0,
      heading: 320,
      progress: 0,
    },
    seats: []
  },
  {
    id: 'fl-737-03',
    flightNumber: 'WN845',
    airline: { name: 'Southwest Airlines', code: 'WN', logo: 'bg-amber-500 text-yellow-950' },
    aircraft: { model: 'Boeing 737 MAX 8', registration: 'N8717M', capacity: 175 },
    origin: airports.SFO,
    destination: airports.SEA,
    status: 'delayed',
    scheduledDeparture: new Date(Date.now() - 20 * 60 * 1000).toISOString(), // Should have departed 20m ago
    scheduledArrival: new Date(Date.now() + 115 * 60 * 1000).toISOString(),
    terminalDeparture: 'T1',
    gateDeparture: 'B18',
    terminalArrival: 'A',
    gateArrival: 'A10',
    baggageCarousel: 'Carousel 8',
    telemetry: {
      altitude: 0,
      speed: 0,
      heading: 360,
      progress: 0,
    },
    seats: []
  },
  {
    id: 'fl-787-04',
    flightNumber: 'BA207',
    airline: { name: 'British Airways', code: 'BA', logo: 'bg-indigo-950 text-blue-200' },
    aircraft: { model: 'Boeing 787-9 Dreamliner', registration: 'G-ZBJA', capacity: 216 },
    origin: airports.LHR,
    destination: airports.JFK,
    status: 'en_route',
    scheduledDeparture: new Date(Date.now() - 180 * 60 * 1000).toISOString(), // 3h ago
    actualDeparture: new Date(Date.now() - 175 * 60 * 1000).toISOString(),
    scheduledArrival: new Date(Date.now() + 240 * 60 * 1000).toISOString(), // 4h from now
    terminalDeparture: 'T5',
    gateDeparture: 'B44',
    terminalArrival: 'T7',
    gateArrival: 'Gate 4',
    baggageCarousel: 'Carousel 11',
    telemetry: {
      altitude: 39000,
      speed: 495,
      heading: 278,
      progress: 42,
    },
    seats: []
  },
  {
    id: 'fl-737-05',
    flightNumber: 'DL1423',
    airline: { name: 'Delta Air Lines', code: 'DL', logo: 'bg-red-800 text-white' },
    aircraft: { model: 'Boeing 737 MAX 9', registration: 'N502DL', capacity: 180 },
    origin: airports.JFK,
    destination: airports.LAX,
    status: 'scheduled',
    scheduledDeparture: new Date(Date.now() + 120 * 60 * 1000).toISOString(), // 2h from now
    scheduledArrival: new Date(Date.now() + 480 * 60 * 1000).toISOString(),
    terminalDeparture: 'T4',
    gateDeparture: 'B28',
    terminalArrival: 'T3',
    gateArrival: '34A',
    baggageCarousel: 'Carousel 5',
    telemetry: {
      altitude: 0,
      speed: 0,
      heading: 250,
      progress: 0,
    },
    seats: []
  },
  {
    id: 'fl-777-06',
    flightNumber: 'SQ318',
    airline: { name: 'Singapore Airlines', code: 'SQ', logo: 'bg-amber-900 text-amber-200' },
    aircraft: { model: 'Boeing 777-300ER', registration: '9V-SWB', capacity: 264 },
    origin: airports.DXB,
    destination: airports.SIN,
    status: 'en_route',
    scheduledDeparture: new Date(Date.now() - 320 * 60 * 1000).toISOString(), // 5h20m ago
    actualDeparture: new Date(Date.now() - 315 * 60 * 1000).toISOString(),
    scheduledArrival: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1h to arrival
    terminalDeparture: 'T3',
    gateDeparture: 'B12',
    terminalArrival: 'T3',
    gateArrival: 'A4',
    baggageCarousel: 'Carousel 12',
    telemetry: {
      altitude: 35000,
      speed: 512,
      heading: 105,
      progress: 84,
    },
    seats: []
  },
  {
    id: 'fl-737-07',
    flightNumber: 'WN412',
    airline: { name: 'Southwest Airlines', code: 'WN', logo: 'bg-amber-500 text-yellow-950' },
    aircraft: { model: 'Boeing 737 MAX 8', registration: 'N8822A', capacity: 175 },
    origin: airports.LAX,
    destination: airports.SFO,
    status: 'landed',
    scheduledDeparture: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    actualDeparture: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    scheduledArrival: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15m ago
    actualArrival: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    terminalDeparture: 'T1',
    gateDeparture: '12A',
    terminalArrival: 'T3',
    gateArrival: 'G14',
    baggageCarousel: 'Carousel 1',
    telemetry: {
      altitude: 0,
      speed: 0,
      heading: 320,
      progress: 100,
    },
    seats: []
  }
].map(f => {
  f.seats = generateSeats(f.id);
  return f;
});
