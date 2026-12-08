import 'package:flutter/material.dart';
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
          title: const Text('Add Emergency Service'),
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
                  DropdownMenuItem(value: 'police', child: Text('Police Station')),
                  DropdownMenuItem(value: 'hospital', child: Text('Hospital')),
                  DropdownMenuItem(value: 'pharmacy', child: Text('Pharmacy')),
                  DropdownMenuItem(value: 'assistance', child: Text('Assistance Centre')),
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
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        if (vm.isLoading) {
          return const Center(child: CircularProgressIndicator());
        }
        if (vm.error != null) {
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Text(
                'Admin access required.\nSign in with admin@saferoute.app / AdminSafe@123.\n(${vm.error})',
                textAlign: TextAlign.center,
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
                  Wrap(
                    spacing: 12,
                    runSpacing: 12,
                    children: [
                      _MetricCard('Registered Users', '${m['totalUsers'] ?? 0}', Icons.people),
                      _MetricCard('Active SOS Alerts', '${m['activeSos'] ?? 0}', Icons.sos, color: SafeRouteColors.sosCrimson),
                      _MetricCard('Pending Reports', '${m['pendingReports'] ?? 0}', Icons.pending_actions, color: SafeRouteColors.cautionAmber),
                      _MetricCard('Verified Reports', '${m['verifiedReports'] ?? 0}', Icons.verified, color: SafeRouteColors.safeGreen),
                      _MetricCard('Emergency Hubs', '${m['emergencyServicesCount'] ?? 0}', Icons.local_hospital),
                    ],
                  ),
                  const SizedBox(height: 14),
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
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 8),
                          ...vm.reports.map(
                            (r) => ListTile(
                              contentPadding: EdgeInsets.zero,
                              title: Text('${r.title} (${r.status.toUpperCase()})'),
                              subtitle: Text('${r.locationName} • ${r.severity} • by ${r.reporterName}'),
                              trailing: Wrap(
                                spacing: 6,
                                children: [
                                  if (r.status != 'verified')
                                    ElevatedButton(
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: SafeRouteColors.safeGreen,
                                      ),
                                      onPressed: () => vm.moderateReport(r.id, 'verified'),
                                      child: const Text('Verify'),
                                    ),
                                  if (r.status != 'dismissed')
                                    OutlinedButton(
                                      onPressed: () => vm.moderateReport(r.id, 'dismissed'),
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
                  const SizedBox(height: 12),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Registered Users & Activity Monitor',
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 8),
                          ...vm.users.map(
                            (u) => ListTile(
                              contentPadding: EdgeInsets.zero,
                              leading: const Icon(Icons.person_outline),
                              title: Text('${u.name} (${u.role})'),
                              subtitle: Text('${u.email} • ${u.phone} • ${u.homeArea}'),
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

class _MetricCard extends StatelessWidget {
  const _MetricCard(
    this.label,
    this.value,
    this.icon, {
    this.color = SafeRouteColors.primaryNavy,
  });

  final String label;
  final String value;
  final IconData icon;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 190,
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              Icon(icon, color: color, size: 28),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      value,
                      style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: color),
                    ),
                    Text(label, style: const TextStyle(fontSize: 12, color: SafeRouteColors.textMuted)),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
