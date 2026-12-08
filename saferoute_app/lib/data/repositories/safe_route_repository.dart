import '../models/safe_route_models.dart';
import '../services/api_client.dart';

class SafeRouteRepository {
  SafeRouteRepository({required ApiClient apiClient}) : _api = apiClient;

  final ApiClient _api;

  ApiClient get client => _api;

  // Module 1: Auth & Profile
  Future<({String token, SafeUser user})> login({
    required String email,
    required String password,
  }) async {
    final json = await _api.post(
      '/api/auth/login',
      body: {'email': email, 'password': password},
    );
    final token = json['token'] as String;
    _api.setToken(token);
    return (
      token: token,
      user: SafeUser.fromJson(json['user'] as Map<String, dynamic>),
    );
  }

  Future<({String token, SafeUser user})> register({
    required String name,
    required String email,
    required String phone,
    required String password,
    required String homeArea,
    String? emergencyContactName,
    String? emergencyContactPhone,
  }) async {
    final json = await _api.post(
      '/api/auth/register',
      body: {
        'name': name,
        'email': email,
        'phone': phone,
        'password': password,
        'homeArea': homeArea,
        'emergencyContactName': emergencyContactName,
        'emergencyContactPhone': emergencyContactPhone,
      },
    );
    final token = json['token'] as String;
    _api.setToken(token);
    return (
      token: token,
      user: SafeUser.fromJson(json['user'] as Map<String, dynamic>),
    );
  }

  Future<String> requestPasswordReset(String email) async {
    final json = await _api.post('/api/auth/request-reset', body: {'email': email});
    return json['demoResetCode'] as String? ?? '482910';
  }

  Future<void> resetPassword({
    required String email,
    required String code,
    required String newPassword,
  }) async {
    await _api.post(
      '/api/auth/reset-password',
      body: {'email': email, 'code': code, 'newPassword': newPassword},
    );
  }

  Future<SafeUser> verifyContact({
    required String channel,
    required String code,
  }) async {
    final json = await _api.post(
      '/api/auth/verify-contact',
      body: {'channel': channel, 'code': code},
    );
    return SafeUser.fromJson(json['user'] as Map<String, dynamic>);
  }

  Future<SafeUser> fetchProfile() async {
    final json = await _api.get('/api/profile');
    return SafeUser.fromJson(json['user'] as Map<String, dynamic>);
  }

  Future<SafeUser> updateProfile({
    required String name,
    required String phone,
    required String homeArea,
    required String emergencyNote,
  }) async {
    final json = await _api.put(
      '/api/profile',
      body: {
        'name': name,
        'phone': phone,
        'homeArea': homeArea,
        'emergencyNote': emergencyNote,
      },
    );
    return SafeUser.fromJson(json['user'] as Map<String, dynamic>);
  }

  // Module 2: Dashboard
  Future<DashboardSnapshot> fetchDashboard() async {
    final json = await _api.get('/api/dashboard');
    return DashboardSnapshot.fromJson(json);
  }

  // Module 3: Emergency SOS
  Future<List<SosAlert>> fetchSosAlerts() async {
    final json = await _api.get('/api/sos');
    return (json['alerts'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(SosAlert.fromJson)
        .toList();
  }

  Future<SosAlert> triggerSos({
    required double latitude,
    required double longitude,
    required String address,
    required String message,
  }) async {
    final json = await _api.post(
      '/api/sos',
      body: {
        'latitude': latitude,
        'longitude': longitude,
        'address': address,
        'message': message,
      },
    );
    return SosAlert.fromJson(json['alert'] as Map<String, dynamic>);
  }

  Future<SosAlert> cancelSos(int id, String reason) async {
    final json = await _api.post('/api/sos/$id/cancel', body: {'reason': reason});
    return SosAlert.fromJson(json['alert'] as Map<String, dynamic>);
  }

  Future<SosAlert> resolveSos(int id) async {
    final json = await _api.post('/api/sos/$id/resolve');
    return SosAlert.fromJson(json['alert'] as Map<String, dynamic>);
  }

  // Module 4: Live Location Sharing
  Future<({List<LiveShareSession> shares, List<Map<String, dynamic>> breadcrumbs})>
      fetchLiveShares() async {
    final json = await _api.get('/api/live-shares');
    final shares = (json['shares'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(LiveShareSession.fromJson)
        .toList();
    final breadcrumbs =
        (json['breadcrumbs'] as List<dynamic>).cast<Map<String, dynamic>>();
    return (shares: shares, breadcrumbs: breadcrumbs);
  }

  Future<LiveShareSession> startLiveShare({
    required int durationMinutes,
    required String destinationName,
    required double latitude,
    required double longitude,
    required List<String> sharedWith,
  }) async {
    final json = await _api.post(
      '/api/live-shares',
      body: {
        'durationMinutes': durationMinutes,
        'destinationName': destinationName,
        'latitude': latitude,
        'longitude': longitude,
        'sharedWith': sharedWith,
      },
    );
    return LiveShareSession.fromJson(json['share'] as Map<String, dynamic>);
  }

  Future<LiveShareSession> updateLiveShareLocation({
    required int id,
    required double latitude,
    required double longitude,
    required int progressPercent,
  }) async {
    final json = await _api.patch(
      '/api/live-shares/$id/location',
      body: {
        'latitude': latitude,
        'longitude': longitude,
        'progressPercent': progressPercent,
      },
    );
    return LiveShareSession.fromJson(json['share'] as Map<String, dynamic>);
  }

  Future<LiveShareSession> stopLiveShare(int id) async {
    final json = await _api.post('/api/live-shares/$id/stop');
    return LiveShareSession.fromJson(json['share'] as Map<String, dynamic>);
  }

  // Module 5: Safe Route Navigation (with Sorting)
  Future<({List<SafeRouteOption> routes, String disclaimer})> fetchSafeRoutes({
    String origin = '',
    String destination = '',
    String sortBy = 'safety_score',
    String order = 'desc',
  }) async {
    final json = await _api.get(
      '/api/routes',
      query: {
        if (origin.isNotEmpty) 'origin': origin,
        if (destination.isNotEmpty) 'destination': destination,
        'sort_by': sortBy,
        'order': order,
      },
    );
    final routes = (json['routes'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(SafeRouteOption.fromJson)
        .toList();
    return (
      routes: routes,
      disclaimer: json['disclaimer'] as String? ?? '',
    );
  }

  Future<({List<SafeRouteOption> routes, String disclaimer})> planSafeRoutes({
    required String origin,
    required String destination,
    String sortBy = 'safety_score',
    String order = 'desc',
  }) async {
    final json = await _api.post(
      '/api/routes/plan',
      body: {
        'origin': origin,
        'destination': destination,
        'sortBy': sortBy,
        'order': order,
      },
    );
    final routes = (json['routes'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(SafeRouteOption.fromJson)
        .toList();
    return (
      routes: routes,
      disclaimer: json['disclaimer'] as String? ?? '',
    );
  }

  // Module 6: Public Transportation (with Sorting)
  Future<List<TransportOption>> fetchTransportOptions({
    String mode = 'all',
    String search = '',
    String sortBy = 'eta_minutes',
    String order = 'asc',
  }) async {
    final json = await _api.get(
      '/api/transport',
      query: {
        'mode': mode,
        if (search.isNotEmpty) 'search': search,
        'sort_by': sortBy,
        'order': order,
      },
    );
    return (json['options'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(TransportOption.fromJson)
        .toList();
  }

  // Module 7: Nearby Emergency Services (with Sorting)
  Future<List<EmergencyServiceItem>> fetchEmergencyServices({
    String type = 'all',
    bool openOnly = false,
    double? lat,
    double? lng,
    String sortBy = 'distance_km',
    String order = 'asc',
  }) async {
    final json = await _api.get(
      '/api/emergency-services',
      query: {
        'type': type,
        'open_only': openOnly.toString(),
        if (lat != null) 'lat': lat.toString(),
        if (lng != null) 'lng': lng.toString(),
        'sort_by': sortBy,
        'order': order,
      },
    );
    return (json['services'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(EmergencyServiceItem.fromJson)
        .toList();
  }

  // Module 8: Community Safety Reporting (with Sorting)
  Future<List<SafetyReport>> fetchReports({
    String category = 'all',
    String status = 'all',
    String sortBy = 'created_at',
    String order = 'desc',
    double lat = 12.9742,
    double lng = 77.6412,
  }) async {
    final json = await _api.get(
      '/api/reports',
      query: {
        'category': category,
        'status': status,
        'sort_by': sortBy,
        'order': order,
        'lat': lat.toString(),
        'lng': lng.toString(),
      },
    );
    return (json['reports'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(SafetyReport.fromJson)
        .toList();
  }

  Future<SafetyReport> submitReport({
    required String title,
    required String description,
    required String category,
    required String severity,
    required String locationName,
    required double latitude,
    required double longitude,
    String? photoDataUrl,
  }) async {
    final json = await _api.post(
      '/api/reports',
      body: {
        'title': title,
        'description': description,
        'category': category,
        'severity': severity,
        'locationName': locationName,
        'latitude': latitude,
        'longitude': longitude,
        'photoDataUrl': ?photoDataUrl,
      },
    );
    return SafetyReport.fromJson(json['report'] as Map<String, dynamic>);
  }

  Future<SafetyReport> upvoteReport(int id) async {
    final json = await _api.post('/api/reports/$id/upvote');
    return SafetyReport.fromJson(json['report'] as Map<String, dynamic>);
  }

  // Module 9: Trusted Contacts (with Sorting)
  Future<List<TrustedContact>> fetchContacts({
    String sortBy = 'is_primary_emergency',
    String order = 'desc',
  }) async {
    final json = await _api.get(
      '/api/contacts',
      query: {'sort_by': sortBy, 'order': order},
    );
    return (json['contacts'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(TrustedContact.fromJson)
        .toList();
  }

  Future<TrustedContact> addContact({
    required String name,
    required String phone,
    required String relationship,
    required bool isPrimaryEmergency,
    required bool canViewLiveLocation,
    required bool notifyOnSos,
  }) async {
    final json = await _api.post(
      '/api/contacts',
      body: {
        'name': name,
        'phone': phone,
        'relationship': relationship,
        'isPrimaryEmergency': isPrimaryEmergency,
        'canViewLiveLocation': canViewLiveLocation,
        'notifyOnSos': notifyOnSos,
      },
    );
    return TrustedContact.fromJson(json['contact'] as Map<String, dynamic>);
  }

  Future<TrustedContact> updateContactPermissions({
    required int id,
    bool? isPrimaryEmergency,
    bool? canViewLiveLocation,
    bool? notifyOnSos,
  }) async {
    final json = await _api.patch(
      '/api/contacts/$id',
      body: {
        'isPrimaryEmergency': ?isPrimaryEmergency,
        'canViewLiveLocation': ?canViewLiveLocation,
        'notifyOnSos': ?notifyOnSos,
      },
    );
    return TrustedContact.fromJson(json['contact'] as Map<String, dynamic>);
  }

  Future<void> deleteContact(int id) async {
    await _api.delete('/api/contacts/$id');
  }

  // Module 10: Journeys & Check-ins (with Sorting)
  Future<List<JourneyRecord>> fetchJourneys({
    String status = 'all',
    String sortBy = 'started_at',
    String order = 'desc',
  }) async {
    final json = await _api.get(
      '/api/journeys',
      query: {
        'status': status,
        'sort_by': sortBy,
        'order': order,
      },
    );
    return (json['journeys'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(JourneyRecord.fromJson)
        .toList();
  }

  Future<JourneyRecord> startJourney({
    required String origin,
    required String destination,
    required String routeName,
    required String transportMode,
    required int expectedMinutes,
    required double distanceKm,
    required int safetyScore,
  }) async {
    final json = await _api.post(
      '/api/journeys',
      body: {
        'origin': origin,
        'destination': destination,
        'routeName': routeName,
        'transportMode': transportMode,
        'expectedMinutes': expectedMinutes,
        'distanceKm': distanceKm,
        'safetyScore': safetyScore,
      },
    );
    return JourneyRecord.fromJson(json['journey'] as Map<String, dynamic>);
  }

  Future<JourneyRecord> checkInJourney(int id) async {
    final json = await _api.post('/api/journeys/$id/checkin');
    return JourneyRecord.fromJson(json['journey'] as Map<String, dynamic>);
  }

  Future<JourneyRecord> simulateMissedCheckin(int id) async {
    final json = await _api.post('/api/journeys/$id/simulate-missed');
    return JourneyRecord.fromJson(json['journey'] as Map<String, dynamic>);
  }

  // Module 11: Notifications
  Future<({List<AppNotification> notifications, int unreadCount})>
      fetchNotifications({String type = 'all', bool unreadOnly = false}) async {
    final json = await _api.get(
      '/api/notifications',
      query: {
        'type': type,
        'unread_only': unreadOnly.toString(),
      },
    );
    final list = (json['notifications'] as List<dynamic>)
        .cast<Map<String, dynamic>>()
        .map(AppNotification.fromJson)
        .toList();
    return (
      notifications: list,
      unreadCount: (json['unreadCount'] as num? ?? 0).toInt(),
    );
  }

  Future<void> markNotificationRead(int id) async {
    await _api.patch('/api/notifications/$id/read');
  }

  Future<void> markAllNotificationsRead() async {
    await _api.post('/api/notifications/read-all');
  }

  // Module 12: Admin Management
  Future<Map<String, dynamic>> fetchAdminOverview() async {
    return _api.get('/api/admin/overview');
  }

  Future<SafetyReport> updateReportStatus(int id, String status) async {
    final json = await _api.patch(
      '/api/admin/reports/$id/status',
      body: {'status': status},
    );
    return SafetyReport.fromJson(json['report'] as Map<String, dynamic>);
  }

  Future<EmergencyServiceItem> addEmergencyService({
    required String name,
    required String type,
    required String address,
    required String phone,
  }) async {
    final json = await _api.post(
      '/api/admin/emergency-services',
      body: {
        'name': name,
        'type': type,
        'address': address,
        'phone': phone,
      },
    );
    return EmergencyServiceItem.fromJson(
      json['service'] as Map<String, dynamic>,
    );
  }

  Future<void> deleteEmergencyService(int id) async {
    await _api.delete('/api/admin/emergency-services/$id');
  }
}
