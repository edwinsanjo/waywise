import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:saferoute_app/data/repositories/safe_route_repository.dart';
import 'package:saferoute_app/data/services/api_client.dart';
import 'package:saferoute_app/ui/core/sort_bar.dart';
import 'package:saferoute_app/ui/features/auth/view_models/auth_view_model.dart';
import 'package:saferoute_app/ui/features/auth/views/login_screen.dart';
import 'package:saferoute_app/ui/features/routes/view_models/safe_route_view_model.dart';
import 'package:saferoute_app/ui/features/routes/views/safe_route_screen.dart';

void main() {
  testWidgets('SortFilterBar updates sort key and toggles direction',
      (WidgetTester tester) async {
    String selectedKey = 'safety_score';
    bool ascending = false;

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: StatefulBuilder(
            builder: (context, setState) {
              return SortFilterBar(
                options: const [
                  SortOption(
                    key: 'safety_score',
                    label: 'Safety Score',
                    defaultAscending: false,
                  ),
                  SortOption(
                    key: 'duration_minutes',
                    label: 'Fastest Time',
                    defaultAscending: true,
                  ),
                ],
                selectedKey: selectedKey,
                ascending: ascending,
                onSortChanged: (k, asc) {
                  setState(() {
                    selectedKey = k;
                    ascending = asc;
                  });
                },
              );
            },
          ),
        ),
      ),
    );

    expect(find.text('Desc'), findsOneWidget);

    await tester.tap(find.byKey(const Key('sort_direction_toggle')));
    await tester.pump();
    expect(find.text('Asc'), findsOneWidget);

    await tester.tap(find.byKey(const Key('sort_dropdown')));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Fastest Time').last);
    await tester.pumpAndSettle();
    expect(selectedKey, equals('duration_minutes'));
    expect(ascending, isTrue);
  });

  testWidgets('SafeRouteScreen loads routes and re-sorts via backend API',
      (WidgetTester tester) async {
    final requestedQueries = <Map<String, String>>[];
    final mockHttp = MockClient((request) async {
      if (request.url.path == '/api/routes' ||
          request.url.path == '/api/routes/plan') {
        String sortBy = request.url.queryParameters['sort_by'] ?? 'safety_score';
        if (request.method == 'POST' && request.body.isNotEmpty) {
          final bodyMap = jsonDecode(request.body) as Map<String, dynamic>;
          sortBy = bodyMap['sortBy'] as String? ?? sortBy;
          requestedQueries.add({'sort_by': sortBy});
        } else {
          requestedQueries.add(request.url.queryParameters);
        }
        final routes = [
          {
            'id': 1,
            'origin': 'Indiranagar Metro',
            'destination': 'Tech Park',
            'route_name': '100ft Illuminated Corridor',
            'distance_km': 4.6,
            'duration_minutes': 16,
            'safety_score': 92,
            'lighting_score': 95,
            'crowd_activity': 'High',
            'incident_count': 0,
            'waypoints': [
              {'lat': 12.9784, 'lng': 77.6408, 'label': 'Start'},
              {'lat': 12.9612, 'lng': 77.6472, 'label': 'End'},
            ],
            'caution_notes': 'Well-lit main corridor',
            'isRecommended': true,
          },
          {
            'id': 2,
            'origin': 'Indiranagar Metro',
            'destination': 'Tech Park',
            'route_name': 'Inner Shortcut',
            'distance_km': 3.7,
            'duration_minutes': 12,
            'safety_score': 58,
            'lighting_score': 46,
            'crowd_activity': 'Low',
            'incident_count': 3,
            'waypoints': [
              {'lat': 12.9784, 'lng': 77.6408, 'label': 'Start'},
              {'lat': 12.9612, 'lng': 77.6472, 'label': 'End'},
            ],
            'caution_notes': 'Dim lighting after 8 PM',
            'isRecommended': false,
          },
        ];
        if (sortBy == 'duration_minutes') {
          routes.sort(
            (a, b) => (a['duration_minutes'] as int)
                .compareTo(b['duration_minutes'] as int),
          );
        }
        return http.Response(
          jsonEncode({
            'routes': routes,
            'disclaimer': 'No route is guaranteed risk-free.',
          }),
          200,
        );
      }
      if (request.url.path == '/api/reports') {
        return http.Response(jsonEncode({'reports': <dynamic>[]}), 200);
      }
      if (request.url.path == '/api/emergency-services') {
        return http.Response(jsonEncode({'services': <dynamic>[]}), 200);
      }
      return http.Response(jsonEncode({}), 404);
    });

    final repo = SafeRouteRepository(
      apiClient: ApiClient(
        httpClient: mockHttp,
        initialBaseUrl: 'http://localhost:3000',
      ),
    );
    final vm = SafeRouteViewModel(repository: repo);

    await tester.pumpWidget(
      MediaQuery(
        data: const MediaQueryData(disableAnimations: true),
        child: MaterialApp(
          home: Scaffold(
            body: SafeRouteScreen(viewModel: vm),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('100ft Illuminated Corridor'), findsOneWidget);
    expect(find.text('Inner Shortcut'), findsOneWidget);

    await tester.tap(find.byKey(const Key('sort_dropdown')));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Fastest Time').last);
    await tester.pumpAndSettle();

    expect(
      requestedQueries.any((q) => q['sort_by'] == 'duration_minutes'),
      isTrue,
    );
  });

  testWidgets('LoginScreen shows clean production login and signup toggle',
      (WidgetTester tester) async {
    final repo = SafeRouteRepository(
      apiClient: ApiClient(
        httpClient: MockClient((_) async => http.Response('{}', 200)),
        initialBaseUrl: 'http://localhost:3000',
      ),
    );
    final authVm = AuthViewModel(repository: repo);

    await tester.pumpWidget(
      MaterialApp(
        home: LoginScreen(authViewModel: authVm),
      ),
    );

    expect(find.text('SafeRoute'), findsOneWidget);
    expect(find.text('Sign In'), findsOneWidget);
    expect(find.text('Commuter Demo'), findsNothing);
    expect(find.text('Admin Demo'), findsNothing);

    await tester.tap(find.text('Sign Up'));
    await tester.pump();
    expect(find.text('Create SafeRoute Account'), findsOneWidget);
  });

  testWidgets('LoginScreen renders split atlas layout on 1440x900 desktop',
      (WidgetTester tester) async {
    tester.view.physicalSize = const Size(1440, 900);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    final repo = SafeRouteRepository(
      apiClient: ApiClient(
        httpClient: MockClient((_) async => http.Response('{}', 200)),
        initialBaseUrl: 'http://localhost:3000',
      ),
    );
    final authVm = AuthViewModel(repository: repo);

    await tester.pumpWidget(
      MaterialApp(
        home: LoginScreen(authViewModel: authVm),
      ),
    );
    await tester.pump();

    expect(find.text('SafeRoute'), findsOneWidget);
    expect(find.text('SafeRoute Access'), findsOneWidget);
    expect(
      find.text(
        'Safer urban journeys, sorted by lighting, activity, and live alerts.',
      ),
      findsOneWidget,
    );
  });
}
