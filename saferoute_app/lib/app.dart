import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'data/repositories/safe_route_repository.dart';
import 'data/services/location_service.dart';
import 'ui/core/theme.dart';
import 'ui/features/admin/view_models/admin_view_model.dart';
import 'ui/features/admin/views/admin_screen.dart';
import 'ui/features/auth/view_models/auth_view_model.dart';
import 'ui/features/auth/views/login_screen.dart';
import 'ui/features/auth/views/profile_screen.dart';
import 'ui/features/auth/views/splash_screen.dart';
import 'ui/features/contacts/view_models/contacts_view_model.dart';
import 'ui/features/contacts/views/contacts_screen.dart';
import 'ui/features/dashboard/view_models/dashboard_view_model.dart';
import 'ui/features/dashboard/views/dashboard_screen.dart';
import 'ui/features/emergency_services/view_models/emergency_services_view_model.dart';
import 'ui/features/emergency_services/views/emergency_services_screen.dart';
import 'ui/features/journeys/view_models/journeys_view_model.dart';
import 'ui/features/journeys/views/journeys_screen.dart';
import 'ui/features/live_location/view_models/live_location_view_model.dart';
import 'ui/features/live_location/views/live_location_screen.dart';
import 'ui/features/mobility/view_models/mobility_view_model.dart';
import 'ui/features/mobility/views/mobility_screen.dart';
import 'ui/features/notifications/view_models/notifications_view_model.dart';
import 'ui/features/notifications/views/notifications_screen.dart';
import 'ui/features/reports/view_models/reports_view_model.dart';
import 'ui/features/reports/views/reports_screen.dart';
import 'ui/features/routes/view_models/safe_route_view_model.dart';
import 'ui/features/routes/views/safe_route_screen.dart';
import 'ui/features/sos/view_models/sos_view_model.dart';
import 'ui/features/sos/views/sos_screen.dart';

class SafeRouteApp extends StatefulWidget {
  const SafeRouteApp({
    super.key,
    required this.repository,
    required this.locationService,
    this.authViewModel,
  });

  final SafeRouteRepository repository;
  final LocationService locationService;
  final AuthViewModel? authViewModel;

  @override
  State<SafeRouteApp> createState() => _SafeRouteAppState();
}

class _SafeRouteAppState extends State<SafeRouteApp> {
  late final AuthViewModel _authVm;
  late final DashboardViewModel _dashboardVm;
  late final SosViewModel _sosVm;
  late final SafeRouteViewModel _safeRouteVm;
  late final LiveLocationViewModel _liveLocationVm;
  late final MobilityViewModel _mobilityVm;
  late final EmergencyServicesViewModel _servicesVm;
  late final ReportsViewModel _reportsVm;
  late final ContactsViewModel _contactsVm;
  late final JourneysViewModel _journeysVm;
  late final NotificationsViewModel _notificationsVm;
  late final AdminViewModel _adminVm;
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();
    _authVm = widget.authViewModel ??
        AuthViewModel(repository: widget.repository)..initialize();
    _dashboardVm = DashboardViewModel(
      repository: widget.repository,
      locationService: widget.locationService,
    );
    _sosVm = SosViewModel(
      repository: widget.repository,
      locationService: widget.locationService,
    );
    _safeRouteVm = SafeRouteViewModel(repository: widget.repository);
    _liveLocationVm = LiveLocationViewModel(
      repository: widget.repository,
      locationService: widget.locationService,
    );
    _mobilityVm = MobilityViewModel(repository: widget.repository);
    _servicesVm = EmergencyServicesViewModel(
      repository: widget.repository,
      locationService: widget.locationService,
    );
    _reportsVm = ReportsViewModel(
      repository: widget.repository,
      locationService: widget.locationService,
    );
    _contactsVm = ContactsViewModel(repository: widget.repository);
    _journeysVm = JourneysViewModel(repository: widget.repository);
    _notificationsVm = NotificationsViewModel(repository: widget.repository);
    _adminVm = AdminViewModel(repository: widget.repository);

    _router = GoRouter(
      initialLocation: '/',
      refreshListenable: _authVm,
      redirect: (context, state) {
        if (_authVm.isInitializing) {
          return state.matchedLocation == '/splash' ? null : '/splash';
        }
        final loggedIn = _authVm.isAuthenticated;
        final loggingIn = state.matchedLocation == '/login' ||
            state.matchedLocation == '/splash';
        if (!loggedIn) return '/login';
        if (loggedIn && loggingIn) return '/';
        return null;
      },
      routes: [
        GoRoute(
          path: '/splash',
          builder: (context, state) => const SplashScreen(),
        ),
        GoRoute(
          path: '/login',
          builder: (context, state) => LoginScreen(authViewModel: _authVm),
        ),
        ShellRoute(
          builder: (context, state, child) => _SafeRouteShell(
            authViewModel: _authVm,
            currentPath: state.matchedLocation,
            child: child,
          ),
          routes: [
            GoRoute(
              path: '/',
              builder: (context, state) =>
                  DashboardScreen(viewModel: _dashboardVm),
            ),
            GoRoute(
              path: '/sos',
              builder: (context, state) => SosScreen(viewModel: _sosVm),
            ),
            GoRoute(
              path: '/routes',
              builder: (context, state) =>
                  SafeRouteScreen(viewModel: _safeRouteVm),
            ),
            GoRoute(
              path: '/live-location',
              builder: (context, state) =>
                  LiveLocationScreen(viewModel: _liveLocationVm),
            ),
            GoRoute(
              path: '/mobility',
              builder: (context, state) =>
                  MobilityScreen(viewModel: _mobilityVm),
            ),
            GoRoute(
              path: '/emergency-services',
              builder: (context, state) =>
                  EmergencyServicesScreen(viewModel: _servicesVm),
            ),
            GoRoute(
              path: '/reports',
              builder: (context, state) =>
                  ReportsScreen(viewModel: _reportsVm),
            ),
            GoRoute(
              path: '/contacts',
              builder: (context, state) =>
                  ContactsScreen(viewModel: _contactsVm),
            ),
            GoRoute(
              path: '/journeys',
              builder: (context, state) =>
                  JourneysScreen(viewModel: _journeysVm),
            ),
            GoRoute(
              path: '/notifications',
              builder: (context, state) =>
                  NotificationsScreen(viewModel: _notificationsVm),
            ),
            GoRoute(
              path: '/profile',
              builder: (context, state) =>
                  ProfileScreen(authViewModel: _authVm),
            ),
            GoRoute(
              path: '/admin',
              builder: (context, state) => AdminScreen(viewModel: _adminVm),
            ),
          ],
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'SafeRoute – Personal Safety & Smart Urban Mobility',
      debugShowCheckedModeBanner: false,
      theme: buildSafeRouteTheme(),
      routerConfig: _router,
    );
  }
}

class _SafeRouteShell extends StatelessWidget {
  const _SafeRouteShell({
    required this.authViewModel,
    required this.currentPath,
    required this.child,
  });

  final AuthViewModel authViewModel;
  final String currentPath;
  final Widget child;

  static const _primaryRoutes = [
    ('/', 'Home', Icons.dashboard_outlined),
    ('/routes', 'Safe Route', Icons.alt_route),
    ('/sos', 'SOS', Icons.sos),
    ('/mobility', 'Mobility', Icons.directions_transit_outlined),
    ('/reports', 'Reports', Icons.report_problem_outlined),
  ];

  String _pageTitle(String path) {
    const titles = {
      '/': 'SafeRoute Dashboard',
      '/routes': 'Safe Route Navigation',
      '/sos': 'Emergency SOS & Helplines',
      '/mobility': 'Urban Mobility & Transit',
      '/reports': 'Community Safety Reports',
      '/live-location': 'Live Location Sharing',
      '/emergency-services': 'Nearby Emergency Services',
      '/contacts': 'Trusted Contacts',
      '/journeys': 'Travel History & Check-ins',
      '/notifications': 'Notifications & Alerts',
      '/profile': 'Profile & Verification',
      '/admin': 'Admin Safety Console',
    };
    return titles[path] ?? 'SafeRoute';
  }

  @override
  Widget build(BuildContext context) {
    final user = authViewModel.user;
    final selectedIdx = _primaryRoutes.indexWhere((r) => r.$1 == currentPath);

    return LayoutBuilder(
      builder: (context, constraints) {
        final wide = constraints.maxWidth >= 820;

        return Scaffold(
          appBar: AppBar(
            title: Text(_pageTitle(currentPath)),
            actions: [
              IconButton(
                tooltip: 'Live Location',
                onPressed: () => context.go('/live-location'),
                icon: const Icon(Icons.share_location),
              ),
              IconButton(
                tooltip: 'Notifications',
                onPressed: () => context.go('/notifications'),
                icon: const Icon(Icons.notifications_outlined),
              ),
              IconButton(
                tooltip: 'Profile',
                onPressed: () => context.go('/profile'),
                icon: const Icon(Icons.account_circle_outlined),
              ),
            ],
          ),
          drawer: Drawer(
            child: ListView(
              padding: EdgeInsets.zero,
              children: [
                UserAccountsDrawerHeader(
                  decoration: const BoxDecoration(color: SafeRouteColors.primaryNavy),
                  accountName: Text(user?.name ?? 'SafeRoute Commuter'),
                  accountEmail: Text(user?.email ?? ''),
                  currentAccountPicture: const CircleAvatar(
                    backgroundColor: SafeRouteColors.safeTeal,
                    child: Icon(Icons.shield, color: Colors.white),
                  ),
                ),
                _DrawerLink('/', 'Safety Dashboard', Icons.dashboard_outlined, currentPath),
                _DrawerLink('/sos', 'Emergency SOS', Icons.sos, currentPath),
                _DrawerLink('/routes', 'Safe Route Navigation', Icons.alt_route, currentPath),
                _DrawerLink('/live-location', 'Live Location Sharing', Icons.share_location, currentPath),
                _DrawerLink('/mobility', 'Public Transport & Mobility', Icons.directions_transit, currentPath),
                _DrawerLink('/emergency-services', 'Nearby Emergency Services', Icons.local_hospital, currentPath),
                _DrawerLink('/reports', 'Community Safety Reports', Icons.report_problem_outlined, currentPath),
                _DrawerLink('/contacts', 'Trusted Contacts', Icons.group_outlined, currentPath),
                _DrawerLink('/journeys', 'Travel History & Check-ins', Icons.fact_check_outlined, currentPath),
                _DrawerLink('/notifications', 'Notifications & Alerts', Icons.notifications_outlined, currentPath),
                _DrawerLink('/profile', 'Profile & Verification', Icons.person_outline, currentPath),
                if (user?.isAdmin == true)
                  _DrawerLink('/admin', 'Admin Management', Icons.admin_panel_settings, currentPath),
              ],
            ),
          ),
          body: wide
              ? Row(
                  children: [
                    NavigationRail(
                      selectedIndex: selectedIdx >= 0 ? selectedIdx : null,
                      onDestinationSelected: (idx) =>
                          context.go(_primaryRoutes[idx].$1),
                      labelType: NavigationRailLabelType.all,
                      destinations: _primaryRoutes
                          .map(
                            (r) => NavigationRailDestination(
                              icon: Icon(r.$3),
                              label: Text(r.$2),
                            ),
                          )
                          .toList(),
                    ),
                    const VerticalDivider(width: 1),
                    Expanded(child: child),
                  ],
                )
              : child,
          bottomNavigationBar: wide
              ? null
              : NavigationBar(
                  selectedIndex: selectedIdx >= 0 ? selectedIdx : 0,
                  onDestinationSelected: (idx) =>
                      context.go(_primaryRoutes[idx].$1),
                  destinations: _primaryRoutes
                      .map(
                        (r) => NavigationDestination(
                          icon: Icon(r.$3),
                          label: r.$2,
                        ),
                      )
                      .toList(),
                ),
        );
      },
    );
  }
}

class _DrawerLink extends StatelessWidget {
  const _DrawerLink(this.path, this.label, this.icon, this.currentPath);

  final String path;
  final String label;
  final IconData icon;
  final String currentPath;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(icon),
      title: Text(label),
      selected: currentPath == path,
      onTap: () {
        Navigator.of(context).pop();
        context.go(path);
      },
    );
  }
}
