import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LiveAmbulanceMap } from '../components/LiveAmbulanceMap';
import { Truck, Navigation, Clock, Activity } from 'lucide-react';
import { HostelId, HOSTEL_DESTINATIONS } from '../services/routingService';

const DISPATCH_STORAGE_KEY = 'vithealth_active_ambulance_dispatch';

interface ActiveDispatch {
  emergencyId: string;
  hostelId: HostelId;
  roomNumber: string;
}

export const AmbulanceDashboard: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  const [status, setStatus] = useState<string>('AVAILABLE');
  const [beaconActive, setBeaconActive] = useState<boolean>(true);
  const [activeDispatch] = useState<ActiveDispatch | null>(() => {
    try {
      const saved = localStorage.getItem(DISPATCH_STORAGE_KEY);
      return saved ? JSON.parse(saved) as ActiveDispatch : null;
    } catch {
      return null;
    }
  });
  const destination = activeDispatch ? HOSTEL_DESTINATIONS[activeDispatch.hostelId] : undefined;

  return (
    <div className="space-y-6 text-[#000000]">
      {/* Header Banner */}
      <div className="p-8 rounded-[30px] bg-[#fb4903] text-white border border-[#000000] shadow-none flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1 rounded-[1600px] text-xs font-bold bg-[#ffffff] text-[#000000] border border-[#000000] uppercase tracking-wider">
              SMART AMBULANCE UNIT ALPHA
            </span>
            <span className="text-xs text-white font-bold uppercase tracking-wider">Vehicle: MP-04-VT-1001</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight font-['Space_Grotesk']">Emergency Navigation & Live GPS Console</h2>
          <p className="text-xs text-white max-w-xl font-bold">
            Real-time emergency pick-up assignment, Google Maps route optimization, live Socket.IO GPS location transmission, and vehicle status management.
          </p>
        </div>

        <div className="p-4 rounded-[20px] bg-[#ffffff] text-[#000000] border border-[#000000] text-center shrink-0">
          <p className="text-3xl font-extrabold text-[#fb4903]">{destination ? `${destination.estimatedMinutes} min` : 'STANDBY'}</p>
          <p className="text-[10px] uppercase font-extrabold tracking-wider">{destination ? 'Estimated Arrival' : 'No Active Dispatch'}</p>
        </div>
      </div>

      {/* Sub-Route Specific Views */}

      {path.includes('/status') && (
        <div className="p-8 rounded-[30px] bg-[#ffffff] border border-[#000000] space-y-4 shadow-none">
          <div className="flex items-center justify-between border-b border-[#000000] pb-3">
            <h3 className="text-sm font-extrabold text-[#000000] flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#fb4903] stroke-[2.5]" />
              Ambulance Status Control
            </h3>
            <button
              onClick={() => setBeaconActive(!beaconActive)}
              className={`px-3.5 py-1.5 rounded-[1600px] text-xs font-bold transition-all border border-[#000000] cursor-pointer ${
                beaconActive ? 'bg-[#55db9c] text-[#000000]' : 'bg-[#ffffff] text-[#000000]'
              }`}
            >
              GPS BEACON: {beaconActive ? 'TRANSMITTING' : 'OFFLINE'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs font-bold">
            {['AVAILABLE', 'ASSIGNED', 'EN_ROUTE', 'ARRIVED', 'TRANSPORTING', 'BUSY', 'OFFLINE'].map((st) => (
              <button
                key={st}
                onClick={() => setStatus(st)}
                className={`py-2 px-3 rounded-[1600px] font-bold border border-[#000000] transition-all text-[11px] cursor-pointer ${
                  status === st ? 'bg-[#000000] text-white' : 'bg-[#ffffff] text-[#000000] hover:bg-[#e9e9e9]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      )}

      {path.includes('/history') && (
        <div className="p-8 rounded-[30px] bg-[#ffffff] border border-[#000000] space-y-4 shadow-none">
          <h3 className="text-base font-extrabold text-[#000000] flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#fb4903] stroke-[2.5]" />
            Ambulance Transport Log History
          </h3>
          <div className="p-4 rounded-[20px] bg-[#dceeff] border border-[#000000] text-xs text-[#000000] space-y-2 font-bold">
            <div className="flex justify-between items-center font-bold text-[#000000]">
              <span>Transport #AMB-101 (Block A Floor 3)</span>
              <span className="text-[#000000] bg-[#55db9c] px-3 py-0.5 rounded-[1600px] border border-[#000000] text-[10px]">PATIENT DELIVERED</span>
            </div>
            <p className="text-[#000000] font-medium">Patient delivered to Campus Health Centre Emergency Care Ward. Total transit time: 3.8 minutes.</p>
          </div>
        </div>
      )}

      {/* Main Active Assignment & Map (Shown on Dashboard, Live Map & Current Assignment routes) */}
      {(path.includes('/dashboard') || path.includes('/live-map') || path.includes('/current-assignment') || path.includes('/emergencies') || path === '/ambulance') && (
        <div className="p-8 rounded-[30px] bg-[#ffffff] border border-[#000000] space-y-6 shadow-none">
          <div className="flex items-center justify-between border-b border-[#000000] pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-[1600px] bg-[#fb4903] text-white border border-[#000000] flex items-center justify-center font-bold">
                <Truck className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#000000]">{destination ? 'Current Emergency Pick-Up Assignment' : 'Ambulance Standby'}</h3>
                <p className="text-xs text-[#000000] font-bold uppercase">{activeDispatch ? `Assigned Emergency ID: ${activeDispatch.emergencyId}` : 'Waiting at Campus Clinic for dispatch'}</p>
              </div>
            </div>

            <span className={`px-3.5 py-1 rounded-[1600px] text-xs font-bold border border-[#000000] uppercase ${destination ? 'bg-[#fb4903] text-white' : 'bg-[#55db9c] text-[#000000]'}`}>
              {destination ? 'CRITICAL SEVERITY' : 'AVAILABLE'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-bold">
            <div className="p-4 rounded-[20px] bg-[#dceeff] border border-[#000000] space-y-1">
              <p className="text-[11px] text-[#000000] uppercase font-extrabold tracking-wider">Pick-Up Location</p>
              <p className="text-sm font-extrabold text-[#000000]">{destination ? `${destination.label} - Room ${activeDispatch?.roomNumber}` : 'No destination selected'}</p>
              <p className="text-[10px] text-[#000000] font-bold">{destination ? 'Emergency dispatch active' : 'Campus Clinic standby'}</p>
            </div>

            <div className="p-4 rounded-[20px] bg-[#dceeff] border border-[#000000] space-y-1">
              <p className="text-[11px] text-[#000000] uppercase font-extrabold tracking-wider">Driver Details</p>
              <p className="text-sm font-extrabold text-[#000000]">Karthik Raj / Ramesh Kumar</p>
              <p className="text-[10px] text-[#000000] font-bold">+91 9988776655</p>
            </div>

            <div className="p-4 rounded-[20px] bg-[#dceeff] border border-[#000000] space-y-1">
              <p className="text-[11px] text-[#000000] uppercase font-extrabold tracking-wider">Destination</p>
              <p className="text-sm font-extrabold text-[#000000]">{destination ? destination.label : 'Campus Clinic'}</p>
              <p className="text-[10px] text-[#000000] font-bold">{destination ? `${destination.estimatedMinutes} minute estimated arrival` : 'Ambulance remains parked here'}</p>
            </div>
          </div>

          {/* Interactive Google Maps Live Tracking Component */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-[#000000] flex items-center gap-2 uppercase tracking-wider">
              <Navigation className="h-4 w-4 text-[#fb4903] stroke-[2.5]" />
              Live Google Maps Route Guidance & Animated GPS Telemetry
            </h4>

            <LiveAmbulanceMap
              vehicleNumber="MP-04-VT-1001"
              destination={destination}
              roomNumber={activeDispatch?.roomNumber}
              isDispatched={Boolean(activeDispatch)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
