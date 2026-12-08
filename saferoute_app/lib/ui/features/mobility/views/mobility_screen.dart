import 'package:flutter/material.dart';
import '../../../core/sort_bar.dart';
import '../../../core/theme.dart';
import '../view_models/mobility_view_model.dart';

class MobilityScreen extends StatefulWidget {
  const MobilityScreen({super.key, required this.viewModel});

  final MobilityViewModel viewModel;

  @override
  State<MobilityScreen> createState() => _MobilityScreenState();
}

class _MobilityScreenState extends State<MobilityScreen> {
  final _searchCtrl = TextEditingController();

  static const _sortOptions = [
    SortOption(key: 'eta_minutes', label: 'Soonest Arrival', defaultAscending: true),
    SortOption(key: 'fare_estimate', label: 'Lowest Fare', defaultAscending: true),
    SortOption(key: 'distance_km', label: 'Nearest Stop', defaultAscending: true),
    SortOption(key: 'safety_rating', label: 'Safety Rating', defaultAscending: false),
  ];

  @override
  void initState() {
    super.initState();
    widget.viewModel.load();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  IconData _modeIcon(String mode) {
    switch (mode) {
      case 'metro':
        return Icons.subway_outlined;
      case 'bus':
        return Icons.directions_bus_outlined;
      case 'auto':
        return Icons.electric_rickshaw_outlined;
      default:
        return Icons.local_taxi_outlined;
    }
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
                  TextField(
                    controller: _searchCtrl,
                    decoration: InputDecoration(
                      labelText: 'Search bus route, metro station, or stop',
                      prefixIcon: const Icon(Icons.search),
                      suffixIcon: IconButton(
                        icon: const Icon(Icons.arrow_forward),
                        onPressed: () => vm.setSearch(_searchCtrl.text.trim()),
                      ),
                    ),
                    onSubmitted: (v) => vm.setSearch(v.trim()),
                  ),
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      ('all', 'All Modes'),
                      ('metro', 'Metro'),
                      ('bus', 'Bus'),
                      ('auto', 'Auto'),
                      ('taxi', 'Verified Cab'),
                    ].map((m) {
                      return ChoiceChip(
                        label: Text(m.$2),
                        selected: vm.mode == m.$1,
                        onSelected: (_) => vm.setMode(m.$1),
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 10),
                  SortFilterBar(
                    label: 'Sort Transport',
                    options: _sortOptions,
                    selectedKey: vm.sortBy,
                    ascending: vm.ascending,
                    onSortChanged: vm.setSort,
                  ),
                  const SizedBox(height: 12),
                  if (vm.isLoading)
                    const Center(child: Padding(
                      padding: EdgeInsets.all(24),
                      child: CircularProgressIndicator(),
                    ))
                  else if (vm.options.isEmpty)
                    const Card(
                      child: Padding(
                        padding: EdgeInsets.all(24),
                        child: Text('No transport options match your filters.'),
                      ),
                    )
                  else
                    ...vm.options.map(
                      (opt) => Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  CircleAvatar(
                                    backgroundColor:
                                        SafeRouteColors.primaryNavy.withValues(alpha: 0.1),
                                    child: Icon(
                                      _modeIcon(opt.mode),
                                      color: SafeRouteColors.primaryNavy,
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          opt.name,
                                          style: const TextStyle(
                                            fontSize: 16,
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                        Text(
                                          '${opt.lineOrRoute} • ${opt.stopName}',
                                          style: const TextStyle(
                                            fontSize: 13,
                                            color: SafeRouteColors.textMuted,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.end,
                                    children: [
                                      Text(
                                        '₹${opt.fareEstimate.toStringAsFixed(0)}',
                                        style: const TextStyle(
                                          fontSize: 17,
                                          fontWeight: FontWeight.w800,
                                          color: SafeRouteColors.primaryNavy,
                                        ),
                                      ),
                                      Text(
                                        'ETA ${opt.etaMinutes} min',
                                        style: const TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.w600,
                                          color: SafeRouteColors.safeTeal,
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                              const SizedBox(height: 10),
                              Wrap(
                                spacing: 8,
                                runSpacing: 6,
                                children: [
                                  Chip(label: Text('${opt.distanceKm} km away')),
                                  Chip(label: Text('Safety ${opt.safetyRating} ★')),
                                  Chip(label: Text('Hours: ${opt.operatingHours}')),
                                  ...opt.nextArrivals.map(
                                    (a) => Chip(
                                      backgroundColor:
                                          SafeRouteColors.safeTeal.withValues(alpha: 0.12),
                                      label: Text('Next: $a'),
                                    ),
                                  ),
                                ],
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
        );
      },
    );
  }
}
