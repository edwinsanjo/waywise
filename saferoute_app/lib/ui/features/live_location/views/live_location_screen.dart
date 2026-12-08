import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../core/safety_map_canvas.dart';
import '../../../core/state_views.dart';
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
    final palette = context.palette;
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
              constraints: const BoxConstraints(maxWidth: 920),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  SafetyMapCanvas(
                    routes: const [],
                    reports: const [],
                    services: const [],
                    userLat: active?.currentLat ?? 12.9742,
                    userLng: active?.currentLng ?? 77.6412,
                    height: 225,
                  ),
                  const SizedBox(height: 14),
                  if (vm.error != null) ...[
                    ErrorStateBanner(message: vm.error!, onRetry: vm.load),
                    const SizedBox(height: 12),
                  ],
                  if (vm.isLoading && vm.shares.isEmpty)
                    const SkeletonList(itemCount: 2, height: 120)
                  else if (active != null)
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(18),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Row(
                                  children: [
                                    Icon(Icons.sensors, color: palette.safe),
                                    const SizedBox(width: 8),
                                    Text(
                                      'Live Tracking Active',
                                      style: TextStyle(
                                        fontSize: 17,
                                        fontWeight: FontWeight.w800,
                                        color: palette.safe,
                                      ),
                                    ),
                                  ],
                                ),
                                Chip(label: Text(active.shareToken)),
                              ],
                            ),
                            const SizedBox(height: 10),
                            Text(
                              'Destination: ${active.destinationName}',
                              style: const TextStyle(fontWeight: FontWeight.w600),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Sharing with: ${active.sharedWith.isEmpty ? 'Trusted Contacts' : active.sharedWith.join(', ')}',
                              style: TextStyle(color: palette.mutedText),
                            ),
                            const SizedBox(height: 14),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(8),
                              child: LinearProgressIndicator(
                                value: active.progressPercent / 100.0,
                                minHeight: 10,
                                color: palette.safe,
                                backgroundColor: palette.subtleSurface,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Journey progress: ${active.progressPercent}%',
                              style: tabularNumericStyle.copyWith(
                                fontWeight: FontWeight.w600,
                                fontSize: 13,
                              ),
                            ),
                            const SizedBox(height: 14),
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
                                    foregroundColor: palette.sos,
                                    side: BorderSide(
                                      color: palette.sos.withValues(alpha: 0.4),
                                    ),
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
                        padding: const EdgeInsets.all(18),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            const Text(
                              'Start Live Location Sharing',
                              style: TextStyle(
                                fontSize: 17,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _destCtrl,
                              decoration: const InputDecoration(
                                labelText: 'Destination Name',
                                prefixIcon: Icon(Icons.flag_outlined),
                              ),
                            ),
                            const SizedBox(height: 14),
                            const Text(
                              'Sharing Duration',
                              style: TextStyle(fontWeight: FontWeight.w600),
                            ),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 8,
                              runSpacing: 8,
                              children: [15, 30, 60, 120].map((mins) {
                                return ChoiceChip(
                                  label: Text('$mins min'),
                                  selected: _durationMinutes == mins,
                                  onSelected: (_) =>
                                      setState(() => _durationMinutes = mins),
                                );
                              }).toList(),
                            ),
                            const SizedBox(height: 14),
                            const Text(
                              'Share With Trusted Contacts',
                              style: TextStyle(fontWeight: FontWeight.w600),
                            ),
                            const SizedBox(height: 8),
                            if (vm.contacts.isEmpty)
                              Text(
                                'No contacts added yet. Add contacts in Trusted Contacts.',
                                style: TextStyle(color: palette.mutedText),
                              )
                            else
                              Wrap(
                                spacing: 8,
                                runSpacing: 8,
                                children: vm.contacts.map((c) {
                                  final selected =
                                      _selectedContacts.contains(c.name);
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
                            const SizedBox(height: 16),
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
