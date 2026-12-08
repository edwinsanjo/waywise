import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/sort_bar.dart';
import '../../../core/theme.dart';
import '../view_models/emergency_services_view_model.dart';

class EmergencyServicesScreen extends StatefulWidget {
  const EmergencyServicesScreen({super.key, required this.viewModel});

  final EmergencyServicesViewModel viewModel;

  @override
  State<EmergencyServicesScreen> createState() =>
      _EmergencyServicesScreenState();
}

class _EmergencyServicesScreenState extends State<EmergencyServicesScreen> {
  static const _sortOptions = [
    SortOption(key: 'distance_km', label: 'Nearest Distance', defaultAscending: true),
    SortOption(key: 'eta_minutes', label: 'Fastest Reach', defaultAscending: true),
    SortOption(key: 'rating', label: 'Highest Rated', defaultAscending: false),
    SortOption(key: 'name', label: 'Name (A–Z)', defaultAscending: true),
  ];

  @override
  void initState() {
    super.initState();
    widget.viewModel.load();
  }

  IconData _typeIcon(String type) {
    switch (type) {
      case 'police':
        return Icons.local_police_outlined;
      case 'hospital':
        return Icons.local_hospital_outlined;
      case 'pharmacy':
        return Icons.local_pharmacy_outlined;
      default:
        return Icons.support_agent;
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
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      ('all', 'All Services'),
                      ('police', 'Police'),
                      ('hospital', 'Hospitals'),
                      ('pharmacy', 'Pharmacies'),
                      ('assistance', 'Safe Havens'),
                    ].map((t) {
                      return ChoiceChip(
                        label: Text(t.$2),
                        selected: vm.type == t.$1,
                        onSelected: (_) => vm.setType(t.$1),
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 10),
                  SortFilterBar(
                    label: 'Sort Services',
                    options: _sortOptions,
                    selectedKey: vm.sortBy,
                    ascending: vm.ascending,
                    onSortChanged: vm.setSort,
                    trailing: FilterChip(
                      label: const Text('Open Now'),
                      selected: vm.openOnly,
                      onSelected: vm.setOpenOnly,
                    ),
                  ),
                  const SizedBox(height: 12),
                  if (vm.isLoading)
                    const Center(child: Padding(
                      padding: EdgeInsets.all(24),
                      child: CircularProgressIndicator(),
                    ))
                  else
                    ...vm.services.map(
                      (svc) => Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              CircleAvatar(
                                backgroundColor: SafeRouteColors.sosCrimson
                                    .withValues(alpha: 0.1),
                                child: Icon(
                                  _typeIcon(svc.type),
                                  color: SafeRouteColors.sosCrimson,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      svc.name,
                                      style: const TextStyle(
                                        fontSize: 15,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                    const SizedBox(height: 3),
                                    Text(
                                      svc.address,
                                      style: const TextStyle(
                                        color: SafeRouteColors.textMuted,
                                        fontSize: 13,
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    Wrap(
                                      spacing: 8,
                                      runSpacing: 6,
                                      children: [
                                        Chip(
                                          label: Text(
                                            '${svc.distanceKm} km (${svc.etaMinutes} min)',
                                          ),
                                        ),
                                        Chip(label: Text('${svc.rating} ★')),
                                        if (svc.isOpen24h)
                                          const Chip(label: Text('24/7 Open')),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    Wrap(
                                      spacing: 8,
                                      children: [
                                        ElevatedButton.icon(
                                          onPressed: () => launchUrl(
                                            Uri(
                                              scheme: 'tel',
                                              path: svc.phone.split('/').first.trim(),
                                            ),
                                          ),
                                          icon: const Icon(Icons.call, size: 16),
                                          label: Text('Call ${svc.phone}'),
                                        ),
                                        OutlinedButton.icon(
                                          onPressed: () => launchUrl(
                                            Uri.parse(
                                              'https://www.google.com/maps/search/?api=1&query=${svc.latitude},${svc.longitude}',
                                            ),
                                          ),
                                          icon: const Icon(Icons.directions, size: 16),
                                          label: const Text('Directions'),
                                        ),
                                      ],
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
        );
      },
    );
  }
}
