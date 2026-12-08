import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';
import 'package:saferoute_app/data/services/location_service.dart';

class DashboardViewModel extends ChangeNotifier {
  DashboardViewModel({
    required this._repository,
    required this._locationService,
  });

  final SafeRouteRepository _repository;
  final LocationService _locationService;

  DashboardSnapshot? _snapshot;
  GeoPoint _currentLocation = LocationService.defaultPoint;
  bool _isLoading = false;
  String? _error;

  DashboardSnapshot? get snapshot => _snapshot;
  GeoPoint? get currentLocation => _currentLocation;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> loadDashboard() async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    try {
      _snapshot = await _repository.fetchDashboard();
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }

    // Resolve live GPS without blocking initial dashboard rendering.
    _locationService.getCurrentLocation().then((loc) {
      _currentLocation = loc;
      notifyListeners();
    });
  }
}
