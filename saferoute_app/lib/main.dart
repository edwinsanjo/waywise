import 'package:flutter/material.dart';
import 'package:flutter_web_plugins/url_strategy.dart';

import 'app.dart';
import 'data/repositories/safe_route_repository.dart';
import 'data/services/api_client.dart';
import 'data/services/location_service.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  usePathUrlStrategy();

  final apiClient = ApiClient();
  final repository = SafeRouteRepository(apiClient: apiClient);
  final locationService = LocationService();

  runApp(
    SafeRouteApp(
      repository: repository,
      locationService: locationService,
    ),
  );
}
