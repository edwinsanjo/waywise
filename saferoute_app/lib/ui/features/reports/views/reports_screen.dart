import 'package:flutter/material.dart';
import '../../../core/safety_map_canvas.dart';
import '../../../core/sort_bar.dart';
import '../../../core/state_views.dart';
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
    SortOption(
      key: 'created_at',
      label: 'Newest First',
      defaultAscending: false,
    ),
    SortOption(key: 'severity', label: 'Severity', defaultAscending: false),
    SortOption(
      key: 'upvotes',
      label: 'Most Confirmed',
      defaultAscending: false,
    ),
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
                  decoration:
                      const InputDecoration(labelText: 'Incident Title'),
                ),
                const SizedBox(height: 10),
                DropdownButtonFormField<String>(
                  initialValue: category,
                  decoration: const InputDecoration(labelText: 'Category'),
                  items: const [
                    DropdownMenuItem(
                      value: 'poor_lighting',
                      child: Text('Poor Lighting'),
                    ),
                    DropdownMenuItem(
                      value: 'harassment',
                      child: Text('Harassment'),
                    ),
                    DropdownMenuItem(
                      value: 'suspicious_activity',
                      child: Text('Suspicious Activity'),
                    ),
                    DropdownMenuItem(
                      value: 'road_hazard',
                      child: Text('Road Hazard'),
                    ),
                    DropdownMenuItem(
                      value: 'unsafe_area',
                      child: Text('Unsafe Area'),
                    ),
                  ],
                  onChanged: (v) =>
                      setModalState(() => category = v ?? category),
                ),
                const SizedBox(height: 10),
                DropdownButtonFormField<String>(
                  initialValue: severity,
                  decoration: const InputDecoration(labelText: 'Severity'),
                  items: const [
                    DropdownMenuItem(value: 'low', child: Text('Low')),
                    DropdownMenuItem(value: 'medium', child: Text('Medium')),
                    DropdownMenuItem(value: 'high', child: Text('High')),
                    DropdownMenuItem(
                      value: 'critical',
                      child: Text('Critical'),
                    ),
                  ],
                  onChanged: (v) =>
                      setModalState(() => severity = v ?? severity),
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
                  onChanged: (v) =>
                      setModalState(() => attachSamplePhoto = v ?? false),
                  title: const Text(
                    'Attach street photo evidence',
                    style: TextStyle(fontSize: 13),
                  ),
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
                if (titleCtrl.text.trim().isEmpty ||
                    descCtrl.text.trim().isEmpty) {
                  return;
                }
                await widget.viewModel.submitReport(
                  title: titleCtrl.text.trim(),
                  description: descCtrl.text.trim(),
                  category: category,
                  severity: severity,
                  locationName: locCtrl.text.trim(),
                  photoDataUrl: attachSamplePhoto
                      ? 'evidence://street_photo_attached.jpg'
                      : null,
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

  (Color fg, Color bg, IconData icon) _severityBadge(
    String sev,
    SafeRoutePalette palette,
  ) {
    switch (sev) {
      case 'critical':
      case 'high':
        return (palette.sos, palette.sosContainer, Icons.error_outline);
      case 'medium':
        return (
          palette.caution,
          palette.cautionContainer,
          Icons.warning_amber_rounded,
        );
      default:
        return (palette.safe, palette.safeContainer, Icons.info_outline);
    }
  }

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        return Scaffold(
          floatingActionButton: FloatingActionButton.extended(
            onPressed: _openCreateDialog,
            backgroundColor: Theme.of(context).colorScheme.primary,
            foregroundColor: Theme.of(context).colorScheme.onPrimary,
            icon: const Icon(Icons.add_alert),
            label: const Text('Report Incident'),
          ),
          body: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 88),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 980),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    SafetyMapCanvas(
                      routes: const [],
                      reports: vm.reports,
                      services: const [],
                      height: 205,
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
                      trailing: DropdownButtonHideUnderline(
                        child: DropdownButton<String>(
                          value: vm.status,
                          items: const [
                            DropdownMenuItem(
                              value: 'all',
                              child: Text('All Status'),
                            ),
                            DropdownMenuItem(
                              value: 'verified',
                              child: Text('Verified'),
                            ),
                            DropdownMenuItem(
                              value: 'pending',
                              child: Text('Pending'),
                            ),
                          ],
                          onChanged: (v) => vm.setStatus(v ?? 'all'),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    if (vm.isLoading)
                      const SkeletonList(itemCount: 3, height: 140)
                    else if (vm.reports.isEmpty)
                      EmptyStateView(
                        icon: Icons.campaign_outlined,
                        title: 'No safety reports match your filters',
                        message:
                            'Clear category or status filters to inspect community hazard reports.',
                        actionLabel: 'Reset Filters',
                        onAction: () {
                          vm.setCategory('all');
                          vm.setStatus('all');
                        },
                      )
                    else
                      ...vm.reports.map((r) {
                        final badge = _severityBadge(r.severity, palette);
                        return Card(
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 8,
                                        vertical: 5,
                                      ),
                                      decoration: BoxDecoration(
                                        color: badge.$2,
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                      child: Row(
                                        mainAxisSize: MainAxisSize.min,
                                        children: [
                                          Icon(
                                            badge.$3,
                                            size: 14,
                                            color: badge.$1,
                                          ),
                                          const SizedBox(width: 4),
                                          Text(
                                            r.severity.toUpperCase(),
                                            style: TextStyle(
                                              color: badge.$1,
                                              fontWeight: FontWeight.w800,
                                              fontSize: 11,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Chip(
                                      label: Text(
                                        r.status.toUpperCase(),
                                        style: const TextStyle(fontSize: 11),
                                      ),
                                    ),
                                    const Spacer(),
                                    Text(
                                      '${r.distanceKm} km away',
                                      style: tabularNumericStyle.copyWith(
                                        fontSize: 12,
                                        color: palette.mutedText,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 10),
                                Text(
                                  r.title,
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  '${r.locationName} • Reported by ${r.reporterName}',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: palette.mutedText,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(r.description),
                                const SizedBox(height: 10),
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    if (r.photoDataUrl != null)
                                      const Chip(
                                        avatar: Icon(
                                          Icons.photo_camera,
                                          size: 14,
                                        ),
                                        label: Text('Photo Evidence'),
                                      )
                                    else
                                      const SizedBox.shrink(),
                                    OutlinedButton.icon(
                                      onPressed: () => vm.upvote(r.id),
                                      icon: const Icon(
                                        Icons.thumb_up_alt_outlined,
                                        size: 16,
                                      ),
                                      label: Text(
                                        'Confirm (${r.upvotes})',
                                        style: tabularNumericStyle,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        );
                      }),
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
