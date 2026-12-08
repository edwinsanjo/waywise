import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';
import 'package:saferoute_app/data/services/location_service.dart';

class LiveLocationViewModel extends ChangeNotifier {
  LiveLocationViewModel({
    required this._repository,
    required this._locationService,
  });

  final SafeRouteRepository _repository;
  final LocationService _locationService;

  List<LiveShareSession> _shares = [];
  List<TrustedContact> _contacts = [];
  List<Map<String, dynamic>> _breadcrumbs = [];
  bool _isLoading = false;
  String? _error;

  List<LiveShareSession> get shares => _shares;
  List<TrustedContact> get contacts => _contacts;
  List<Map<String, dynamic>> get breadcrumbs => _breadcrumbs;
  bool get isLoading => _isLoading;
  String? get error => _error;

  LiveShareSession? get activeShare {
    for (final s in _shares) {
      if (s.isActive) return s;
    }
    return null;
  }

  Future<void> load() async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    try {
      final shareRes = await _repository.fetchLiveShares();
      final contactRes = await _repository.fetchContacts();
      _shares = shareRes.shares;
      _breadcrumbs = shareRes.breadcrumbs;
      _contacts = contactRes;
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> startSharing({
    required int durationMinutes,
    required String destinationName,
    required List<String> sharedWith,
  }) async {
    final loc = await _locationService.getCurrentLocation();
    final created = await _repository.startLiveShare(
      durationMinutes: durationMinutes,
      destinationName: destinationName,
      latitude: loc.latitude,
      longitude: loc.longitude,
      sharedWith: sharedWith,
    );
    _shares = [created, ..._shares.map((s) => s.isActive ? LiveShareSession(
      id: s.id,
      shareToken: s.shareToken,
      isActive: false,
      durationMinutes: s.durationMinutes,
      destinationName: s.destinationName,
      progressPercent: s.progressPercent,
      currentLat: s.currentLat,
      currentLng: s.currentLng,
      sharedWith: s.sharedWith,
      startedAt: s.startedAt,
      expiresAt: s.expiresAt,
    ) : s)];
    await load();
  }

  Future<void> advanceProgress(LiveShareSession share) async {
    final nextProgress = (share.progressPercent + 20).clamp(0, 100);
    await _repository.updateLiveShareLocation(
      id: share.id,
      latitude: share.currentLat + 0.0012,
      longitude: share.currentLng + 0.0009,
      progressPercent: nextProgress,
    );
    await load();
  }

  Future<void> stopSharing(int id) async {
    await _repository.stopLiveShare(id);
    await load();
  }
}
