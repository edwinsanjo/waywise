import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/safety_map_canvas.dart';
import '../../../core/theme.dart';
import '../view_models/dashboard_view_model.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key, required this.viewModel});

  final DashboardViewModel viewModel;

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  @override
  void initState() {
    super.initState();
    widget.viewModel.loadDashboard();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        if (vm.isLoading && vm.snapshot == null) {
          return const Center(child: CircularProgressIndicator());
        }
        if (vm.error != null && vm.snapshot == null) {
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.cloud_off, size: 48, color: SafeRouteColors.textMuted),
                  const SizedBox(height: 12),
                  Text('Could not reach SafeRoute backend:\n${vm.error}', textAlign: TextAlign.center),
                  const SizedBox(height: 12),
                  ElevatedButton.icon(
                    onPressed: vm.loadDashboard,
                    icon: const Icon(Icons.refresh),
                    label: const Text('Retry'),
                  ),
                ],
              ),
            ),
          );
        }

        final snap = vm.snapshot!;
        final loc = vm.currentLocation;
        final lat = loc?.latitude ?? 12.9742;
        final lng = loc?.longitude ?? 77.6412;

        return RefreshIndicator(
          onRefresh: vm.loadDashboard,
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1080),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Hero SOS & Current Location Card
                    Container(
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [SafeRouteColors.primaryNavy, Color(0xFF173D6A)],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Wrap(
                        spacing: 16,
                        runSpacing: 16,
                        alignment: WrapAlignment.spaceBetween,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          ConstrainedBox(
                            constraints: const BoxConstraints(maxWidth: 520),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Welcome back, ${snap.user.name.split(' ').first}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 20,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Row(
                                  children: [
                                    const Icon(Icons.location_on, size: 16, color: SafeRouteColors.safeTeal),
                                    const SizedBox(width: 4),
                                    Expanded(
                                      child: Text(
                                        '${snap.user.homeArea} • ${loc?.label ?? 'GPS Active'}',
                                        style: const TextStyle(color: Color(0xFFC9DBEE), fontSize: 13),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 12),
                                Wrap(
                                  spacing: 8,
                                  runSpacing: 8,
                                  children: [
                                    _StatusPill(
                                      icon: Icons.share_location,
                                      label: snap.activeShare != null
                                          ? 'Live Share Active (${snap.activeShare!.progressPercent}%)'
                                          : 'Live Share Off',
                                      color: snap.activeShare != null
                                          ? SafeRouteColors.safeTeal
                                          : Colors.white24,
                                    ),
                                    _StatusPill(
                                      icon: Icons.timer_outlined,
                                      label: snap.activeJourney != null
                                          ? 'Check-in Due: ${snap.activeJourney!.destination}'
                                          : 'No Active Journey',
                                      color: snap.activeJourney != null
                                          ? SafeRouteColors.cautionAmber
                                          : Colors.white24,
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          SizedBox(
                            width: 190,
                            height: 62,
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: SafeRouteColors.sosCrimson,
                                foregroundColor: Colors.white,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(16),
                                ),
                              ),
                              onPressed: () => context.go('/sos'),
                              icon: const Icon(Icons.sos, size: 28),
                              label: Text(
                                snap.activeSos != null ? 'SOS ACTIVE' : 'ONE-TAP SOS',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 15,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Quick Action Grid (All core & extended modules)
                    LayoutBuilder(
                      builder: (context, constraints) {
                        final cols = constraints.maxWidth > 760
                            ? 4
                            : constraints.maxWidth > 480
                                ? 2
                                : 2;
                        final actions = [
                          (
                            'Safe Route',
                            'Well-lit & sorted paths',
                            Icons.alt_route,
                            SafeRouteColors.safeTeal,
                            '/routes',
                          ),
                          (
                            'Live Location',
                            'Share GPS with contacts',
                            Icons.share_location,
                            const Color(0xFF2563EB),
                            '/live-location',
                          ),
                          (
                            'Urban Mobility',
                            'Metro, buses & cabs',
                            Icons.directions_transit,
                            const Color(0xFF7C3AED),
                            '/mobility',
                          ),
                          (
                            'Emergency Help',
                            'Police, hospitals & 24/7',
                            Icons.local_hospital,
                            SafeRouteColors.sosCrimson,
                            '/emergency-services',
                          ),
                          (
                            'Report Incident',
                            'Community safety map',
                            Icons.report_problem_outlined,
                            SafeRouteColors.cautionAmber,
                            '/reports',
                          ),
                          (
                            'Trusted Contacts',
                            'SOS & sharing permissions',
                            Icons.group_outlined,
                            const Color(0xFF0D9488),
                            '/contacts',
                          ),
                          (
                            'Travel Check-ins',
                            'History & arrival timer',
                            Icons.fact_check_outlined,
                            const Color(0xFF4F46E5),
                            '/journeys',
                          ),
                          (
                            snap.user.isAdmin ? 'Admin Console' : 'Alerts (${snap.unreadNotifications})',
                            snap.user.isAdmin ? 'Moderate reports & ops' : 'Safety & transit updates',
                            snap.user.isAdmin ? Icons.admin_panel_settings : Icons.notifications_active_outlined,
                            SafeRouteColors.primaryNavy,
                            snap.user.isAdmin ? '/admin' : '/notifications',
                          ),
                        ];

                        return GridView.builder(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          itemCount: actions.length,
                          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: cols,
                            crossAxisSpacing: 12,
                            mainAxisSpacing: 12,
                            childAspectRatio: constraints.maxWidth > 760 ? 1.7 : 1.55,
                          ),
                          itemBuilder: (context, idx) {
                            final item = actions[idx];
                            return InkWell(
                              borderRadius: BorderRadius.circular(16),
                              onTap: () => context.go(item.$5),
                              child: Card(
                                child: Padding(
                                  padding: const EdgeInsets.all(14),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Icon(item.$3, color: item.$4, size: 26),
                                      const Spacer(),
                                      Text(
                                        item.$1,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w700,
                                          fontSize: 14,
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        item.$2,
                                        style: const TextStyle(
                                          fontSize: 11,
                                          color: SafeRouteColors.textMuted,
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            );
                          },
                        );
                      },
                    ),
                    const SizedBox(height: 16),

                    // Urban Safety Map Overview
                    SafetyMapCanvas(
                      routes: const [],
                      reports: snap.verifiedAlerts,
                      services: snap.nearbyServices,
                      userLat: lat,
                      userLng: lng,
                      height: 200,
                    ),
                    const SizedBox(height: 16),

                    // Recent Activity + Nearby Emergency Services
                    LayoutBuilder(
                      builder: (context, constraints) {
                        final wide = constraints.maxWidth > 740;
                        final left = Card(
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text(
                                      'Recent Travel Activity',
                                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                                    ),
                                    TextButton(
                                      onPressed: () => context.go('/journeys'),
                                      child: const Text('See All'),
                                    ),
                                  ],
                                ),
                                ...snap.recentJourneys.map(
                                  (j) => ListTile(
                                    contentPadding: EdgeInsets.zero,
                                    leading: Icon(
                                      j.status == 'checked_in'
                                          ? Icons.verified_user
                                          : j.status == 'missed'
                                              ? Icons.warning_amber
                                              : Icons.directions_walk,
                                      color: j.status == 'checked_in'
                                          ? SafeRouteColors.safeGreen
                                          : j.status == 'missed'
                                              ? SafeRouteColors.sosCrimson
                                              : SafeRouteColors.safeTeal,
                                    ),
                                    title: Text('${j.origin} → ${j.destination}', maxLines: 1, overflow: TextOverflow.ellipsis),
                                    subtitle: Text('${j.transportMode} • Safety ${j.safetyScore}/100'),
                                    trailing: Chip(label: Text(j.status.toUpperCase(), style: const TextStyle(fontSize: 10))),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );

                        final right = Card(
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text(
                                      'Verified Safety Alerts',
                                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                                    ),
                                    TextButton(
                                      onPressed: () => context.go('/reports'),
                                      child: const Text('Community Map'),
                                    ),
                                  ],
                                ),
                                ...snap.verifiedAlerts.map(
                                  (rep) => ListTile(
                                    contentPadding: EdgeInsets.zero,
                                    leading: const Icon(Icons.report_gmailerrorred, color: SafeRouteColors.cautionAmber),
                                    title: Text(rep.title, maxLines: 1, overflow: TextOverflow.ellipsis),
                                    subtitle: Text('${rep.locationName} • ${rep.severity.toUpperCase()}'),
                                    trailing: Text('${rep.upvotes} ▲', style: const TextStyle(fontWeight: FontWeight.w700)),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );

                        if (wide) {
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(child: left),
                              const SizedBox(width: 12),
                              Expanded(child: right),
                            ],
                          );
                        }
                        return Column(
                          children: [
                            left,
                            const SizedBox(height: 12),
                            right,
                          ],
                        );
                      },
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _StatusPill extends StatelessWidget {
  const _StatusPill({
    required this.icon,
    required this.label,
    required this.color,
  });

  final IconData icon;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: Colors.white),
          const SizedBox(width: 6),
          Text(
            label,
            style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600),
          ),
        ],
      ),
    );
  }
}
