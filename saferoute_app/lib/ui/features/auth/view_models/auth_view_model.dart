import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';

class AuthViewModel extends ChangeNotifier {
  AuthViewModel({required this._repository});

  final SafeRouteRepository _repository;

  static const _tokenKey = 'saferoute_auth_token';
  static const _baseUrlKey = 'saferoute_api_url';

  SafeUser? _user;
  bool _isInitializing = true;
  bool _isBusy = false;
  String? _error;

  SafeUser? get user => _user;
  bool get isAuthenticated => _user != null;
  bool get isInitializing => _isInitializing;
  bool get isBusy => _isBusy;
  String? get error => _error;
  String get apiBaseUrl => _repository.client.baseUrl;

  Future<void> initialize() async {
    _isInitializing = true;
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedUrl = prefs.getString(_baseUrlKey);
      if (savedUrl != null && savedUrl.isNotEmpty) {
        _repository.client.setBaseUrl(savedUrl);
      }
      final savedToken = prefs.getString(_tokenKey);
      if (savedToken != null && savedToken.isNotEmpty) {
        _repository.client.setToken(savedToken);
        _user = await _repository.fetchProfile();
      }
    } catch (_) {
      _repository.client.setToken(null);
      _user = null;
    } finally {
      _isInitializing = false;
      notifyListeners();
    }
  }

  Future<void> updateServerUrl(String url) async {
    _repository.client.setBaseUrl(url);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_baseUrlKey, _repository.client.baseUrl);
    notifyListeners();
  }

  Future<bool> login(String email, String password) async {
    _isBusy = true;
    _error = null;
    notifyListeners();
    try {
      final result = await _repository.login(email: email, password: password);
      _user = result.user;
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_tokenKey, result.token);
      return true;
    } catch (e) {
      _error = e.toString();
      return false;
    } finally {
      _isBusy = false;
      notifyListeners();
    }
  }

  Future<bool> register({
    required String name,
    required String email,
    required String phone,
    required String password,
    required String homeArea,
    String? emergencyContactName,
    String? emergencyContactPhone,
  }) async {
    _isBusy = true;
    _error = null;
    notifyListeners();
    try {
      final result = await _repository.register(
        name: name,
        email: email,
        phone: phone,
        password: password,
        homeArea: homeArea,
        emergencyContactName: emergencyContactName,
        emergencyContactPhone: emergencyContactPhone,
      );
      _user = result.user;
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_tokenKey, result.token);
      return true;
    } catch (e) {
      _error = e.toString();
      return false;
    } finally {
      _isBusy = false;
      notifyListeners();
    }
  }

  Future<String?> requestReset(String email) async {
    try {
      return await _repository.requestPasswordReset(email);
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      return null;
    }
  }

  Future<bool> confirmReset({
    required String email,
    required String code,
    required String newPassword,
  }) async {
    try {
      await _repository.resetPassword(
        email: email,
        code: code,
        newPassword: newPassword,
      );
      return true;
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      return false;
    }
  }

  Future<bool> verifyContact(String channel, String code) async {
    _isBusy = true;
    _error = null;
    notifyListeners();
    try {
      _user = await _repository.verifyContact(channel: channel, code: code);
      return true;
    } catch (e) {
      _error = e.toString();
      return false;
    } finally {
      _isBusy = false;
      notifyListeners();
    }
  }

  Future<bool> updateProfile({
    required String name,
    required String phone,
    required String homeArea,
    required String emergencyNote,
  }) async {
    _isBusy = true;
    _error = null;
    notifyListeners();
    try {
      _user = await _repository.updateProfile(
        name: name,
        phone: phone,
        homeArea: homeArea,
        emergencyNote: emergencyNote,
      );
      return true;
    } catch (e) {
      _error = e.toString();
      return false;
    } finally {
      _isBusy = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    _user = null;
    _repository.client.setToken(null);
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    notifyListeners();
  }
}
