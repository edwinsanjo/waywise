import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';

class AdminViewModel extends ChangeNotifier {
  AdminViewModel({required this._repository});

  final SafeRouteRepository _repository;

  Map<String, dynamic> _metrics = {};
  List<SafetyReport> _reports = [];
  List<SafeUser> _users = [];
  List<Map<String, dynamic>> _sosAlerts = [];
  bool _isLoading = false;
  String? _error;

  Map<String, dynamic> get metrics => _metrics;
  List<SafetyReport> get reports => _reports;
  List<SafeUser> get users => _users;
  List<Map<String, dynamic>> get sosAlerts => _sosAlerts;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> load() async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    try {
      final data = await _repository.fetchAdminOverview();
      _metrics = (data['metrics'] as Map<String, dynamic>? ?? {});
      _reports = (data['reports'] as List<dynamic>? ?? [])
          .cast<Map<String, dynamic>>()
          .map(SafetyReport.fromJson)
          .toList();
      _users = (data['users'] as List<dynamic>? ?? [])
          .cast<Map<String, dynamic>>()
          .map(SafeUser.fromJson)
          .toList();
      _sosAlerts = (data['sosAlerts'] as List<dynamic>? ?? [])
          .cast<Map<String, dynamic>>();
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> moderateReport(int id, String status) async {
    await _repository.updateReportStatus(id, status);
    await load();
  }

  Future<void> addEmergencyService({
    required String name,
    required String type,
    required String address,
    required String phone,
  }) async {
    await _repository.addEmergencyService(
      name: name,
      type: type,
      address: address,
      phone: phone,
    );
    await load();
  }
}
