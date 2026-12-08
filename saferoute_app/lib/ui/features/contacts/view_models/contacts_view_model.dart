import 'package:flutter/foundation.dart';
import 'package:saferoute_app/data/models/safe_route_models.dart';
import 'package:saferoute_app/data/repositories/safe_route_repository.dart';

class ContactsViewModel extends ChangeNotifier {
  ContactsViewModel({required this._repository});

  final SafeRouteRepository _repository;

  List<TrustedContact> _contacts = [];
  String _sortBy = 'is_primary_emergency';
  bool _ascending = false;
  bool _isLoading = false;

  List<TrustedContact> get contacts => _contacts;
  String get sortBy => _sortBy;
  bool get ascending => _ascending;
  bool get isLoading => _isLoading;

  Future<void> load() async {
    _isLoading = true;
    notifyListeners();
    try {
      _contacts = await _repository.fetchContacts(
        sortBy: _sortBy,
        order: _ascending ? 'asc' : 'desc',
      );
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> setSort(String sortBy, bool ascending) async {
    _sortBy = sortBy;
    _ascending = ascending;
    await load();
  }

  Future<void> addContact({
    required String name,
    required String phone,
    required String relationship,
    required bool isPrimary,
  }) async {
    await _repository.addContact(
      name: name,
      phone: phone,
      relationship: relationship,
      isPrimaryEmergency: isPrimary,
      canViewLiveLocation: true,
      notifyOnSos: true,
    );
    await load();
  }

  Future<void> togglePermissions(
    TrustedContact contact, {
    bool? isPrimary,
    bool? canViewLive,
    bool? notifySos,
  }) async {
    await _repository.updateContactPermissions(
      id: contact.id,
      isPrimaryEmergency: isPrimary,
      canViewLiveLocation: canViewLive,
      notifyOnSos: notifySos,
    );
    await load();
  }

  Future<void> deleteContact(int id) async {
    await _repository.deleteContact(id);
    await load();
  }
}
