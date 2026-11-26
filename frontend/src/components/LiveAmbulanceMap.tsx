import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Popup, Polyline, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, Truck } from 'lucide-react';
import {
  CLINIC_COORDINATES,
  calculateBearing,
  fetchRoadRoute,
  HostelDestination,
  HOSTEL_DESTINATIONS,
  RouteResult,
} from '../services/routingService';

const makeIcon = (background: string, label: string) => L.divIcon({
  className: 'ambulance-map-marker',
  html: `<div style="width:34px;height:34px;border:2px solid #000;border-radius:50%;background:${background};display:flex;align-items:center;justify-content:center;font:700 10px sans-serif;color:#000">${label}</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

const ambulanceIcon = (heading: number) => L.divIcon({
  className: 'ambulance-map-marker',
  html: `<div style="width:36px;height:36px;border:2px solid #000;border-radius:50%;background:#fb4903;display:flex;align-items:center;justify-content:center;font:700 10px sans-serif;color:#fff;transform:rotate(${heading}deg)">AMB</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const clinicIcon = makeIcon('#e9ccff', 'CLINIC');
const boysIcon = makeIcon('#ffd731', 'BH1');
const girlsIcon = makeIcon('#55db9c', 'GH1');

const MapView: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => { map.setView(center, map.getZoom()); }, [center, map]);
  return null;
};

interface LiveAmbulanceMapProps {
  destination?: HostelDestination;
  roomNumber?: string;
  isDispatched?: boolean;
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  destinationText?: string;
  etaMinutes?: number;
}

export const LiveAmbulanceMap: React.FC<LiveAmbulanceMapProps> = ({
  destination,
  roomNumber,
  isDispatched = false,
  vehicleNumber = 'MP-04-VT-1001',
}) => {
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [pointIndex, setPointIndex] = useState(0);
  const [heading, setHeading] = useState(0);

  useEffect(() => {
    setPointIndex(0);
    setHeading(0);
    setRoute(null);
    if (destination && isDispatched) {
      fetchRoadRoute(CLINIC_COORDINATES, destination.coordinates).then(setRoute);
    }
  }, [destination?.id, isDispatched]);

  useEffect(() => {
    if (!isDispatched || !route || pointIndex >= route.coordinates.length - 1) return;
    const timer = window.setInterval(() => {
      setPointIndex(current => {
        const next = Math.min(current + 1, route.coordinates.length - 1);
        setHeading(calculateBearing(route.coordinates[current], route.coordinates[next]));
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isDispatched, pointIndex, route]);

  const ambulancePosition = route?.coordinates[pointIndex] || CLINIC_COORDINATES;
  const hasArrived = Boolean(route && pointIndex >= route.coordinates.length - 1);
  const remainingRatio = route ? Math.max(0, (route.coordinates.length - pointIndex - 1) / Math.max(route.coordinates.length - 1, 1)) : 1;
  const remainingMinutes = destination ? Math.max(0, Math.ceil(destination.estimatedMinutes * remainingRatio)) : 0;
  const center = useMemo<[number, number]>(() => isDispatched ? ambulancePosition : CLINIC_COORDINATES, [ambulancePosition, isDispatched]);

  return (
    <div className="space-y-4 text-[#000000]">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#dceeff] p-4 rounded-[20px] border border-[#000000] text-xs font-bold">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-[#fb4903]" />
          <span>{vehicleNumber}</span>
          <span className="text-[#000000]/40">|</span>
          <span>{isDispatched ? (hasArrived ? 'Arrived at destination' : `En route: ${remainingMinutes} min remaining`) : 'Parked at Campus Clinic'}</span>
        </div>
        {destination && <span className="px-3 py-1 rounded-full bg-[#ffffff] border border-[#000000]">{destination.label}{roomNumber ? `, Room ${roomNumber}` : ''}</span>}
      </div>

      <div className="h-80 w-full rounded-[20px] overflow-hidden border border-[#000000] relative">
        <MapContainer center={center} zoom={15} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
          <MapView center={center} />
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {route && <Polyline positions={route.coordinates} color="#fb4903" weight={5} opacity={0.9} />}

          <Marker position={CLINIC_COORDINATES} icon={clinicIcon}>
            <Popup><strong>Campus Clinic</strong><br />23.076039, 76.850110</Popup>
          </Marker>
          <Marker position={HOSTEL_DESTINATIONS.BOYS_HOSTEL_1.coordinates} icon={boysIcon}>
            <Popup><strong>Boys Hostel 1</strong><br />ETA: {HOSTEL_DESTINATIONS.BOYS_HOSTEL_1.estimatedMinutes} min</Popup>
          </Marker>
          <Marker position={HOSTEL_DESTINATIONS.GIRLS_HOSTEL_1.coordinates} icon={girlsIcon}>
            <Popup><strong>Girls Hostel 1</strong><br />ETA: {HOSTEL_DESTINATIONS.GIRLS_HOSTEL_1.estimatedMinutes} min</Popup>
          </Marker>
          <Marker position={ambulancePosition} icon={ambulanceIcon(heading)}>
            <Popup><strong>Ambulance {vehicleNumber}</strong><br />{isDispatched ? 'Emergency dispatch active' : 'Waiting at Campus Clinic'}</Popup>
          </Marker>
        </MapContainer>

        <div className="absolute left-3 bottom-3 z-[400] bg-[#ffffff] border border-[#000000] px-3 py-2 rounded-[12px] text-[11px] font-bold">
          <span className="flex items-center gap-1.5"><Navigation className="h-3.5 w-3.5 text-[#fb4903]" />{isDispatched ? 'Live ambulance movement' : 'Awaiting ambulance dispatch'}</span>
        </div>
      </div>
    </div>
  );
};
