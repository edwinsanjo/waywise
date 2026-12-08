import 'package:flutter/material.dart';
import '../../../core/safety_map_canvas.dart';
import '../../../core/sort_bar.dart';
import '../../../core/theme.dart';
import '../view_models/reports_view_model.dart';

class ReportsScreen extends StatefulWidget {
  const ReportsScreen({super.key, required this.viewModel});

  final ReportsViewModel viewModel;

  @override
  State<ReportsScreen> createState() => _ReportsScreenState();
}

class _ReportsScreenState extends State<ReportsScreen> {
  static const _sortOptions = [
    SortOption(key: 'created_at', label: 'Newest First', defaultAscending: false),
    SortOption(key: 'severity', label: 'Severity', defaultAscending: false),
    SortOption(key: 'upvotes', label: 'Most Confirmed', defaultAscending: false),
    SortOption(key: 'distance', label: 'Nearest', defaultAscending: true),
  ];

  @override
  void initState() {
    super.initState();
    widget.viewModel.load();
  }

  Future<void> _openCreateDialog() async {
    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    final locCtrl = TextEditingController(text: 'Indiranagar 100ft Rd');
    String category = 'poor_lighting';
    String severity = 'high';
    bool attachSamplePhoto = false;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) => AlertDialog(
          title: const Text('Report Safety Incident'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: titleCtrl,
                  decoration: const InputDecoration(labelText: 'Incident Title'),
                ),
                const SizedBox(height: 10),
                DropdownButtonFormField<String>(
                  initialValue: category,
                  decoration: const InputDecoration(labelText: 'Category'),
                  items: const [
                    DropdownMenuItem(value: 'poor_lighting', child: Text('Poor Lighting')),
                    DropdownMenuItem(value: 'harassment', child: Text('Harassment')),
                    DropdownMenuItem(value: 'suspicious_activity', child: Text('Suspicious Activity')),
                    DropdownMenuItem(value: 'road_hazard', child: Text('Road Hazard')),
                    DropdownMenuItem(value: 'unsafe_area', child: Text('Unsafe Area')),
                  ],
                  onChanged: (v) => setModalState(() => category = v ?? category),
                ),
                const SizedBox(height: 10),
                DropdownButtonFormField<String>(
                  initialValue: severity,
                  decoration: const InputDecoration(labelText: 'Severity'),
                  items: const [
                    DropdownMenuItem(value: 'low', child: Text('Low')),
                    DropdownMenuItem(value: 'medium', child: Text('Medium')),
                    DropdownMenuItem(value: 'high', child: Text('High')),
                    DropdownMenuItem(value: 'critical', child: Text('Critical')),
                  ],
                  onChanged: (v) => setModalState(() => severity = v ?? severity),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: locCtrl,
                  decoration: const InputDecoration(labelText: 'Location Name'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: descCtrl,
                  maxLines: 3,
                  decoration: const InputDecoration(labelText: 'Description'),
                ),
                const SizedBox(height: 8),
                CheckboxListTile(
                  contentPadding: EdgeInsets.zero,
                  value: attachSamplePhoto,
                  onChanged: (v) => setModalState(() => attachSamplePhoto = v ?? false),
                  title: const Text('Attach street photo evidence', style: TextStyle(fontSize: 13)),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                if (titleCtrl.text.trim().isEmpty || descCtrl.text.trim().isEmpty) {
                  return;
                }
                await widget.viewModel.submitReport(
                  title: titleCtrl.text.trim(),
                  description: descCtrl.text.trim(),
                  category: category,
                  severity: severity,
                  locationName: locCtrl.text.trim(),
                  photoDataUrl: attachSamplePhoto ? 'evidence://street_photo_attached.jpg' : null,
                );
                if (ctx.mounted) Navigator.pop(ctx);
              },
              child: const Text('Submit Report'),
            ),
          ],
        ),
      ),
    );
  }

  Color _severityColor(String sev) {
    switch (sev) {
      case 'critical':
      case 'high':
        return SafeRouteColors.sosCrimson;
      case 'medium':
        return SafeRouteColors.cautionAmber;
      default:
        return SafeRouteColors.safeTeal;
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        return Scaffold(
          floatingActionButton: FloatingActionButton.extended(
            onPressed: _openCreateDialog,
            backgroundColor: SafeRouteColors.primaryNavy,
            foregroundColor: Colors.white,
            icon: const Icon(Icons.add_alert),
            label: const Text('Report Incident'),
          ),
          body: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 88),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 960),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    SafetyMapCanvas(
                      routes: const [],
                      reports: vm.reports,
                      services: const [],
                      height: 190,
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        ('all', 'All Categories'),
                        ('poor_lighting', 'Lighting'),
                        ('harassment', 'Harassment'),
                        ('suspicious_activity', 'Suspicious'),
                        ('road_hazard', 'Road Hazard'),
                      ].map((c) {
                        return ChoiceChip(
                          label: Text(c.$2),
                          selected: vm.category == c.$1,
                          onSelected: (_) => vm.setCategory(c.$1),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 10),
                    SortFilterBar(
                      label: 'Sort Reports',
                      options: _sortOptions,
                      selectedKey: vm.sortBy,
                      ascending: vm.ascending,
                      onSortChanged: vm.setSort,
                      trailing: DropdownButton<String>(
                        value: vm.status,
                        underline: const SizedBox.shrink(),
                        items: const [
                          DropdownMenuItem(value: 'all', child: Text('All Status')),
                          DropdownMenuItem(value: 'verified', child: Text('Verified')),
                          DropdownMenuItem(value: 'pending', child: Text('Pending')),
                        ],
                        onChanged: (v) => vm.setStatus(v ?? 'all'),
                      ),
                    ),
                    const SizedBox(height: 12),
                    if (vm.isLoading)
                      const Center(child: Padding(
                        padding: EdgeInsets.all(24),
                        child: CircularProgressIndicator(),
                      ))
                    else
                      ...vm.reports.map(
                        (r) => Card(
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                      decoration: BoxDecoration(
                                        color: _severityColor(r.severity).withValues(alpha: 0.12),
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                      child: Text(
                                        r.severity.toUpperCase(),
                                        style: TextStyle(
                                          color: _severityColor(r.severity),
                                          fontWeight: FontWeight.w800,
                                          fontSize: 11,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Chip(label: Text(r.status.toUpperCase(), style: const TextStyle(fontSize: 11))),
                                    const Spacer(),
                                    Text('${r.distanceKm} km away', style: const TextStyle(fontSize: 12, color: SafeRouteColors.textMuted)),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  r.title,
                                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  '${r.locationName} • Reported by ${r.reporterName}',
                                  style: const TextStyle(fontSize: 12, color: SafeRouteColors.textMuted),
                                ),
                                const SizedBox(height: 6),
                                Text(r.description),
                                const SizedBox(height: 10),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    if (r.photoDataUrl != null)
                                      const Chip(
                                        avatar: Icon(Icons.photo_camera, size: 14),
                                        label: Text('Photo Evidence'),
                                      )
                                    else
                                      const SizedBox.shrink(),
                                    OutlinedButton.icon(
                                      onPressed: () => vm.upvote(r.id),
                                      icon: const Icon(Icons.thumb_up_alt_outlined, size: 16),
                                      label: Text('Confirm (${r.upvotes})'),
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
          ),
        );
      },
    );
  }
}
