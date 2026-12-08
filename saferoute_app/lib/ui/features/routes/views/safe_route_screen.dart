import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/safety_map_canvas.dart';
import '../../../core/sort_bar.dart';
import '../../../core/state_views.dart';
import '../../../core/theme.dart';
import '../view_models/safe_route_view_model.dart';

class SafeRouteScreen extends StatefulWidget {
  const SafeRouteScreen({super.key, required this.viewModel});

  final SafeRouteViewModel viewModel;

  @override
  State<SafeRouteScreen> createState() => _SafeRouteScreenState();
}

class _SafeRouteScreenState extends State<SafeRouteScreen> {
  final _originCtrl = TextEditingController(text: 'Indiranagar Metro Station');
  final _destCtrl = TextEditingController(text: 'Tech Park Campus Gate 2');

  static const _sortOptions = [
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
    SortOption(
      key: 'distance_km',
      label: 'Shortest Distance',
      defaultAscending: true,
    ),
    SortOption(
      key: 'incident_count',
      label: 'Fewest Incidents',
      defaultAscending: true,
    ),
    SortOption(
      key: 'lighting_score',
      label: 'Street Lighting',
      defaultAscending: false,
    ),
  ];

  @override
  void initState() {
    super.initState();
    widget.viewModel.loadRoutes();
  }

  @override
  void dispose() {
    _originCtrl.dispose();
    _destCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1020),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          const Text(
                            'Plan Safer Urban Route',
                            style: TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 12),
                          LayoutBuilder(
                            builder: (context, constraints) {
                              final wide = constraints.maxWidth > 640;
                              final originField = TextField(
                                controller: _originCtrl,
                                decoration: const InputDecoration(
                                  labelText: 'Starting Point',
                                  prefixIcon: Icon(Icons.trip_origin),
                                ),
                              );
                              final destField = TextField(
                                controller: _destCtrl,
                                decoration: const InputDecoration(
                                  labelText: 'Destination',
                                  prefixIcon: Icon(Icons.location_on),
                                ),
                              );
                              final findBtn = ElevatedButton.icon(
                                onPressed: () => vm.loadRoutes(
                                  origin: _originCtrl.text.trim(),
                                  destination: _destCtrl.text.trim(),
                                ),
                                icon: const Icon(Icons.search),
                                label: const Text('Compare Routes'),
                              );
                              if (wide) {
                                return Row(
                                  children: [
                                    Expanded(child: originField),
                                    const SizedBox(width: 10),
                                    Expanded(child: destField),
                                    const SizedBox(width: 10),
                                    findBtn,
                                  ],
                                );
                              }
                              return Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: [
                                  originField,
                                  const SizedBox(height: 10),
                                  destField,
                                  const SizedBox(height: 10),
                                  findBtn,
                                ],
                              );
                            },
                          ),
                        ],
                      ),
                    ),
                  ),
                  SafetyMapCanvas(
                    routes: vm.routes,
                    reports: vm.reports,
                    services: vm.services,
                    selectedRouteId: vm.selectedRouteId,
                    height: 235,
                  ),
                  const SizedBox(height: 12),
                  SortFilterBar(
                    label: 'Sort Routes',
                    options: _sortOptions,
                    selectedKey: vm.sortBy,
                    ascending: vm.ascending,
                    onSortChanged: (key, asc) => vm.changeSort(
                      key,
                      asc,
                      origin: _originCtrl.text.trim(),
                      destination: _destCtrl.text.trim(),
                    ),
                  ),
                  if (vm.disclaimer.isNotEmpty) ...[
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: palette.cautionContainer,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: palette.caution.withValues(alpha: 0.35),
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            Icons.info_outline,
                            size: 18,
                            color: palette.caution,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              vm.disclaimer,
                              style: const TextStyle(fontSize: 12),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                  const SizedBox(height: 12),
                  if (vm.error != null)
                    ErrorStateBanner(
                      message: vm.error!,
                      onRetry: () => vm.loadRoutes(
                        origin: _originCtrl.text.trim(),
                        destination: _destCtrl.text.trim(),
                      ),
                    )
                  else if (vm.isLoading)
                    const SkeletonList(itemCount: 3, height: 155)
                  else if (vm.routes.isEmpty)
                    EmptyStateView(
                      icon: Icons.alt_route,
                      title: 'No routes match those endpoints',
                      message:
                          'Try clearing filters or entering a nearby transit station.',
                      actionLabel: 'Reset Routes',
                      onAction: () {
                        _originCtrl.clear();
                        _destCtrl.clear();
                        vm.loadRoutes();
                      },
                    )
                  else
                    ...vm.routes.map((route) {
                      final selected = route.id == vm.selectedRouteId;
                      final badgeColor = route.safetyScore >= 85
                          ? palette.safe
                          : route.safetyScore >= 70
                              ? palette.caution
                              : palette.sos;
                      final badgeBg = route.safetyScore >= 85
                          ? palette.safeContainer
                          : route.safetyScore >= 70
                              ? palette.cautionContainer
                              : palette.sosContainer;

                      return Card(
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                          side: BorderSide(
                            color: selected ? badgeColor : palette.hairline,
                            width: selected ? 2 : 1,
                          ),
                        ),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(14),
                          onTap: () => vm.selectRoute(route.id),
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Wrap(
                                  spacing: 8,
                                  runSpacing: 8,
                                  crossAxisAlignment: WrapCrossAlignment.center,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 10,
                                        vertical: 6,
                                      ),
                                      decoration: BoxDecoration(
                                        color: badgeBg,
                                        borderRadius: BorderRadius.circular(10),
                                      ),
                                      child: Text(
                                        'Safety ${route.safetyScore}/100',
                                        style: tabularNumericStyle.copyWith(
                                          color: badgeColor,
                                          fontWeight: FontWeight.w800,
                                          fontSize: 12,
                                        ),
                                      ),
                                    ),
                                    if (route.isRecommended)
                                      Chip(
                                        avatar: Icon(
                                          Icons.verified_outlined,
                                          size: 14,
                                          color: palette.safe,
                                        ),
                                        label: const Text('Recommended'),
                                      ),
                                    Text(
                                      '${route.durationMinutes} min • ${route.distanceKm} km',
                                      style: tabularNumericStyle.copyWith(
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 10),
                                Text(
                                  route.routeName,
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  'Lighting ${route.lightingScore}% • Footfall: ${route.crowdActivity} • Incidents: ${route.incidentCount}',
                                  style: tabularNumericStyle.copyWith(
                                    fontSize: 13,
                                    color: palette.mutedText,
                                  ),
                                ),
                                const SizedBox(height: 10),
                                CorridorTelemetryStrip(
                                  waypoints: route.waypoints,
                                  accentColor: badgeColor,
                                ),
                                const SizedBox(height: 10),
                                Text(
                                  route.cautionNotes,
                                  style: const TextStyle(fontSize: 13),
                                ),
                                const SizedBox(height: 12),
                                Align(
                                  alignment: Alignment.centerRight,
                                  child: ElevatedButton.icon(
                                    onPressed: () async {
                                      final ok =
                                          await vm.startJourneyForRoute(route);
                                      if (ok && context.mounted) {
                                        ScaffoldMessenger.of(context)
                                            .showSnackBar(
                                          SnackBar(
                                            content: Text(
                                              'Started tracked journey on ${route.routeName}',
                                            ),
                                            action: SnackBarAction(
                                              label: 'Check-ins',
                                              onPressed: () =>
                                                  context.go('/journeys'),
                                            ),
                                          ),
                                        );
                                      }
                                    },
                                    icon: const Icon(
                                      Icons.navigation_outlined,
                                      size: 18,
                                    ),
                                    label: const Text('Start Safe Navigation'),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    }),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
