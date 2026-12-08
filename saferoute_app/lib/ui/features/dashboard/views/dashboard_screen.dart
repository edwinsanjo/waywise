import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/safety_map_canvas.dart';
import '../../../core/state_views.dart';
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
    final palette = context.palette;
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        if (vm.isLoading && vm.snapshot == null) {
          return const SingleChildScrollView(
            padding: EdgeInsets.all(16),
            child: Center(
              child: SizedBox(
                width: 1080,
                child: SkeletonList(itemCount: 4, height: 120),
              ),
            ),
          );
        }
        if (vm.error != null && vm.snapshot == null) {
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: ErrorStateBanner(
                  message: 'Could not reach SafeRoute backend: ${vm.error}',
                  onRetry: vm.loadDashboard,
                ),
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
                constraints: const BoxConstraints(maxWidth: 1120),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Primary Safety Command Surface
                    Container(
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        color: palette.railBackground,
                        borderRadius: BorderRadius.circular(18),
                      ),
                      child: Wrap(
                        spacing: 18,
                        runSpacing: 16,
                        alignment: WrapAlignment.spaceBetween,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          ConstrainedBox(
                            constraints: const BoxConstraints(maxWidth: 580),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Good transit, ${snap.user.name.split(' ').first}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 22,
                                    fontWeight: FontWeight.w800,
                                    letterSpacing: -0.3,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Row(
                                  children: [
                                    Icon(
                                      Icons.my_location,
                                      size: 15,
                                      color: palette.safe,
                                    ),
                                    const SizedBox(width: 6),
                                    Expanded(
                                      child: Text(
                                        loc != null &&
                                                loc.label != snap.user.homeArea
                                            ? '${snap.user.homeArea} • ${loc.label}'
                                            : snap.user.homeArea,
                                        style: const TextStyle(
                                          color: Color(0xFFC2D2E4),
                                          fontSize: 13,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 14),
                                Wrap(
                                  spacing: 8,
                                  runSpacing: 8,
                                  children: [
                                    _CommandStatusPill(
                                      icon: Icons.share_location,
                                      label: snap.activeShare != null
                                          ? 'Live Share ${snap.activeShare!.progressPercent}%'
                                          : 'Live Share Off',
                                      color: snap.activeShare != null
                                          ? SafeRouteColors.safeTeal
                                          : Colors.white12,
                                      onTap: () => context.go('/live-location'),
                                    ),
                                    _CommandStatusPill(
                                      icon: Icons.fact_check_outlined,
                                      label: snap.activeJourney != null
                                          ? 'Check-in: ${snap.activeJourney!.destination}'
                                          : 'No Active Check-in',
                                      color: snap.activeJourney != null
                                          ? SafeRouteColors.cautionAmber
                                          : Colors.white12,
                                      onTap: () => context.go('/journeys'),
                                    ),
                                    _CommandStatusPill(
                                      icon: Icons.notifications_outlined,
                                      label: '${snap.unreadNotifications} Unread Alerts',
                                      color: snap.unreadNotifications > 0
                                          ? const Color(0xFF1D4ED8)
                                          : Colors.white12,
                                      onTap: () => context.go('/notifications'),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          Wrap(
                            spacing: 10,
                            runSpacing: 10,
                            children: [
                              SizedBox(
                                height: 54,
                                child: OutlinedButton.icon(
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: Colors.white,
                                    side: const BorderSide(color: Colors.white24),
                                  ),
                                  onPressed: () => context.go('/routes'),
                                  icon: const Icon(Icons.alt_route),
                                  label: const Text('Plan Safe Route'),
                                ),
                              ),
                              SizedBox(
                                height: 54,
                                child: ElevatedButton.icon(
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: SafeRouteColors.sosCrimson,
                                    foregroundColor: Colors.white,
                                    padding: const EdgeInsets.symmetric(horizontal: 20),
                                  ),
                                  onPressed: () => context.go('/sos'),
                                  icon: const Icon(Icons.sos, size: 24),
                                  label: Text(
                                    snap.activeSos != null ? 'SOS ACTIVE' : 'ONE-TAP SOS',
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w800,
                                      letterSpacing: 0.3,
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Tonal Tool Strip (replaces generic 8-card clutter)
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          _QuickToolPill(
                            icon: Icons.alt_route,
                            label: 'Safe Routes',
                            onTap: () => context.go('/routes'),
                          ),
                          _QuickToolPill(
                            icon: Icons.share_location,
                            label: 'Live Location',
                            onTap: () => context.go('/live-location'),
                          ),
                          _QuickToolPill(
                            icon: Icons.directions_transit_outlined,
                            label: 'Urban Mobility',
                            onTap: () => context.go('/mobility'),
                          ),
                          _QuickToolPill(
                            icon: Icons.local_hospital_outlined,
                            label: 'Help Hubs',
                            onTap: () => context.go('/emergency-services'),
                          ),
                          _QuickToolPill(
                            icon: Icons.campaign_outlined,
                            label: 'Report Hazard',
                            onTap: () => context.go('/reports'),
                          ),
                          _QuickToolPill(
                            icon: Icons.group_outlined,
                            label: 'Trusted Contacts',
                            onTap: () => context.go('/contacts'),
                          ),
                          _QuickToolPill(
                            icon: Icons.fact_check_outlined,
                            label: 'Check-ins',
                            onTap: () => context.go('/journeys'),
                          ),
                          if (snap.user.isAdmin)
                            _QuickToolPill(
                              icon: Icons.admin_panel_settings_outlined,
                              label: 'Admin Ops',
                              onTap: () => context.go('/admin'),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Interactive Safety Map + Nearby Help Hubs
                    LayoutBuilder(
                      builder: (context, constraints) {
                        final wide = constraints.maxWidth >= 820;
                        final mapWidget = SafetyMapCanvas(
                          routes: const [],
                          reports: snap.verifiedAlerts,
                          services: snap.nearbyServices,
                          userLat: lat,
                          userLng: lng,
                          height: wide ? 268 : 210,
                        );
                        final servicesPanel = Card(
                          margin: EdgeInsets.zero,
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text(
                                      'Nearest Help Hubs',
                                      style: TextStyle(
                                        fontSize: 15,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                    TextButton(
                                      onPressed: () =>
                                          context.go('/emergency-services'),
                                      child: const Text('All Hubs'),
                                    ),
                                  ],
                                ),
                                const Divider(),
                                if (snap.nearbyServices.isEmpty)
                                  const Padding(
                                    padding: EdgeInsets.symmetric(vertical: 16),
                                    child: Text('No nearby services found.'),
                                  )
                                else
                                  ...snap.nearbyServices.map(
                                    (s) => ListTile(
                                      contentPadding: EdgeInsets.zero,
                                      dense: true,
                                      leading: Icon(
                                        s.type == 'police'
                                            ? Icons.local_police_outlined
                                            : s.type == 'hospital'
                                                ? Icons.local_hospital_outlined
                                                : Icons.support_agent,
                                        color: palette.sos,
                                      ),
                                      title: Text(
                                        s.name,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w600,
                                          fontSize: 13,
                                        ),
                                      ),
                                      subtitle: Text(
                                        s.phone,
                                        style: tabularNumericStyle.copyWith(
                                          fontSize: 12,
                                          color: palette.mutedText,
                                        ),
                                      ),
                                      trailing: Text(
                                        '${s.distanceKm} km',
                                        style: tabularNumericStyle.copyWith(
                                          fontWeight: FontWeight.w700,
                                          fontSize: 12,
                                        ),
                                      ),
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
                              Expanded(flex: 6, child: mapWidget),
                              const SizedBox(width: 14),
                              Expanded(flex: 4, child: servicesPanel),
                            ],
                          );
                        }
                        return Column(
                          children: [
                            mapWidget,
                            const SizedBox(height: 12),
                            servicesPanel,
                          ],
                        );
                      },
                    ),
                    const SizedBox(height: 14),

                    // Travel Activity + Verified Community Alerts
                    LayoutBuilder(
                      builder: (context, constraints) {
                        final wide = constraints.maxWidth >= 760;
                        final left = Card(
                          margin: EdgeInsets.zero,
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text(
                                      'Recent Travel Activity',
                                      style: TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                    TextButton(
                                      onPressed: () => context.go('/journeys'),
                                      child: const Text('History'),
                                    ),
                                  ],
                                ),
                                const Divider(),
                                if (snap.recentJourneys.isEmpty)
                                  const Padding(
                                    padding: EdgeInsets.symmetric(vertical: 12),
                                    child: Text('No recent journeys recorded.'),
                                  )
                                else
                                  ...snap.recentJourneys.map(
                                    (j) => ListTile(
                                      contentPadding: EdgeInsets.zero,
                                      leading: Icon(
                                        j.status == 'checked_in'
                                            ? Icons.verified_user
                                            : j.status == 'missed'
                                                ? Icons.warning_amber_rounded
                                                : Icons.directions_walk,
                                        color: j.status == 'checked_in'
                                            ? palette.safe
                                            : j.status == 'missed'
                                                ? palette.sos
                                                : palette.caution,
                                      ),
                                      title: Text(
                                        '${j.origin} → ${j.destination}',
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w600,
                                          fontSize: 14,
                                        ),
                                      ),
                                      subtitle: Text(
                                        '${j.transportMode} • Safety ${j.safetyScore}/100',
                                        style: tabularNumericStyle.copyWith(
                                          fontSize: 12,
                                          color: palette.mutedText,
                                        ),
                                      ),
                                      trailing: Chip(
                                        label: Text(
                                          j.status.toUpperCase(),
                                          style: const TextStyle(fontSize: 10),
                                        ),
                                      ),
                                    ),
                                  ),
                              ],
                            ),
                          ),
                        );

                        final right = Card(
                          margin: EdgeInsets.zero,
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text(
                                      'Verified Safety Alerts',
                                      style: TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                    TextButton(
                                      onPressed: () => context.go('/reports'),
                                      child: const Text('All Reports'),
                                    ),
                                  ],
                                ),
                                const Divider(),
                                if (snap.verifiedAlerts.isEmpty)
                                  const Padding(
                                    padding: EdgeInsets.symmetric(vertical: 12),
                                    child: Text('No verified alerts nearby.'),
                                  )
                                else
                                  ...snap.verifiedAlerts.map(
                                    (rep) => ListTile(
                                      contentPadding: EdgeInsets.zero,
                                      leading: Icon(
                                        Icons.report_gmailerrorred,
                                        color: palette.caution,
                                      ),
                                      title: Text(
                                        rep.title,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w600,
                                          fontSize: 14,
                                        ),
                                      ),
                                      subtitle: Text(
                                        '${rep.locationName} • ${rep.severity.toUpperCase()}',
                                        style: TextStyle(
                                          fontSize: 12,
                                          color: palette.mutedText,
                                        ),
                                      ),
                                      trailing: Text(
                                        '${rep.upvotes} ▲',
                                        style: tabularNumericStyle.copyWith(
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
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
                              const SizedBox(width: 14),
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

class _CommandStatusPill extends StatelessWidget {
  const _CommandStatusPill({
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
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
              style: const TextStyle(
                color: Colors.white,
                fontSize: 12,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _QuickToolPill extends StatelessWidget {
  const _QuickToolPill({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: OutlinedButton.icon(
        style: OutlinedButton.styleFrom(
          backgroundColor: Theme.of(context).cardTheme.color,
          minimumSize: const Size(48, 44),
          padding: const EdgeInsets.symmetric(horizontal: 14),
        ),
        onPressed: onTap,
        icon: Icon(icon, size: 17, color: palette.safe),
        label: Text(label, style: const TextStyle(fontSize: 13)),
      ),
    );
  }
}
