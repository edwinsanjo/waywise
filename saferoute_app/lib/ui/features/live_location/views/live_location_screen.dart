import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../core/safety_map_canvas.dart';
import '../../../core/theme.dart';
import '../view_models/live_location_view_model.dart';

class LiveLocationScreen extends StatefulWidget {
  const LiveLocationScreen({super.key, required this.viewModel});

  final LiveLocationViewModel viewModel;

  @override
  State<LiveLocationScreen> createState() => _LiveLocationScreenState();
}

class _LiveLocationScreenState extends State<LiveLocationScreen> {
  final _destCtrl = TextEditingController(text: 'Tech Park Campus Gate 2');
  int _durationMinutes = 30;
  final Set<String> _selectedContacts = {};

  @override
  void initState() {
    super.initState();
    widget.viewModel.load();
  }

  @override
  void dispose() {
    _destCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        final active = vm.activeShare;
        if (_selectedContacts.isEmpty && vm.contacts.isNotEmpty) {
          for (final c in vm.contacts.where((c) => c.canViewLiveLocation)) {
            _selectedContacts.add(c.name);
          }
        }

        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 880),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  SafetyMapCanvas(
                    routes: const [],
                    reports: const [],
                    services: const [],
                    userLat: active?.currentLat ?? 12.9742,
                    userLng: active?.currentLng ?? 77.6412,
                    height: 210,
                  ),
                  const SizedBox(height: 14),
                  if (active != null)
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                const Text(
                                  'Live Tracking Active',
                                  style: TextStyle(
                                    fontSize: 17,
                                    fontWeight: FontWeight.w800,
                                    color: SafeRouteColors.safeTeal,
                                  ),
                                ),
                                Chip(label: Text(active.shareToken)),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text('Destination: ${active.destinationName}'),
                            Text(
                              'Sharing with: ${active.sharedWith.join(', ')}',
                              style: const TextStyle(color: SafeRouteColors.textMuted),
                            ),
                            const SizedBox(height: 12),
                            LinearProgressIndicator(
                              value: active.progressPercent / 100.0,
                              minHeight: 10,
                              borderRadius: BorderRadius.circular(8),
                              color: SafeRouteColors.safeTeal,
                            ),
                            const SizedBox(height: 6),
                            Text('Journey progress: ${active.progressPercent}%'),
                            const SizedBox(height: 12),
                            Wrap(
                              spacing: 10,
                              runSpacing: 10,
                              children: [
                                ElevatedButton.icon(
                                  onPressed: () => vm.advanceProgress(active),
                                  icon: const Icon(Icons.my_location),
                                  label: const Text('Update GPS Ping (+20%)'),
                                ),
                                OutlinedButton.icon(
                                  onPressed: () {
                                    Clipboard.setData(
                                      ClipboardData(text: active.shareToken),
                                    );
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(
                                        content: Text('Share code copied'),
                                      ),
                                    );
                                  },
                                  icon: const Icon(Icons.copy),
                                  label: const Text('Copy Share Code'),
                                ),
                                OutlinedButton.icon(
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: SafeRouteColors.sosCrimson,
                                  ),
                                  onPressed: () => vm.stopSharing(active.id),
                                  icon: const Icon(Icons.stop_circle_outlined),
                                  label: const Text('Stop Sharing'),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    )
                  else
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            const Text(
                              'Start Live Location Sharing',
                              style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _destCtrl,
                              decoration: const InputDecoration(
                                labelText: 'Destination Name',
                                prefixIcon: Icon(Icons.flag_outlined),
                              ),
                            ),
                            const SizedBox(height: 12),
                            const Text('Duration', style: TextStyle(fontWeight: FontWeight.w600)),
                            const SizedBox(height: 6),
                            Wrap(
                              spacing: 8,
                              children: [15, 30, 60, 120].map((mins) {
                                return ChoiceChip(
                                  label: Text('$mins min'),
                                  selected: _durationMinutes == mins,
                                  onSelected: (_) => setState(() => _durationMinutes = mins),
                                );
                              }).toList(),
                            ),
                            const SizedBox(height: 12),
                            const Text(
                              'Share With Trusted Contacts',
                              style: TextStyle(fontWeight: FontWeight.w600),
                            ),
                            const SizedBox(height: 6),
                            Wrap(
                              spacing: 8,
                              runSpacing: 8,
                              children: vm.contacts.map((c) {
                                final selected = _selectedContacts.contains(c.name);
                                return FilterChip(
                                  label: Text(c.name),
                                  selected: selected,
                                  onSelected: (val) {
                                    setState(() {
                                      if (val) {
                                        _selectedContacts.add(c.name);
                                      } else {
                                        _selectedContacts.remove(c.name);
                                      }
                                    });
                                  },
                                );
                              }).toList(),
                            ),
                            const SizedBox(height: 14),
                            ElevatedButton.icon(
                              onPressed: () => vm.startSharing(
                                durationMinutes: _durationMinutes,
                                destinationName: _destCtrl.text.trim(),
                                sharedWith: _selectedContacts.toList(),
                              ),
                              icon: const Icon(Icons.share_location),
                              label: const Text('Start Live Location Share'),
                            ),
                          ],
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
