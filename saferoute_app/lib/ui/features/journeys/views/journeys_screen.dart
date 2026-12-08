import 'package:flutter/material.dart';
import '../../../core/sort_bar.dart';
import '../../../core/theme.dart';
import '../view_models/journeys_view_model.dart';

class JourneysScreen extends StatefulWidget {
  const JourneysScreen({super.key, required this.viewModel});

  final JourneysViewModel viewModel;

  @override
  State<JourneysScreen> createState() => _JourneysScreenState();
}

class _JourneysScreenState extends State<JourneysScreen> {
  static const _sortOptions = [
    SortOption(key: 'started_at', label: 'Most Recent', defaultAscending: false),
    SortOption(key: 'status', label: 'Alert Status', defaultAscending: false),
    SortOption(key: 'safety_score', label: 'Safety Score', defaultAscending: false),
    SortOption(key: 'distance_km', label: 'Distance', defaultAscending: true),
  ];

  @override
  void initState() {
    super.initState();
    widget.viewModel.load();
  }

  Future<void> _startJourneyDialog() async {
    final originCtrl = TextEditingController(text: 'Indiranagar Metro Station');
    final destCtrl = TextEditingController(text: 'Home Apartment Gate');
    int expectedMins = 25;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) => AlertDialog(
          title: const Text('Start Safety Check-in Journey'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: originCtrl,
                decoration: const InputDecoration(labelText: 'Starting Point'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: destCtrl,
                decoration: const InputDecoration(labelText: 'Destination'),
              ),
              const SizedBox(height: 12),
              Text('Expected arrival in $expectedMins minutes'),
              Slider(
                value: expectedMins.toDouble(),
                min: 10,
                max: 90,
                divisions: 8,
                label: '$expectedMins min',
                onChanged: (v) => setModalState(() => expectedMins = v.round()),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                if (destCtrl.text.trim().isEmpty) return;
                await widget.viewModel.startJourney(
                  origin: originCtrl.text.trim(),
                  destination: destCtrl.text.trim(),
                  expectedMinutes: expectedMins,
                );
                if (ctx.mounted) Navigator.pop(ctx);
              },
              child: const Text('Start Tracking'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        return Scaffold(
          floatingActionButton: FloatingActionButton.extended(
            onPressed: _startJourneyDialog,
            backgroundColor: SafeRouteColors.primaryNavy,
            foregroundColor: Colors.white,
            icon: const Icon(Icons.add_road),
            label: const Text('New Journey'),
          ),
          body: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 88),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 920),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Wrap(
                      spacing: 8,
                      children: [
                        ('all', 'All Journeys'),
                        ('active', 'Active'),
                        ('checked_in', 'Checked In'),
                        ('missed', 'Missed Check-in'),
                      ].map((s) {
                        return ChoiceChip(
                          label: Text(s.$2),
                          selected: vm.status == s.$1,
                          onSelected: (_) => vm.setStatus(s.$1),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 10),
                    SortFilterBar(
                      label: 'Sort Journeys',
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
                    else
                      ...vm.journeys.map(
                        (j) => Card(
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Chip(
                                      backgroundColor: j.status == 'checked_in'
                                          ? SafeRouteColors.safeGreen.withValues(alpha: 0.14)
                                          : j.status == 'missed'
                                              ? SafeRouteColors.sosCrimson.withValues(alpha: 0.14)
                                              : SafeRouteColors.safeTeal.withValues(alpha: 0.14),
                                      label: Text(
                                        j.status.toUpperCase(),
                                        style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 11),
                                      ),
                                    ),
                                    const Spacer(),
                                    Text('${j.distanceKm} km • Safety ${j.safetyScore}/100'),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  '${j.origin} → ${j.destination}',
                                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  '${j.routeName} (${j.transportMode})',
                                  style: const TextStyle(color: SafeRouteColors.textMuted, fontSize: 13),
                                ),
                                if (j.status == 'active') ...[
                                  const SizedBox(height: 12),
                                  Wrap(
                                    spacing: 10,
                                    children: [
                                      ElevatedButton.icon(
                                        style: ElevatedButton.styleFrom(
                                          backgroundColor: SafeRouteColors.safeGreen,
                                        ),
                                        onPressed: () => vm.checkIn(j.id),
                                        icon: const Icon(Icons.check_circle_outline, size: 18),
                                        label: const Text('Confirm Safe Arrival'),
                                      ),
                                      OutlinedButton.icon(
                                        onPressed: () => vm.simulateMissed(j.id),
                                        icon: const Icon(Icons.notification_important_outlined, size: 18),
                                        label: const Text('Test Missed Check-in'),
                                      ),
                                    ],
                                  ),
                                ],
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
        );
      },
    );
  }
}
