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
  late final ThemeController _themeController;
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
    _themeController = ThemeController();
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
            themeController: _themeController,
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
    return ListenableBuilder(
      listenable: _themeController,
      builder: (context, _) {
        return MaterialApp.router(
          title: 'SafeRoute – Personal Safety & Smart Urban Mobility',
          debugShowCheckedModeBanner: false,
          themeMode: _themeController.mode,
          theme: buildSafeRouteTheme(brightness: Brightness.light),
          darkTheme: buildSafeRouteTheme(brightness: Brightness.dark),
          routerConfig: _router,
        );
      },
    );
  }
}

class _SafeRouteShell extends StatelessWidget {
  const _SafeRouteShell({
    required this.authViewModel,
    required this.themeController,
    required this.currentPath,
    required this.child,
  });

  final AuthViewModel authViewModel;
  final ThemeController themeController;
  final String currentPath;
  final Widget child;

  static const _primaryRoutes = [
    ('/', 'Home', Icons.shield_outlined, Icons.shield),
    ('/routes', 'Routes', Icons.alt_route, Icons.alt_route),
    ('/sos', 'SOS', Icons.sos_outlined, Icons.sos),
    ('/mobility', 'Transit', Icons.directions_transit_outlined, Icons.directions_transit),
    ('/reports', 'Reports', Icons.campaign_outlined, Icons.campaign),
  ];

  String _pageTitle(String path) {
    const titles = {
      '/': 'SafeRoute',
      '/routes': 'Safe Route Navigation',
      '/sos': 'Emergency SOS',
      '/mobility': 'Urban Mobility & Transit',
      '/reports': 'Community Safety Reports',
      '/live-location': 'Live Location Sharing',
      '/emergency-services': 'Emergency Help Hubs',
      '/contacts': 'Trusted Contacts',
      '/journeys': 'Travel Check-ins',
      '/notifications': 'Safety Alerts',
      '/profile': 'Account & Verification',
      '/admin': 'Safety Operations Console',
    };
    return titles[path] ?? 'SafeRoute';
  }

  @override
  Widget build(BuildContext context) {
    final user = authViewModel.user;
    final palette = context.palette;
    final selectedIdx = _primaryRoutes.indexWhere((r) => r.$1 == currentPath);

    return LayoutBuilder(
      builder: (context, constraints) {
        final wide = constraints.maxWidth >= 860;

        return Scaffold(
          appBar: AppBar(
            title: Row(
              children: [
                Container(
                  width: 30,
                  height: 30,
                  decoration: BoxDecoration(
                    color: palette.safe.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: palette.safe),
                  ),
                  child: Icon(Icons.shield, size: 17, color: palette.safe),
                ),
                const SizedBox(width: 10),
                Flexible(
                  child: Text(
                    _pageTitle(currentPath),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
            actions: [
              IconButton(
                tooltip: themeController.isDark
                    ? 'Switch to Daylight Atlas theme'
                    : 'Switch to Night Commute theme',
                onPressed: themeController.toggle,
                icon: Icon(
                  themeController.isDark
                      ? Icons.light_mode_outlined
                      : Icons.dark_mode_outlined,
                ),
              ),
              IconButton(
                tooltip: 'Live Location Sharing',
                onPressed: () => context.go('/live-location'),
                icon: const Icon(Icons.share_location_outlined),
              ),
              IconButton(
                tooltip: 'Safety Alerts',
                onPressed: () => context.go('/notifications'),
                icon: const Icon(Icons.notifications_outlined),
              ),
              IconButton(
                tooltip: 'Account & Profile',
                onPressed: () => context.go('/profile'),
                icon: const Icon(Icons.account_circle_outlined),
              ),
              const SizedBox(width: 4),
            ],
          ),
          drawer: Drawer(
            child: ListView(
              padding: EdgeInsets.zero,
              children: [
                UserAccountsDrawerHeader(
                  decoration: BoxDecoration(color: palette.railBackground),
                  accountName: Text(user?.name ?? 'SafeRoute Commuter'),
                  accountEmail: Text(user?.email ?? ''),
                  currentAccountPicture: CircleAvatar(
                    backgroundColor: palette.safe,
                    child: const Icon(Icons.shield, color: Colors.white),
                  ),
                ),
                _DrawerLink('/', 'Safety Dashboard', Icons.shield_outlined, currentPath),
                _DrawerLink('/sos', 'Emergency SOS', Icons.sos, currentPath),
                _DrawerLink('/routes', 'Safe Route Navigation', Icons.alt_route, currentPath),
                _DrawerLink('/live-location', 'Live Location Sharing', Icons.share_location, currentPath),
                _DrawerLink('/mobility', 'Urban Mobility & Transit', Icons.directions_transit, currentPath),
                _DrawerLink('/emergency-services', 'Emergency Help Hubs', Icons.local_hospital_outlined, currentPath),
                _DrawerLink('/reports', 'Community Safety Reports', Icons.campaign_outlined, currentPath),
                const Divider(),
                _DrawerLink('/contacts', 'Trusted Contacts', Icons.group_outlined, currentPath),
                _DrawerLink('/journeys', 'Travel History & Check-ins', Icons.fact_check_outlined, currentPath),
                _DrawerLink('/notifications', 'Notifications & Alerts', Icons.notifications_outlined, currentPath),
                _DrawerLink('/profile', 'Account & Verification', Icons.person_outline, currentPath),
                if (user?.isAdmin == true)
                  _DrawerLink('/admin', 'Safety Operations Console', Icons.admin_panel_settings_outlined, currentPath),
              ],
            ),
          ),
          body: wide
              ? Row(
                  children: [
                    SizedBox(
                      width: 224,
                      child: Material(
                        color: palette.railBackground,
                        child: Semantics(
                          container: true,
                          explicitChildNodes: true,
                          child: Column(
                            children: [
                          const SizedBox(height: 12),
                          Expanded(
                            child: ListView(
                              padding: const EdgeInsets.symmetric(horizontal: 10),
                              children: [
                                ..._primaryRoutes.map(
                                  (r) => _RailItem(
                                    path: r.$1,
                                    label: r.$2,
                                    icon: currentPath == r.$1 ? r.$4 : r.$3,
                                    selected: currentPath == r.$1,
                                    isSos: r.$1 == '/sos',
                                    palette: palette,
                                  ),
                                ),
                                const Padding(
                                  padding: EdgeInsets.symmetric(vertical: 10),
                                  child: Divider(color: Colors.white12),
                                ),
                                _RailItem(
                                  path: '/live-location',
                                  label: 'Live Location',
                                  icon: Icons.share_location_outlined,
                                  selected: currentPath == '/live-location',
                                  palette: palette,
                                ),
                                _RailItem(
                                  path: '/emergency-services',
                                  label: 'Help Hubs',
                                  icon: Icons.local_hospital_outlined,
                                  selected: currentPath == '/emergency-services',
                                  palette: palette,
                                ),
                                _RailItem(
                                  path: '/contacts',
                                  label: 'Trusted Contacts',
                                  icon: Icons.group_outlined,
                                  selected: currentPath == '/contacts',
                                  palette: palette,
                                ),
                                _RailItem(
                                  path: '/journeys',
                                  label: 'Check-ins',
                                  icon: Icons.fact_check_outlined,
                                  selected: currentPath == '/journeys',
                                  palette: palette,
                                ),
                                _RailItem(
                                  path: '/notifications',
                                  label: 'Alerts',
                                  icon: Icons.notifications_outlined,
                                  selected: currentPath == '/notifications',
                                  palette: palette,
                                ),
                                if (user?.isAdmin == true)
                                  _RailItem(
                                    path: '/admin',
                                    label: 'Admin Ops',
                                    icon: Icons.admin_panel_settings_outlined,
                                    selected: currentPath == '/admin',
                                    palette: palette,
                                  ),
                              ],
                            ),
                          ),
                          Padding(
                            padding: const EdgeInsets.all(12),
                            child: InkWell(
                              borderRadius: BorderRadius.circular(10),
                              onTap: () => context.go('/profile'),
                              child: Container(
                                padding: const EdgeInsets.all(10),
                                decoration: BoxDecoration(
                                  color: Colors.white.withValues(alpha: 0.06),
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: Row(
                                  children: [
                                    CircleAvatar(
                                      radius: 16,
                                      backgroundColor: palette.safe,
                                      child: Text(
                                        (user?.name.isNotEmpty ?? false)
                                            ? user!.name[0].toUpperCase()
                                            : 'U',
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontWeight: FontWeight.w700,
                                          fontSize: 13,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 10),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            user?.name ?? 'Commuter',
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                            style: const TextStyle(
                                              color: Colors.white,
                                              fontSize: 12,
                                              fontWeight: FontWeight.w700,
                                            ),
                                          ),
                                          Text(
                                            user?.role.toUpperCase() ?? 'USER',
                                            style: const TextStyle(
                                              color: Color(0xFF94A3B8),
                                              fontSize: 10,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                      ),
                    ),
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
                          selectedIcon: Icon(r.$4),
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

class _RailItem extends StatelessWidget {
  const _RailItem({
    required this.path,
    required this.label,
    required this.icon,
    required this.selected,
    required this.palette,
    this.isSos = false,
  });

  final String path;
  final String label;
  final IconData icon;
  final bool selected;
  final SafeRoutePalette palette;
  final bool isSos;

  @override
  Widget build(BuildContext context) {
    final bg = selected
        ? (isSos
            ? SafeRouteColors.sosCrimson.withValues(alpha: 0.24)
            : palette.safe.withValues(alpha: 0.22))
        : Colors.transparent;
    final fg = selected
        ? Colors.white
        : (isSos ? const Color(0xFFFCA5A5) : const Color(0xFFCBD5E1));

    return Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: Semantics(
        button: true,
        selected: selected,
        label: label,
        child: InkWell(
          borderRadius: BorderRadius.circular(10),
          onTap: () => context.go(path),
          child: Container(
            height: 44,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              color: bg,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Row(
              children: [
                Icon(icon, size: 19, color: fg),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    label,
                    style: TextStyle(
                      color: fg,
                      fontSize: 13,
                      fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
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
