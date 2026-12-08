import 'package:flutter/material.dart';
import '../../../core/state_views.dart';
import '../../../core/theme.dart';
import '../view_models/admin_view_model.dart';

class AdminScreen extends StatefulWidget {
  const AdminScreen({super.key, required this.viewModel});

  final AdminViewModel viewModel;

  @override
  State<AdminScreen> createState() => _AdminScreenState();
}

class _AdminScreenState extends State<AdminScreen> {
  @override
  void initState() {
    super.initState();
    widget.viewModel.load();
  }

  Future<void> _addServiceDialog() async {
    final nameCtrl = TextEditingController();
    final addrCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    String type = 'assistance';

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) => AlertDialog(
          title: const Text('Add Emergency Service Hub'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: nameCtrl,
                decoration: const InputDecoration(labelText: 'Facility Name'),
              ),
              const SizedBox(height: 10),
              DropdownButtonFormField<String>(
                initialValue: type,
                decoration: const InputDecoration(labelText: 'Service Type'),
                items: const [
                  DropdownMenuItem(
                    value: 'police',
                    child: Text('Police Station'),
                  ),
                  DropdownMenuItem(value: 'hospital', child: Text('Hospital')),
                  DropdownMenuItem(value: 'pharmacy', child: Text('Pharmacy')),
                  DropdownMenuItem(
                    value: 'assistance',
                    child: Text('Assistance Centre'),
                  ),
                ],
                onChanged: (v) => setModalState(() => type = v ?? type),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: addrCtrl,
                decoration: const InputDecoration(labelText: 'Address'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: phoneCtrl,
                decoration: const InputDecoration(labelText: 'Helpline Phone'),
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
                if (nameCtrl.text.trim().isEmpty) return;
                await widget.viewModel.addEmergencyService(
                  name: nameCtrl.text.trim(),
                  type: type,
                  address: addrCtrl.text.trim(),
                  phone: phoneCtrl.text.trim(),
                );
                if (ctx.mounted) Navigator.pop(ctx);
              },
              child: const Text('Add Service'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        if (vm.isLoading) {
          return const SingleChildScrollView(
            padding: EdgeInsets.all(16),
            child: Center(
              child: SizedBox(
                width: 1040,
                child: SkeletonList(itemCount: 3, height: 110),
              ),
            ),
          );
        }
        if (vm.error != null) {
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: ErrorStateBanner(
                  message:
                      'Admin access required (admin@saferoute.app / AdminSafe@123). ${vm.error}',
                  onRetry: vm.load,
                ),
              ),
            ),
          );
        }

        final m = vm.metrics;
        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1040),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Single unified operational summary strip (avoids scattered metric cards)
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Wrap(
                        spacing: 24,
                        runSpacing: 14,
                        alignment: WrapAlignment.spaceBetween,
                        children: [
                          _OpsStat(
                            'Registered Users',
                            '${m['totalUsers'] ?? 0}',
                            Icons.people_outline,
                          ),
                          _OpsStat(
                            'Active SOS',
                            '${m['activeSos'] ?? 0}',
                            Icons.sos,
                            color: palette.sos,
                          ),
                          _OpsStat(
                            'Pending Reports',
                            '${m['pendingReports'] ?? 0}',
                            Icons.pending_actions_outlined,
                            color: palette.caution,
                          ),
                          _OpsStat(
                            'Verified Reports',
                            '${m['verifiedReports'] ?? 0}',
                            Icons.verified_outlined,
                            color: palette.safe,
                          ),
                          _OpsStat(
                            'Help Hubs',
                            '${m['emergencyServicesCount'] ?? 0}',
                            Icons.local_hospital_outlined,
                          ),
                        ],
                      ),
                    ),
                  ),
                  Align(
                    alignment: Alignment.centerRight,
                    child: ElevatedButton.icon(
                      onPressed: _addServiceDialog,
                      icon: const Icon(Icons.add_location_alt_outlined),
                      label: const Text('Add Emergency Service Hub'),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Community Safety Report Moderation',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const Divider(height: 20),
                          ...vm.reports.map(
                            (r) => ListTile(
                              contentPadding: EdgeInsets.zero,
                              title: Text(
                                '${r.title} (${r.status.toUpperCase()})',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              subtitle: Text(
                                '${r.locationName} • ${r.severity} • by ${r.reporterName}',
                                style: TextStyle(color: palette.mutedText),
                              ),
                              trailing: Wrap(
                                spacing: 8,
                                children: [
                                  if (r.status != 'verified')
                                    ElevatedButton(
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor:
                                            SafeRouteColors.safeGreen,
                                        foregroundColor: Colors.white,
                                      ),
                                      onPressed: () =>
                                          vm.moderateReport(r.id, 'verified'),
                                      child: const Text('Verify'),
                                    ),
                                  if (r.status != 'dismissed')
                                    OutlinedButton(
                                      onPressed: () =>
                                          vm.moderateReport(r.id, 'dismissed'),
                                      child: const Text('Dismiss'),
                                    ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Registered Users & Activity Monitor',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const Divider(height: 20),
                          ...vm.users.map(
                            (u) => ListTile(
                              contentPadding: EdgeInsets.zero,
                              leading: const Icon(Icons.person_outline),
                              title: Text('${u.name} (${u.role})'),
                              subtitle: Text(
                                '${u.email} • ${u.phone} • ${u.homeArea}',
                                style: TextStyle(color: palette.mutedText),
                              ),
                              trailing: Chip(
                                label: Text(
                                  u.phoneVerified ? 'Verified' : 'Unverified',
                                  style: const TextStyle(fontSize: 11),
                                ),
                              ),
                            ),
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

class _OpsStat extends StatelessWidget {
  const _OpsStat(this.label, this.value, this.icon, {this.color});

  final String label;
  final String value;
  final IconData icon;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    final fg = color ?? Theme.of(context).colorScheme.primary;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, color: fg, size: 22),
        const SizedBox(width: 10),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              value,
              style: tabularNumericStyle.copyWith(
                fontSize: 20,
                fontWeight: FontWeight.w800,
                color: fg,
              ),
            ),
            Text(
              label,
              style: TextStyle(fontSize: 12, color: palette.mutedText),
            ),
          ],
        ),
      ],
    );
  }
}
