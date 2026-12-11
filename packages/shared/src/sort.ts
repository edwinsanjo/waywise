import type { SortOption } from './types';

export const DEFAULT_CORRIDOR = {
  latitude: 12.9742,
  longitude: 77.6412,
  label: 'Indiranagar Metro Corridor',
  origin: 'Indiranagar Metro Station',
  destination: 'Tech Park Campus Gate 2',
} as const;

export const SAFETY_DISCLAIMER =
  'Safety scores reflect street lighting, footfall, and verified reports; no route is guaranteed risk-free.';

export const EMERGENCY_HELPLINES = [
  { label: 'National Emergency', number: '112' },
  { label: 'Women Helpline', number: '1091' },
  { label: 'Police Control', number: '100' },
  { label: 'Ambulance', number: '108' },
] as const;

export const ROUTE_SORT_OPTIONS: SortOption[] = [
  { key: 'safety_score', label: 'Safety Score', defaultAscending: false },
  { key: 'duration_minutes', label: 'Fastest Time', defaultAscending: true },
  { key: 'distance_km', label: 'Shortest Distance', defaultAscending: true },
  { key: 'incident_count', label: 'Fewest Incidents', defaultAscending: true },
  { key: 'lighting_score', label: 'Street Lighting', defaultAscending: false },
];

export const TRANSPORT_SORT_OPTIONS: SortOption[] = [
  { key: 'eta_minutes', label: 'Soonest Arrival', defaultAscending: true },
  { key: 'fare_estimate', label: 'Lowest Fare', defaultAscending: true },
  { key: 'distance_km', label: 'Nearest Stop', defaultAscending: true },
  { key: 'safety_rating', label: 'Safety Rating', defaultAscending: false },
];

export const SERVICE_SORT_OPTIONS: SortOption[] = [
  { key: 'distance_km', label: 'Nearest Distance', defaultAscending: true },
  { key: 'eta_minutes', label: 'Fastest Reach', defaultAscending: true },
  { key: 'rating', label: 'Highest Rated', defaultAscending: false },
  { key: 'name', label: 'Name (A–Z)', defaultAscending: true },
];

export const REPORT_SORT_OPTIONS: SortOption[] = [
  { key: 'created_at', label: 'Newest First', defaultAscending: false },
  { key: 'severity', label: 'Severity', defaultAscending: false },
  { key: 'upvotes', label: 'Most Confirmed', defaultAscending: false },
  { key: 'distance', label: 'Nearest', defaultAscending: true },
];

export const CONTACT_SORT_OPTIONS: SortOption[] = [
  {
    key: 'is_primary_emergency',
    label: 'Primary Contacts',
    defaultAscending: false,
  },
  { key: 'name', label: 'Name (A–Z)', defaultAscending: true },
];

export const JOURNEY_SORT_OPTIONS: SortOption[] = [
  { key: 'started_at', label: 'Most Recent', defaultAscending: false },
  { key: 'status', label: 'Alert Status', defaultAscending: false },
  { key: 'safety_score', label: 'Safety Score', defaultAscending: false },
  { key: 'distance_km', label: 'Distance', defaultAscending: true },
];

export function formatRelativeTime(iso: string): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return iso;
  const diffMin = Math.round((Date.now() - time) / 60000);
  if (Math.abs(diffMin) < 1) return 'just now';
  if (diffMin > 0) {
    if (diffMin < 60) return `${diffMin}m ago`;
    const hrs = Math.round(diffMin / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.round(hrs / 24)}d ago`;
  }
  const aheadMin = Math.abs(diffMin);
  if (aheadMin < 60) return `in ${aheadMin}m`;
  return `in ${Math.round(aheadMin / 60)}h`;
}
