export interface RouteResult {
  coordinates: [number, number][];
  distanceMeters: number;
  durationSeconds: number;
  engine: 'OSRM_PUBLIC_API' | 'CAMPUS_ROAD_GRAPH';
}

export type HostelId = 'BOYS_HOSTEL_1' | 'GIRLS_HOSTEL_1';

export interface HostelDestination {
  id: HostelId;
  label: string;
  coordinates: [number, number];
  estimatedMinutes: number;
}

export const CLINIC_COORDINATES: [number, number] = [23.076039, 76.850110];

export const HOSTEL_DESTINATIONS: Record<HostelId, HostelDestination> = {
  BOYS_HOSTEL_1: { id: 'BOYS_HOSTEL_1', label: 'Boys Hostel 1', coordinates: [23.074891, 76.859719], estimatedMinutes: 3 },
  GIRLS_HOSTEL_1: { id: 'GIRLS_HOSTEL_1', label: 'Girls Hostel 1', coordinates: [23.074909, 76.853133], estimatedMinutes: 2 },
};

export function calculateBearing(start: [number, number], end: [number, number]): number {
  const startLat = (start[0] * Math.PI) / 180;
  const endLat = (end[0] * Math.PI) / 180;
  const deltaLongitude = ((end[1] - start[1]) * Math.PI) / 180;
  const y = Math.sin(deltaLongitude) * Math.cos(endLat);
  const x = Math.cos(startLat) * Math.sin(endLat) - Math.sin(startLat) * Math.cos(endLat) * Math.cos(deltaLongitude);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

export function calculateDistanceMeters(start: [number, number], end: [number, number]): number {
  const radius = 6371000;
  const deltaLatitude = ((end[0] - start[0]) * Math.PI) / 180;
  const deltaLongitude = ((end[1] - start[1]) * Math.PI) / 180;
  const a = Math.sin(deltaLatitude / 2) ** 2
    + Math.cos((start[0] * Math.PI) / 180) * Math.cos((end[0] * Math.PI) / 180) * Math.sin(deltaLongitude / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function fetchRoadRoute(start: [number, number], end: [number, number]): Promise<RouteResult> {
  const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    const data = response.ok ? await response.json() : null;
    const route = data?.routes?.[0];
    if (route) {
      return {
        coordinates: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
        distanceMeters: route.distance,
        durationSeconds: route.duration,
        engine: 'OSRM_PUBLIC_API',
      };
    }
  } catch {
    // The local fallback below keeps dispatch usable without internet access.
  }

  const coordinates: [number, number][] = Array.from({ length: 9 }, (_, index) => {
    const progress = index / 8;
    return [start[0] + (end[0] - start[0]) * progress, start[1] + (end[1] - start[1]) * progress];
  });
  const distanceMeters = calculateDistanceMeters(start, end);
  return { coordinates, distanceMeters, durationSeconds: Math.max(60, Math.round(distanceMeters / 8)), engine: 'CAMPUS_ROAD_GRAPH' };
}
