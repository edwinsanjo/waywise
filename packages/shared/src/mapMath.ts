export const SAFETY_MAP_BOUNDS = {
  minLat: 12.956,
  maxLat: 12.984,
  minLng: 77.630,
  maxLng: 77.656,
} as const;

export function projectLatLng(
  lat: number,
  lng: number,
  width: number,
  height: number
): { x: number; y: number } {
  const { minLat, maxLat, minLng, maxLng } = SAFETY_MAP_BOUNDS;
  const nx = Math.min(0.92, Math.max(0.08, (lng - minLng) / (maxLng - minLng)));
  const ny = Math.min(
    0.84,
    Math.max(0.14, 1.0 - (lat - minLat) / (maxLat - minLat))
  );
  return {
    x: Number((nx * width).toFixed(1)),
    y: Number((ny * height).toFixed(1)),
  };
}

export function getRouteStrokeColor(safetyScore: number): string {
  if (safetyScore >= 85) return '#22c55e';
  if (safetyScore >= 70) return '#f59e0b';
  return '#fb7185';
}

export const SAFETY_MAP_LEGEND = [
  { color: '#22c55e', label: 'Safe Corridor' },
  { color: '#f59e0b', label: 'Caution' },
  { color: '#ef4444', label: 'Hazard' },
  { color: '#38bdf8', label: 'Emergency Hub' },
] as const;
