import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';
import 'package:saferoute_app/data/services/location_service.dart';

class SosViewModel extends ChangeNotifier {
  SosViewModel({
    required this._repository,
    required this._locationService,
  });

  final SafeRouteRepository _repository;
  final LocationService _locationService;

  List<SosAlert> _alerts = [];
  bool _isLoading = false;
  bool _isSending = false;
  String? _error;

  List<SosAlert> get alerts => _alerts;
  SosAlert? get activeAlert {
    for (final a in _alerts) {
      if (a.status == 'active') return a;
    }
    return null;
  }

  bool get isLoading => _isLoading;
  bool get isSending => _isSending;
  String? get error => _error;

  Future<void> loadAlerts() async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    try {
      _alerts = await _repository.fetchSosAlerts();
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<SosAlert?> triggerSos({
    String address = '100 Feet Road, Indiranagar',
    String message = 'EMERGENCY SOS: Immediate assistance needed at my GPS location.',
  }) async {
    _isSending = true;
    _error = null;
    notifyListeners();
    try {
      final loc = await _locationService.getCurrentLocation();
      final created = await _repository.triggerSos(
        latitude: loc.latitude,
        longitude: loc.longitude,
        address: address,
        message: message,
      );
      _alerts = [created, ..._alerts];
      return created;
    } catch (e) {
      _error = e.toString();
      return null;
    } finally {
      _isSending = false;
      notifyListeners();
    }
  }

  Future<bool> cancelFalseAlarm(int alertId, String reason) async {
    _isSending = true;
    notifyListeners();
    try {
      final updated = await _repository.cancelSos(alertId, reason);
      _alerts = _alerts.map((a) => a.id == alertId ? updated : a).toList();
      return true;
    } catch (e) {
      _error = e.toString();
      return false;
    } finally {
      _isSending = false;
      notifyListeners();
    }
  }
}
