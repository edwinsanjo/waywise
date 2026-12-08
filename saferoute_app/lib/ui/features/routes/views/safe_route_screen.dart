import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/safety_map_canvas.dart';
import '../../../core/sort_bar.dart';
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
    SortOption(key: 'safety_score', label: 'Safety Score', defaultAscending: false),
    SortOption(key: 'duration_minutes', label: 'Fastest Time', defaultAscending: true),
    SortOption(key: 'distance_km', label: 'Shortest Distance', defaultAscending: true),
    SortOption(key: 'incident_count', label: 'Fewest Incidents', defaultAscending: true),
    SortOption(key: 'lighting_score', label: 'Street Lighting', defaultAscending: false),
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
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 960),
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
                            style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 12),
                          LayoutBuilder(
                            builder: (context, constraints) {
                              final wide = constraints.maxWidth > 620;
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
                              if (wide) {
                                return Row(
                                  children: [
                                    Expanded(child: originField),
                                    const SizedBox(width: 10),
                                    Expanded(child: destField),
                                    const SizedBox(width: 10),
                                    ElevatedButton.icon(
                                      onPressed: () => vm.loadRoutes(
                                        origin: _originCtrl.text.trim(),
                                        destination: _destCtrl.text.trim(),
                                      ),
                                      icon: const Icon(Icons.search),
                                      label: const Text('Find Routes'),
                                    ),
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
                                  ElevatedButton.icon(
                                    onPressed: () => vm.loadRoutes(
                                      origin: _originCtrl.text.trim(),
                                      destination: _destCtrl.text.trim(),
                                    ),
                                    icon: const Icon(Icons.search),
                                    label: const Text('Find Routes'),
                                  ),
                                ],
                              );
                            },
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  SafetyMapCanvas(
                    routes: vm.routes,
                    reports: vm.reports,
                    services: vm.services,
                    selectedRouteId: vm.selectedRouteId,
                    height: 220,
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
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: SafeRouteColors.cautionAmber.withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.info_outline, size: 18, color: SafeRouteColors.cautionAmber),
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
                  if (vm.isLoading)
                    const Center(child: Padding(
                      padding: EdgeInsets.all(24),
                      child: CircularProgressIndicator(),
                    ))
                  else
                    ...vm.routes.map((route) {
                      final selected = route.id == vm.selectedRouteId;
                      final badgeColor = route.safetyScore >= 85
                          ? SafeRouteColors.safeGreen
                          : route.safetyScore >= 70
                              ? SafeRouteColors.cautionAmber
                              : SafeRouteColors.sosCrimson;
                      return Card(
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                          side: BorderSide(
                            color: selected
                                ? SafeRouteColors.primaryNavy
                                : const Color(0xFFE3EAF3),
                            width: selected ? 2 : 1,
                          ),
                        ),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(16),
                          onTap: () => vm.selectRoute(route.id),
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                      decoration: BoxDecoration(
                                        color: badgeColor.withValues(alpha: 0.14),
                                        borderRadius: BorderRadius.circular(10),
                                      ),
                                      child: Text(
                                        'Safety ${route.safetyScore}/100',
                                        style: TextStyle(
                                          color: badgeColor,
                                          fontWeight: FontWeight.w800,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    if (route.isRecommended)
                                      const Chip(
                                        label: Text('Recommended', style: TextStyle(fontSize: 11)),
                                      ),
                                    const Spacer(),
                                    Text(
                                      '${route.durationMinutes} min • ${route.distanceKm} km',
                                      style: const TextStyle(fontWeight: FontWeight.w700),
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
                                const SizedBox(height: 4),
                                Text(
                                  'Lighting: ${route.lightingScore}% • Activity: ${route.crowdActivity} • Incidents: ${route.incidentCount}',
                                  style: const TextStyle(
                                    fontSize: 13,
                                    color: SafeRouteColors.textMuted,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(route.cautionNotes, style: const TextStyle(fontSize: 13)),
                                const SizedBox(height: 10),
                                Align(
                                  alignment: Alignment.centerRight,
                                  child: ElevatedButton.icon(
                                    onPressed: () async {
                                      final ok = await vm.startJourneyForRoute(route);
                                      if (ok && context.mounted) {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          SnackBar(
                                            content: Text(
                                              'Started tracked journey on ${route.routeName}',
                                            ),
                                            action: SnackBarAction(
                                              label: 'Check-ins',
                                              onPressed: () => context.go('/journeys'),
                                            ),
                                          ),
                                        );
                                      }
                                    },
                                    icon: const Icon(Icons.navigation_outlined, size: 18),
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
