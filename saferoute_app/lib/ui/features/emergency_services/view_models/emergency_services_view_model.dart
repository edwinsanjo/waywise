import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';
import 'package:saferoute_app/data/services/location_service.dart';

class EmergencyServicesViewModel extends ChangeNotifier {
  EmergencyServicesViewModel({
    required this._repository,
    required this._locationService,
  });

  final SafeRouteRepository _repository;
  final LocationService _locationService;

  List<EmergencyServiceItem> _services = [];
  String _type = 'all';
  bool _openOnly = false;
  String _sortBy = 'distance_km';
  bool _ascending = true;
  bool _isLoading = false;

  List<EmergencyServiceItem> get services => _services;
  String get type => _type;
  bool get openOnly => _openOnly;
  String get sortBy => _sortBy;
  bool get ascending => _ascending;
  bool get isLoading => _isLoading;

  Future<void> load() async {
    _isLoading = true;
    notifyListeners();
    try {
      final loc = await _locationService.getCurrentLocation();
      _services = await _repository.fetchEmergencyServices(
        type: _type,
        openOnly: _openOnly,
        lat: loc.latitude,
        lng: loc.longitude,
        sortBy: _sortBy,
        order: _ascending ? 'asc' : 'desc',
      );
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> setType(String type) async {
    _type = type;
    await load();
  }

  Future<void> setOpenOnly(bool val) async {
    _openOnly = val;
    await load();
  }

  Future<void> setSort(String sortBy, bool ascending) async {
    _sortBy = sortBy;
    _ascending = ascending;
    await load();
  }
}
