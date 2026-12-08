import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';

class SafeRouteViewModel extends ChangeNotifier {
  SafeRouteViewModel({required this._repository});

  final SafeRouteRepository _repository;

  List<SafeRouteOption> _routes = [];
  List<SafetyReport> _reports = [];
  List<EmergencyServiceItem> _services = [];
  String _disclaimer = '';
  String _sortBy = 'safety_score';
  bool _ascending = false;
  int? _selectedRouteId;
  bool _isLoading = false;
  String? _error;

  List<SafeRouteOption> get routes => _routes;
  List<SafetyReport> get reports => _reports;
  List<EmergencyServiceItem> get services => _services;
  String get disclaimer => _disclaimer;
  String get sortBy => _sortBy;
  bool get ascending => _ascending;
  int? get selectedRouteId => _selectedRouteId;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> loadRoutes({
    String origin = '',
    String destination = '',
  }) async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    try {
      final order = _ascending ? 'asc' : 'desc';
      final res = origin.isNotEmpty || destination.isNotEmpty
          ? await _repository.planSafeRoutes(
              origin: origin,
              destination: destination,
              sortBy: _sortBy,
              order: order,
            )
          : await _repository.fetchSafeRoutes(sortBy: _sortBy, order: order);
      _routes = res.routes;
      _disclaimer = res.disclaimer;
      if (_routes.isNotEmpty && _selectedRouteId == null) {
        _selectedRouteId = _routes.first.id;
      }
      _reports = await _repository.fetchReports(status: 'verified');
      _services = await _repository.fetchEmergencyServices();
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> changeSort(
    String sortBy,
    bool ascending, {
    String origin = '',
    String destination = '',
  }) async {
    _sortBy = sortBy;
    _ascending = ascending;
    await loadRoutes(origin: origin, destination: destination);
  }

  void selectRoute(int id) {
    _selectedRouteId = id;
    notifyListeners();
  }

  Future<bool> startJourneyForRoute(SafeRouteOption route) async {
    try {
      await _repository.startJourney(
        origin: route.origin,
        destination: route.destination,
        routeName: route.routeName,
        transportMode: 'Safe Route Walk/Transit',
        expectedMinutes: route.durationMinutes + 5,
        distanceKm: route.distanceKm,
        safetyScore: route.safetyScore,
      );
      return true;
    } catch (_) {
      return false;
    }
  }
}
