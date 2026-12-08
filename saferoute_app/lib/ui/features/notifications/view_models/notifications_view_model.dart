import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';

class NotificationsViewModel extends ChangeNotifier {
  NotificationsViewModel({required this._repository});

  final SafeRouteRepository _repository;

  List<AppNotification> _notifications = [];
  int _unreadCount = 0;
  String _type = 'all';
  bool _unreadOnly = false;
  bool _isLoading = false;

  List<AppNotification> get notifications => _notifications;
  int get unreadCount => _unreadCount;
  String get type => _type;
  bool get unreadOnly => _unreadOnly;
  bool get isLoading => _isLoading;

  Future<void> load() async {
    _isLoading = true;
    notifyListeners();
    try {
      final res = await _repository.fetchNotifications(
        type: _type,
        unreadOnly: _unreadOnly,
      );
      _notifications = res.notifications;
      _unreadCount = res.unreadCount;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> setType(String type) async {
    _type = type;
    await load();
  }

  Future<void> setUnreadOnly(bool val) async {
    _unreadOnly = val;
    await load();
  }

  Future<void> markRead(int id) async {
    await _repository.markNotificationRead(id);
    await load();
  }

  Future<void> markAllRead() async {
    await _repository.markAllNotificationsRead();
    await load();
  }
}
