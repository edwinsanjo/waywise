export type UserRole = 'user' | 'admin';

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  emailVerified: boolean;
  phoneVerified: boolean;
  homeArea: string;
  emergencyNote: string;
  authProvider?: 'local' | 'google';
  createdAt: string;
}

export interface TrustedContact {
  id: number;
  user_id?: number;
  name: string;
  phone: string;
  relationship: string;
  isPrimaryEmergency: boolean;
  canViewLiveLocation: boolean;
  notifyOnSos: boolean;
  created_at?: string;
}

export interface RouteWaypoint {
  lat: number;
  lng: number;
  label: string;
}

export interface SafeRouteOption {
  id: number;
  origin: string;
  destination: string;
  route_name: string;
  distance_km: number;
  duration_minutes: number;
  safety_score: number;
  lighting_score: number;
  crowd_activity: string;
  incident_count: number;
  waypoints: RouteWaypoint[];
  caution_notes: string;
  isRecommended: boolean;
}

export interface TransportOption {
  id: number;
  mode: 'metro' | 'bus' | 'auto' | 'taxi' | string;
  name: string;
  line_or_route: string;
  stop_name: string;
  distance_km: number;
  eta_minutes: number;
  fare_estimate: number;
  frequency_minutes: number;
  safety_rating: number;
  operating_hours: string;
  latitude: number;
  longitude: number;
  nextArrivals: string[];
}

export interface EmergencyServiceItem {
  id: number;
  type: 'police' | 'hospital' | 'pharmacy' | 'assistance' | string;
  name: string;
  address: string;
  phone: string;
  distance_km: number;
  eta_minutes: number;
  isOpen24h: boolean;
  isOpenNow: boolean;
  rating: number;
  latitude: number;
  longitude: number;
}

export type ReportCategory =
  | 'poor_lighting'
  | 'road_hazard'
  | 'suspicious_activity'
  | 'harassment'
  | 'unsafe_area';

export type ReportSeverity = 'critical' | 'high' | 'medium' | 'low';
export type ReportStatus = 'pending' | 'verified' | 'dismissed';

export interface SafetyReport {
  id: number;
  user_id?: number;
  reporter_name: string;
  category: ReportCategory | string;
  severity: ReportSeverity | string;
  title: string;
  description: string;
  location_name: string;
  latitude: number;
  longitude: number;
  photo_data_url?: string | null;
  status: ReportStatus | string;
  upvotes: number;
  distance_km?: number;
  created_at: string;
}

export interface SosNotifiedContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface SosAlert {
  id: number;
  user_id?: number;
  user_name?: string;
  user_phone?: string;
  status: 'active' | 'cancelled' | 'resolved' | string;
  latitude: number;
  longitude: number;
  address: string;
  message: string;
  triggered_at: string;
  resolved_at?: string | null;
  cancel_reason?: string | null;
  notifiedContacts?: SosNotifiedContact[];
}

export interface LiveShareSession {
  id: number;
  user_id?: number;
  share_token: string;
  isActive: boolean;
  duration_minutes: number;
  destination_name: string;
  progress_percent: number;
  current_lat: number;
  current_lng: number;
  sharedWith: string[];
  ownerName?: string;
  started_at: string;
  expires_at: string;
  stopped_at?: string | null;
}

export interface LocationBreadcrumb {
  id: number;
  user_id: number;
  journey_id?: number | null;
  share_id?: number | null;
  latitude: number;
  longitude: number;
  speed_kmh: number;
  recorded_at: string;
}

export interface JourneyRecord {
  id: number;
  origin: string;
  destination: string;
  route_name: string;
  transport_mode: string;
  status: 'active' | 'checked_in' | 'missed' | 'cancelled' | string;
  distance_km: number;
  safety_score: number;
  started_at: string;
  expected_arrival_at: string;
  checked_in_at?: string | null;
}

export interface AppNotification {
  id: number;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  created_at: string;
}

export interface DashboardSnapshot {
  user: SafeUser;
  activeSos: SosAlert | null;
  activeShare: LiveShareSession | null;
  activeJourney: JourneyRecord | null;
  recentJourneys: JourneyRecord[];
  unreadNotifications: number;
  nearbyServices: EmergencyServiceItem[];
  verifiedAlerts: SafetyReport[];
}

export interface AdminMetrics {
  totalUsers: number;
  activeSos: number;
  totalSos: number;
  pendingReports: number;
  verifiedReports: number;
  activeJourneys: number;
  missedJourneys: number;
  emergencyServicesCount: number;
}

export interface AdminOverview {
  metrics: AdminMetrics;
  reports: SafetyReport[];
  users: SafeUser[];
  sosAlerts: SosAlert[];
}

export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  key: string;
  label: string;
  defaultAscending: boolean;
}
