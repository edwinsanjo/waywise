import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';

class MobilityViewModel extends ChangeNotifier {
  MobilityViewModel({required this._repository});

  final SafeRouteRepository _repository;

  List<TransportOption> _options = [];
  String _mode = 'all';
  String _search = '';
  String _sortBy = 'eta_minutes';
  bool _ascending = true;
  bool _isLoading = false;

  List<TransportOption> get options => _options;
  String get mode => _mode;
  String get sortBy => _sortBy;
  bool get ascending => _ascending;
  bool get isLoading => _isLoading;

  Future<void> load() async {
    _isLoading = true;
    notifyListeners();
    try {
      _options = await _repository.fetchTransportOptions(
        mode: _mode,
        search: _search,
        sortBy: _sortBy,
        order: _ascending ? 'asc' : 'desc',
      );
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> setMode(String mode) async {
    _mode = mode;
    await load();
  }

  Future<void> setSearch(String search) async {
    _search = search;
    await load();
  }

  Future<void> setSort(String sortBy, bool ascending) async {
    _sortBy = sortBy;
    _ascending = ascending;
    await load();
  }
}
