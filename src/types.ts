export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  timezone: string;
}

export type FlightStatus = 'scheduled' | 'boarding' | 'en_route' | 'delayed' | 'landed' | 'cancelled';

export interface Telemetry {
  altitude: number;      // in feet
  speed: number;         // in knots
  heading: number;       // in degrees
  progress: number;      // 0 to 100 percentage
  latitude?: number;
  longitude?: number;
}

export interface Seat {
  id: string;
  class: 'first' | 'business' | 'economy';
  status: 'occupied' | 'available' | 'selected';
  price?: number;
}

export interface Flight {
  id: string;
  flightNumber: string;
  airline: {
    name: string;
    logo: string; // Tailwind bg color icon or abbreviation
    code: string;
  };
  aircraft: {
    model: string; // e.g. "Boeing 737 MAX 8", "Boeing 787-9"
    registration: string;
    capacity: number;
  };
  origin: Airport;
  destination: Airport;
  status: FlightStatus;
  scheduledDeparture: string; // ISO String
  actualDeparture?: string;   // ISO String
  scheduledArrival: string;   // ISO String
  actualArrival?: string;     // ISO String
  terminalDeparture: string;
  gateDeparture: string;
  terminalArrival: string;
  gateArrival: string;
  baggageCarousel?: string;
  telemetry: Telemetry;
  seats: Seat[];
}

export interface NotificationLog {
  id: string;
  flightId: string;
  flightNumber: string;
  type: 'gate_change' | 'delay' | 'boarding' | 'baggage' | 'arrival' | 'departure';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  priority: 'info' | 'high' | 'critical';
}
