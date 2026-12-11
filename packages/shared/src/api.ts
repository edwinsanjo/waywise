import type {
  AdminOverview,
  AppNotification,
  DashboardSnapshot,
  EmergencyServiceItem,
  JourneyRecord,
  LiveShareSession,
  LocationBreadcrumb,
  SafeRouteOption,
  SafetyReport,
  SafeUser,
  SortDirection,
  SosAlert,
  TransportOption,
  TrustedContact,
} from './types';

export class ApiError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

export interface ApiClientConfig {
  getBaseUrl: () => string;
  getToken?: () => string | null;
}

export class SafeRouteApiClient {
  private readonly config: ApiClientConfig;

  constructor(config: ApiClientConfig) {
    this.config = config;
  }

  private async request<T>(
    path: string,
    options: {
      method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      body?: unknown;
      query?: Record<string, string | number | boolean | undefined>;
      tokenOverride?: string | null;
    } = {}
  ): Promise<T> {
    const base = this.config.getBaseUrl().replace(/\/+$/, '');
    const params = new URLSearchParams();
    if (options.query) {
      for (const [k, v] of Object.entries(options.query)) {
        if (v !== undefined && v !== '') {
          params.set(k, String(v));
        }
      }
    }
    const qs = params.toString();
    const url = `${base}${path}${qs ? `?${qs}` : ''}`;

    const token =
      options.tokenOverride !== undefined
        ? options.tokenOverride
        : this.config.getToken?.();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(url, {
        method: options.method ?? 'GET',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      const text = await response.text();
      const data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
      if (!response.ok) {
        const message =
          typeof data.error === 'string'
            ? data.error
            : `Request failed (${response.status})`;
        throw new ApiError(message, response.status);
      }
      return data as T;
    } finally {
      clearTimeout(timer);
    }
  }

  // Health
  health() {
    return this.request<{ status: string; service: string; modules: number }>('/api/health');
  }

  // Module 1: Auth & Profile
  login(email: string, password: string) {
    return this.request<{ token: string; user: SafeUser }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  }

  register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    homeArea: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  }) {
    return this.request<{ token: string; user: SafeUser }>('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
  }

  googleLogin(payload: {
    idToken?: string;
    accessToken?: string;
    homeArea?: string;
  }) {
    return this.request<{ token: string; user: SafeUser; isNewUser?: boolean }>(
      '/api/auth/google',
      {
        method: 'POST',
        body: payload,
      }
    );
  }

  requestPasswordReset(email: string) {
    return this.request<{ message: string; demoResetCode: string }>('/api/auth/request-reset', {
      method: 'POST',
      body: { email },
    });
  }

  resetPassword(email: string, code: string, newPassword: string) {
    return this.request<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: { email, code, newPassword },
    });
  }

  verifyContact(channel: 'email' | 'phone', code: string) {
    return this.request<{ user: SafeUser }>('/api/auth/verify-contact', {
      method: 'POST',
      body: { channel, code },
    });
  }

  fetchProfile(tokenOverride?: string | null) {
    return this.request<{
      user: SafeUser;
      stats: { contactCount: number; journeyCount: number };
    }>('/api/profile', { tokenOverride });
  }

  updateProfile(payload: {
    name: string;
    phone: string;
    homeArea: string;
    emergencyNote: string;
  }) {
    return this.request<{ user: SafeUser }>('/api/profile', {
      method: 'PUT',
      body: payload,
    });
  }

  // Module 2: Dashboard
  fetchDashboard() {
    return this.request<DashboardSnapshot>('/api/dashboard');
  }

  // Module 3: SOS
  fetchSosAlerts() {
    return this.request<{ alerts: SosAlert[] }>('/api/sos');
  }

  triggerSos(payload: {
    latitude: number;
    longitude: number;
    address: string;
    message: string;
  }) {
    return this.request<{
      alert: SosAlert;
      helplines: Array<{ label: string; number: string }>;
    }>('/api/sos', {
      method: 'POST',
      body: payload,
    });
  }

  cancelSos(id: number, reason: string) {
    return this.request<{ alert: SosAlert }>(`/api/sos/${id}/cancel`, {
      method: 'POST',
      body: { reason },
    });
  }

  resolveSos(id: number) {
    return this.request<{ alert: SosAlert }>(`/api/sos/${id}/resolve`, {
      method: 'POST',
    });
  }

  // Module 4: Live Location Sharing
  fetchLiveShares() {
    return this.request<{
      shares: LiveShareSession[];
      breadcrumbs: LocationBreadcrumb[];
    }>('/api/live-shares');
  }

  trackLiveShare(token: string) {
    return this.request<{
      share: LiveShareSession;
      history: LocationBreadcrumb[];
    }>(`/api/live-shares/track/${encodeURIComponent(token)}`);
  }

  startLiveShare(payload: {
    durationMinutes: number;
    destinationName: string;
    latitude: number;
    longitude: number;
    sharedWith?: string[];
  }) {
    return this.request<{ share: LiveShareSession }>('/api/live-shares', {
      method: 'POST',
      body: payload,
    });
  }

  updateLiveShareLocation(
    id: number,
    payload: { latitude: number; longitude: number; progressPercent: number }
  ) {
    return this.request<{ share: LiveShareSession }>(
      `/api/live-shares/${id}/location`,
      {
        method: 'PATCH',
        body: payload,
      }
    );
  }

  stopLiveShare(id: number) {
    return this.request<{ share: LiveShareSession }>(`/api/live-shares/${id}/stop`, {
      method: 'POST',
    });
  }

  // Module 5: Safe Routes
  fetchSafeRoutes(params?: {
    origin?: string;
    destination?: string;
    sortBy?: string;
    order?: SortDirection;
  }) {
    return this.request<{ routes: SafeRouteOption[]; disclaimer: string }>('/api/routes', {
      query: {
        origin: params?.origin,
        destination: params?.destination,
        sort_by: params?.sortBy ?? 'safety_score',
        order: params?.order ?? 'desc',
      },
    });
  }

  planSafeRoutes(payload: {
    origin: string;
    destination: string;
    sortBy?: string;
    order?: SortDirection;
  }) {
    return this.request<{ routes: SafeRouteOption[]; disclaimer: string }>('/api/routes/plan', {
      method: 'POST',
      body: payload,
    });
  }

  // Module 6: Public Transport
  fetchTransportOptions(params?: {
    mode?: string;
    search?: string;
    sortBy?: string;
    order?: SortDirection;
  }) {
    return this.request<{ options: TransportOption[] }>('/api/transport', {
      query: {
        mode: params?.mode ?? 'all',
        search: params?.search,
        sort_by: params?.sortBy ?? 'eta_minutes',
        order: params?.order ?? 'asc',
      },
    });
  }

  // Module 7: Emergency Services
  fetchEmergencyServices(params?: {
    type?: string;
    openOnly?: boolean;
    lat?: number;
    lng?: number;
    sortBy?: string;
    order?: SortDirection;
  }) {
    return this.request<{ services: EmergencyServiceItem[] }>('/api/emergency-services', {
      query: {
        type: params?.type ?? 'all',
        open_only: params?.openOnly ? 'true' : 'false',
        lat: params?.lat,
        lng: params?.lng,
        sort_by: params?.sortBy ?? 'distance_km',
        order: params?.order ?? 'asc',
      },
    });
  }

  // Module 8: Community Safety Reports
  fetchReports(params?: {
    category?: string;
    status?: string;
    severity?: string;
    sortBy?: string;
    order?: SortDirection;
    lat?: number;
    lng?: number;
  }) {
    return this.request<{ reports: SafetyReport[] }>('/api/reports', {
      query: {
        category: params?.category ?? 'all',
        status: params?.status ?? 'all',
        severity: params?.severity ?? 'all',
        sort_by: params?.sortBy ?? 'created_at',
        order: params?.order ?? 'desc',
        lat: params?.lat ?? 12.9742,
        lng: params?.lng ?? 77.6412,
      },
    });
  }

  submitReport(payload: {
    title: string;
    description: string;
    category: string;
    severity: string;
    locationName: string;
    latitude: number;
    longitude: number;
    photoDataUrl?: string | null;
  }) {
    return this.request<{ report: SafetyReport }>('/api/reports', {
      method: 'POST',
      body: payload,
    });
  }

  upvoteReport(id: number) {
    return this.request<{ report: SafetyReport }>(`/api/reports/${id}/upvote`, {
      method: 'POST',
    });
  }

  // Module 9: Trusted Contacts
  fetchContacts(params?: { sortBy?: string; order?: SortDirection }) {
    return this.request<{ contacts: TrustedContact[] }>('/api/contacts', {
      query: {
        sort_by: params?.sortBy ?? 'is_primary_emergency',
        order: params?.order ?? 'desc',
      },
    });
  }

  addContact(payload: {
    name: string;
    phone: string;
    relationship: string;
    isPrimaryEmergency: boolean;
    canViewLiveLocation: boolean;
    notifyOnSos: boolean;
  }) {
    return this.request<{ contact: TrustedContact }>('/api/contacts', {
      method: 'POST',
      body: payload,
    });
  }

  updateContactPermissions(
    id: number,
    payload: {
      isPrimaryEmergency?: boolean;
      canViewLiveLocation?: boolean;
      notifyOnSos?: boolean;
    }
  ) {
    return this.request<{ contact: TrustedContact }>(`/api/contacts/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  }

  deleteContact(id: number) {
    return this.request<{ deleted: boolean }>(`/api/contacts/${id}`, {
      method: 'DELETE',
    });
  }

  // Module 10: Journeys & Check-ins
  fetchJourneys(params?: {
    status?: string;
    sortBy?: string;
    order?: SortDirection;
  }) {
    return this.request<{ journeys: JourneyRecord[] }>('/api/journeys', {
      query: {
        status: params?.status ?? 'all',
        sort_by: params?.sortBy ?? 'started_at',
        order: params?.order ?? 'desc',
      },
    });
  }

  startJourney(payload: {
    origin: string;
    destination: string;
    routeName: string;
    transportMode: string;
    expectedMinutes: number;
    distanceKm: number;
    safetyScore: number;
  }) {
    return this.request<{ journey: JourneyRecord }>('/api/journeys', {
      method: 'POST',
      body: payload,
    });
  }

  checkInJourney(id: number) {
    return this.request<{ journey: JourneyRecord }>(`/api/journeys/${id}/checkin`, {
      method: 'POST',
    });
  }

  simulateMissedCheckin(id: number) {
    return this.request<{ journey: JourneyRecord }>(
      `/api/journeys/${id}/simulate-missed`,
      { method: 'POST' }
    );
  }

  // Module 11: Notifications
  fetchNotifications(params?: { type?: string; unreadOnly?: boolean }) {
    return this.request<{ notifications: AppNotification[]; unreadCount: number }>(
      '/api/notifications',
      {
        query: {
          type: params?.type ?? 'all',
          unread_only: params?.unreadOnly ? 'true' : 'false',
        },
      }
    );
  }

  markNotificationRead(id: number) {
    return this.request<{ ok: boolean }>(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  markAllNotificationsRead() {
    return this.request<{ ok: boolean }>('/api/notifications/read-all', {
      method: 'POST',
    });
  }

  // Module 12: Admin Management
  fetchAdminOverview() {
    return this.request<AdminOverview>('/api/admin/overview');
  }

  updateReportStatus(id: number, status: 'verified' | 'dismissed' | 'pending') {
    return this.request<{ report: SafetyReport }>(
      `/api/admin/reports/${id}/status`,
      {
        method: 'PATCH',
        body: { status },
      }
    );
  }

  updateAdminSosStatus(
    id: number,
    status: 'resolved' | 'cancelled' | 'active',
    reason?: string
  ) {
    return this.request<{ alert: SosAlert }>(`/api/admin/sos/${id}/status`, {
      method: 'PATCH',
      body: { status, reason },
    });
  }

  addEmergencyService(payload: {
    name: string;
    type: string;
    address: string;
    phone: string;
    distanceKm?: number;
    etaMinutes?: number;
    isOpen24h?: boolean;
    rating?: number;
  }) {
    return this.request<{ service: EmergencyServiceItem }>(
      '/api/admin/emergency-services',
      {
        method: 'POST',
        body: payload,
      }
    );
  }

  deleteEmergencyService(id: number) {
    return this.request<{ deleted: boolean }>(
      `/api/admin/emergency-services/${id}`,
      {
        method: 'DELETE',
      }
    );
  }
}
