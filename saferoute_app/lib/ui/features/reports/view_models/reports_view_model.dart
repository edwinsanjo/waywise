import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';
import 'package:saferoute_app/data/services/location_service.dart';

class ReportsViewModel extends ChangeNotifier {
  ReportsViewModel({
    required this._repository,
    required this._locationService,
  });

  final SafeRouteRepository _repository;
  final LocationService _locationService;

  List<SafetyReport> _reports = [];
  String _category = 'all';
  String _status = 'all';
  String _sortBy = 'created_at';
  bool _ascending = false;
  bool _isLoading = false;

  List<SafetyReport> get reports => _reports;
  String get category => _category;
  String get status => _status;
  String get sortBy => _sortBy;
  bool get ascending => _ascending;
  bool get isLoading => _isLoading;

  Future<void> load() async {
    _isLoading = true;
    notifyListeners();
    try {
      final loc = await _locationService.getCurrentLocation();
      _reports = await _repository.fetchReports(
        category: _category,
        status: _status,
        sortBy: _sortBy,
        order: _ascending ? 'asc' : 'desc',
        lat: loc.latitude,
        lng: loc.longitude,
      );
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> setCategory(String category) async {
    _category = category;
    await load();
  }

  Future<void> setStatus(String status) async {
    _status = status;
    await load();
  }

  Future<void> setSort(String sortBy, bool ascending) async {
    _sortBy = sortBy;
    _ascending = ascending;
    await load();
  }

  Future<void> upvote(int id) async {
    await _repository.upvoteReport(id);
    await load();
  }

  Future<void> submitReport({
    required String title,
    required String description,
    required String category,
    required String severity,
    required String locationName,
    String? photoDataUrl,
  }) async {
    final loc = await _locationService.getCurrentLocation();
    await _repository.submitReport(
      title: title,
      description: description,
      category: category,
      severity: severity,
      locationName: locationName,
      latitude: loc.latitude,
      longitude: loc.longitude,
      photoDataUrl: photoDataUrl,
    );
    await load();
  }
}
