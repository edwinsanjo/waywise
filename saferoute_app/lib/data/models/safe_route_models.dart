class SafeUser {
  const SafeUser({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    required this.role,
    required this.emailVerified,
    required this.phoneVerified,
    required this.homeArea,
    required this.emergencyNote,
    required this.createdAt,
  });

  final int id;
  final String name;
  final String email;
  final String phone;
  final String role;
  final bool emailVerified;
  final bool phoneVerified;
  final String homeArea;
  final String emergencyNote;
  final String createdAt;

  bool get isAdmin => role == 'admin';

  factory SafeUser.fromJson(Map<String, dynamic> json) {
    return SafeUser(
      id: (json['id'] as num).toInt(),
      name: json['name'] as String? ?? '',
      email: json['email'] as String? ?? '',
      phone: json['phone'] as String? ?? '',
      role: json['role'] as String? ?? 'user',
      emailVerified: json['emailVerified'] as bool? ?? false,
      phoneVerified: json['phoneVerified'] as bool? ?? false,
      homeArea: json['homeArea'] as String? ?? '',
      emergencyNote: json['emergencyNote'] as String? ?? '',
      createdAt: json['createdAt'] as String? ?? '',
    );
  }
}

class TrustedContact {
  const TrustedContact({
    required this.id,
    required this.name,
    required this.phone,
    required this.relationship,
    required this.isPrimaryEmergency,
    required this.canViewLiveLocation,
    required this.notifyOnSos,
  });

  final int id;
  final String name;
  final String phone;
  final String relationship;
  final bool isPrimaryEmergency;
  final bool canViewLiveLocation;
  final bool notifyOnSos;

  factory TrustedContact.fromJson(Map<String, dynamic> json) {
    return TrustedContact(
      id: (json['id'] as num).toInt(),
      name: json['name'] as String? ?? '',
      phone: json['phone'] as String? ?? '',
      relationship: json['relationship'] as String? ?? 'Contact',
      isPrimaryEmergency: json['isPrimaryEmergency'] as bool? ??
          ((json['is_primary_emergency'] as num? ?? 0) == 1),
      canViewLiveLocation: json['canViewLiveLocation'] as bool? ??
          ((json['can_view_live_location'] as num? ?? 1) == 1),
      notifyOnSos: json['notifyOnSos'] as bool? ??
          ((json['notify_on_sos'] as num? ?? 1) == 1),
    );
  }
}

class RouteWaypoint {
  const RouteWaypoint({
    required this.lat,
    required this.lng,
    required this.label,
  });

  final double lat;
  final double lng;
  final String label;

  factory RouteWaypoint.fromJson(Map<String, dynamic> json) {
    return RouteWaypoint(
      lat: (json['lat'] as num).toDouble(),
      lng: (json['lng'] as num).toDouble(),
      label: json['label'] as String? ?? '',
    );
  }
}

class SafeRouteOption {
  const SafeRouteOption({
    required this.id,
    required this.origin,
    required this.destination,
    required this.routeName,
    required this.distanceKm,
    required this.durationMinutes,
    required this.safetyScore,
    required this.lightingScore,
    required this.crowdActivity,
    required this.incidentCount,
    required this.waypoints,
    required this.cautionNotes,
    required this.isRecommended,
  });

  final int id;
  final String origin;
  final String destination;
  final String routeName;
  final double distanceKm;
  final int durationMinutes;
  final int safetyScore;
  final int lightingScore;
  final String crowdActivity;
  final int incidentCount;
  final List<RouteWaypoint> waypoints;
  final String cautionNotes;
  final bool isRecommended;

  factory SafeRouteOption.fromJson(Map<String, dynamic> json) {
    final rawWaypoints = (json['waypoints'] as List<dynamic>? ?? <dynamic>[])
        .cast<Map<String, dynamic>>();
    return SafeRouteOption(
      id: (json['id'] as num).toInt(),
      origin: json['origin'] as String? ?? '',
      destination: json['destination'] as String? ?? '',
      routeName: json['route_name'] as String? ?? '',
      distanceKm: (json['distance_km'] as num).toDouble(),
      durationMinutes: (json['duration_minutes'] as num).toInt(),
      safetyScore: (json['safety_score'] as num).toInt(),
      lightingScore: (json['lighting_score'] as num).toInt(),
      crowdActivity: json['crowd_activity'] as String? ?? 'Moderate',
      incidentCount: (json['incident_count'] as num? ?? 0).toInt(),
      waypoints: rawWaypoints.map(RouteWaypoint.fromJson).toList(),
      cautionNotes: json['caution_notes'] as String? ?? '',
      isRecommended: json['isRecommended'] as bool? ?? false,
    );
  }
}

class TransportOption {
  const TransportOption({
    required this.id,
    required this.mode,
    required this.name,
    required this.lineOrRoute,
    required this.stopName,
    required this.distanceKm,
    required this.etaMinutes,
    required this.fareEstimate,
    required this.frequencyMinutes,
    required this.safetyRating,
    required this.operatingHours,
    required this.latitude,
    required this.longitude,
    required this.nextArrivals,
  });

  final int id;
  final String mode;
  final String name;
  final String lineOrRoute;
  final String stopName;
  final double distanceKm;
  final int etaMinutes;
  final double fareEstimate;
  final int frequencyMinutes;
  final double safetyRating;
  final String operatingHours;
  final double latitude;
  final double longitude;
  final List<String> nextArrivals;

  factory TransportOption.fromJson(Map<String, dynamic> json) {
    final rawArrivals = json['nextArrivals'] as List<dynamic>? ?? <dynamic>[];
    return TransportOption(
      id: (json['id'] as num).toInt(),
      mode: json['mode'] as String? ?? 'bus',
      name: json['name'] as String? ?? '',
      lineOrRoute: json['line_or_route'] as String? ?? '',
      stopName: json['stop_name'] as String? ?? '',
      distanceKm: (json['distance_km'] as num).toDouble(),
      etaMinutes: (json['eta_minutes'] as num).toInt(),
      fareEstimate: (json['fare_estimate'] as num).toDouble(),
      frequencyMinutes: (json['frequency_minutes'] as num).toInt(),
      safetyRating: (json['safety_rating'] as num).toDouble(),
      operatingHours: json['operating_hours'] as String? ?? '',
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
      nextArrivals: rawArrivals.map((e) => e.toString()).toList(),
    );
  }
}

class EmergencyServiceItem {
  const EmergencyServiceItem({
    required this.id,
    required this.type,
    required this.name,
    required this.address,
    required this.phone,
    required this.distanceKm,
    required this.etaMinutes,
    required this.isOpen24h,
    required this.isOpenNow,
    required this.rating,
    required this.latitude,
    required this.longitude,
  });

  final int id;
  final String type;
  final String name;
  final String address;
  final String phone;
  final double distanceKm;
  final int etaMinutes;
  final bool isOpen24h;
  final bool isOpenNow;
  final double rating;
  final double latitude;
  final double longitude;

  factory EmergencyServiceItem.fromJson(Map<String, dynamic> json) {
    return EmergencyServiceItem(
      id: (json['id'] as num).toInt(),
      type: json['type'] as String? ?? 'assistance',
      name: json['name'] as String? ?? '',
      address: json['address'] as String? ?? '',
      phone: json['phone'] as String? ?? '',
      distanceKm: (json['distance_km'] as num).toDouble(),
      etaMinutes: (json['eta_minutes'] as num).toInt(),
      isOpen24h: json['isOpen24h'] as bool? ??
          ((json['is_open_24h'] as num? ?? 0) == 1),
      isOpenNow: json['isOpenNow'] as bool? ??
          ((json['is_open_now'] as num? ?? 1) == 1),
      rating: (json['rating'] as num? ?? 4.5).toDouble(),
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
    );
  }
}

class SafetyReport {
  const SafetyReport({
    required this.id,
    required this.reporterName,
    required this.category,
    required this.severity,
    required this.title,
    required this.description,
    required this.locationName,
    required this.latitude,
    required this.longitude,
    required this.status,
    required this.upvotes,
    required this.distanceKm,
    required this.createdAt,
    this.photoDataUrl,
  });

  final int id;
  final String reporterName;
  final String category;
  final String severity;
  final String title;
  final String description;
  final String locationName;
  final double latitude;
  final double longitude;
  final String status;
  final int upvotes;
  final double distanceKm;
  final String createdAt;
  final String? photoDataUrl;

  factory SafetyReport.fromJson(Map<String, dynamic> json) {
    return SafetyReport(
      id: (json['id'] as num).toInt(),
      reporterName: json['reporter_name'] as String? ?? 'Commuter',
      category: json['category'] as String? ?? 'unsafe_area',
      severity: json['severity'] as String? ?? 'medium',
      title: json['title'] as String? ?? '',
      description: json['description'] as String? ?? '',
      locationName: json['location_name'] as String? ?? '',
      latitude: (json['latitude'] as num? ?? 12.9742).toDouble(),
      longitude: (json['longitude'] as num? ?? 77.6412).toDouble(),
      status: json['status'] as String? ?? 'pending',
      upvotes: (json['upvotes'] as num? ?? 0).toInt(),
      distanceKm: (json['distance_km'] as num? ?? 0).toDouble(),
      createdAt: json['created_at'] as String? ?? '',
      photoDataUrl: json['photo_data_url'] as String?,
    );
  }
}

class SosAlert {
  const SosAlert({
    required this.id,
    required this.status,
    required this.latitude,
    required this.longitude,
    required this.address,
    required this.message,
    required this.triggeredAt,
    required this.notifiedContacts,
    this.resolvedAt,
    this.cancelReason,
  });

  final int id;
  final String status;
  final double latitude;
  final double longitude;
  final String address;
  final String message;
  final String triggeredAt;
  final List<Map<String, dynamic>> notifiedContacts;
  final String? resolvedAt;
  final String? cancelReason;

  factory SosAlert.fromJson(Map<String, dynamic> json) {
    final contactsRaw =
        json['notifiedContacts'] as List<dynamic>? ?? <dynamic>[];
    return SosAlert(
      id: (json['id'] as num).toInt(),
      status: json['status'] as String? ?? 'active',
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
      address: json['address'] as String? ?? '',
      message: json['message'] as String? ?? '',
      triggeredAt: json['triggered_at'] as String? ?? '',
      notifiedContacts: contactsRaw.cast<Map<String, dynamic>>(),
      resolvedAt: json['resolved_at'] as String?,
      cancelReason: json['cancel_reason'] as String?,
    );
  }
}

class LiveShareSession {
  const LiveShareSession({
    required this.id,
    required this.shareToken,
    required this.isActive,
    required this.durationMinutes,
    required this.destinationName,
    required this.progressPercent,
    required this.currentLat,
    required this.currentLng,
    required this.sharedWith,
    required this.startedAt,
    required this.expiresAt,
  });

  final int id;
  final String shareToken;
  final bool isActive;
  final int durationMinutes;
  final String destinationName;
  final int progressPercent;
  final double currentLat;
  final double currentLng;
  final List<String> sharedWith;
  final String startedAt;
  final String expiresAt;

  factory LiveShareSession.fromJson(Map<String, dynamic> json) {
    final sharedRaw = json['sharedWith'] as List<dynamic>? ?? <dynamic>[];
    return LiveShareSession(
      id: (json['id'] as num).toInt(),
      shareToken: json['share_token'] as String? ?? '',
      isActive: json['isActive'] as bool? ??
          ((json['is_active'] as num? ?? 0) == 1),
      durationMinutes: (json['duration_minutes'] as num).toInt(),
      destinationName: json['destination_name'] as String? ?? '',
      progressPercent: (json['progress_percent'] as num).toInt(),
      currentLat: (json['current_lat'] as num).toDouble(),
      currentLng: (json['current_lng'] as num).toDouble(),
      sharedWith: sharedRaw.map((e) => e.toString()).toList(),
      startedAt: json['started_at'] as String? ?? '',
      expiresAt: json['expires_at'] as String? ?? '',
    );
  }
}

class JourneyRecord {
  const JourneyRecord({
    required this.id,
    required this.origin,
    required this.destination,
    required this.routeName,
    required this.transportMode,
    required this.status,
    required this.distanceKm,
    required this.safetyScore,
    required this.startedAt,
    required this.expectedArrivalAt,
    this.checkedInAt,
  });

  final int id;
  final String origin;
  final String destination;
  final String routeName;
  final String transportMode;
  final String status;
  final double distanceKm;
  final int safetyScore;
  final String startedAt;
  final String expectedArrivalAt;
  final String? checkedInAt;

  factory JourneyRecord.fromJson(Map<String, dynamic> json) {
    return JourneyRecord(
      id: (json['id'] as num).toInt(),
      origin: json['origin'] as String? ?? '',
      destination: json['destination'] as String? ?? '',
      routeName: json['route_name'] as String? ?? '',
      transportMode: json['transport_mode'] as String? ?? 'Walk + Metro',
      status: json['status'] as String? ?? 'active',
      distanceKm: (json['distance_km'] as num).toDouble(),
      safetyScore: (json['safety_score'] as num).toInt(),
      startedAt: json['started_at'] as String? ?? '',
      expectedArrivalAt: json['expected_arrival_at'] as String? ?? '',
      checkedInAt: json['checked_in_at'] as String?,
    );
  }
}

class AppNotification {
  const AppNotification({
    required this.id,
    required this.type,
    required this.title,
    required this.body,
    required this.isRead,
    required this.createdAt,
  });

  final int id;
  final String type;
  final String title;
  final String body;
  final bool isRead;
  final String createdAt;

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: (json['id'] as num).toInt(),
      type: json['type'] as String? ?? 'safety_alert',
      title: json['title'] as String? ?? '',
      body: json['body'] as String? ?? '',
      isRead: json['isRead'] as bool? ?? ((json['is_read'] as num? ?? 0) == 1),
      createdAt: json['created_at'] as String? ?? '',
    );
  }
}

class DashboardSnapshot {
  const DashboardSnapshot({
    required this.user,
    required this.recentJourneys,
    required this.unreadNotifications,
    required this.nearbyServices,
    required this.verifiedAlerts,
    this.activeSos,
    this.activeShare,
    this.activeJourney,
  });

  final SafeUser user;
  final SosAlert? activeSos;
  final LiveShareSession? activeShare;
  final JourneyRecord? activeJourney;
  final List<JourneyRecord> recentJourneys;
  final int unreadNotifications;
  final List<EmergencyServiceItem> nearbyServices;
  final List<SafetyReport> verifiedAlerts;

  factory DashboardSnapshot.fromJson(Map<String, dynamic> json) {
    return DashboardSnapshot(
      user: SafeUser.fromJson(json['user'] as Map<String, dynamic>),
      activeSos: json['activeSos'] != null
          ? SosAlert.fromJson(json['activeSos'] as Map<String, dynamic>)
          : null,
      activeShare: json['activeShare'] != null
          ? LiveShareSession.fromJson(
              json['activeShare'] as Map<String, dynamic>,
            )
          : null,
      activeJourney: json['activeJourney'] != null
          ? JourneyRecord.fromJson(
              json['activeJourney'] as Map<String, dynamic>,
            )
          : null,
      recentJourneys: (json['recentJourneys'] as List<dynamic>? ?? <dynamic>[])
          .cast<Map<String, dynamic>>()
          .map(JourneyRecord.fromJson)
          .toList(),
      unreadNotifications:
          (json['unreadNotifications'] as num? ?? 0).toInt(),
      nearbyServices: (json['nearbyServices'] as List<dynamic>? ?? <dynamic>[])
          .cast<Map<String, dynamic>>()
          .map(EmergencyServiceItem.fromJson)
          .toList(),
      verifiedAlerts: (json['verifiedAlerts'] as List<dynamic>? ?? <dynamic>[])
          .cast<Map<String, dynamic>>()
          .map(SafetyReport.fromJson)
          .toList(),
    );
  }
}
