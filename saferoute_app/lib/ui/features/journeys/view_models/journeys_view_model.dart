import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';

class JourneysViewModel extends ChangeNotifier {
  JourneysViewModel({required this._repository});

  final SafeRouteRepository _repository;

  List<JourneyRecord> _journeys = [];
  String _status = 'all';
  String _sortBy = 'started_at';
  bool _ascending = false;
  bool _isLoading = false;

  List<JourneyRecord> get journeys => _journeys;
  String get status => _status;
  String get sortBy => _sortBy;
  bool get ascending => _ascending;
  bool get isLoading => _isLoading;

  Future<void> load() async {
    _isLoading = true;
    notifyListeners();
    try {
      _journeys = await _repository.fetchJourneys(
        status: _status,
        sortBy: _sortBy,
        order: _ascending ? 'asc' : 'desc',
      );
    } finally {
      _isLoading = false;
      notifyListeners();
    }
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

  Future<void> startJourney({
    required String origin,
    required String destination,
    required int expectedMinutes,
  }) async {
    await _repository.startJourney(
      origin: origin,
      destination: destination,
      routeName: '$origin → $destination Safe Corridor',
      transportMode: 'Metro + Walk',
      expectedMinutes: expectedMinutes,
      distanceKm: 4.4,
      safetyScore: 91,
    );
    await load();
  }

  Future<void> checkIn(int id) async {
    await _repository.checkInJourney(id);
    await load();
  }

  Future<void> simulateMissed(int id) async {
    await _repository.simulateMissedCheckin(id);
    await load();
  }
}
