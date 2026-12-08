import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme.dart';
import '../view_models/sos_view_model.dart';

class SosScreen extends StatefulWidget {
  const SosScreen({super.key, required this.viewModel});

  final SosViewModel viewModel;

  @override
  State<SosScreen> createState() => _SosScreenState();
}

class _SosScreenState extends State<SosScreen> {
  final _messageCtrl = TextEditingController(
    text: 'EMERGENCY SOS: Please check on me at my current GPS coordinates.',
  );

  @override
  void initState() {
    super.initState();
    widget.viewModel.loadAlerts();
  }

  @override
  void dispose() {
    _messageCtrl.dispose();
    super.dispose();
  }

  Future<void> _launchHelpline(String number) async {
    final uri = Uri(scheme: 'tel', path: number);
    if (!await launchUrl(uri)) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Dial $number from your phone keypad.')),
        );
      }
    }
  }

  Future<void> _sendSmsFallback(String phone, String msg) async {
    final uri = Uri(
      scheme: 'sms',
      path: phone,
      queryParameters: {'body': msg},
    );
    if (!await launchUrl(uri)) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('SMS fallback ready for $phone')),
        );
      }
    }
  }

  Future<void> _confirmCancel(int alertId) async {
    final reasonCtrl = TextEditingController(text: 'False alarm — I am safe');
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Confirm False Alarm Cancellation'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Confirm that you are safe before cancelling the active SOS alert.',
            ),
            const SizedBox(height: 12),
            TextField(
              controller: reasonCtrl,
              decoration: const InputDecoration(labelText: 'Confirmation Note'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Keep Active'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Confirm Safe & Cancel'),
          ),
        ],
      ),
    );
    if (confirmed == true) {
      await widget.viewModel.cancelFalseAlarm(alertId, reasonCtrl.text.trim());
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        final active = vm.activeAlert;

        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 820),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Card(
                    color: active != null
                        ? const Color(0xFFFEF2F2)
                        : Colors.white,
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: Column(
                        children: [
                          Icon(
                            active != null
                                ? Icons.warning_rounded
                                : Icons.sos_rounded,
                            size: 56,
                            color: SafeRouteColors.sosCrimson,
                          ),
                          const SizedBox(height: 10),
                          Text(
                            active != null
                                ? 'SOS EMERGENCY ACTIVE'
                                : 'One-Tap Emergency SOS',
                            style: const TextStyle(
                              fontSize: 21,
                              fontWeight: FontWeight.w800,
                              color: SafeRouteColors.sosCrimson,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            active != null
                                ? 'GPS (${active.latitude.toStringAsFixed(4)}, ${active.longitude.toStringAsFixed(4)}) shared with ${active.notifiedContacts.length} trusted contact(s).'
                                : 'Instantly notifies your trusted contacts with live GPS coordinates and opens emergency helplines.',
                            textAlign: TextAlign.center,
                            style: const TextStyle(
                              color: SafeRouteColors.textMuted,
                            ),
                          ),
                          const SizedBox(height: 16),
                          if (active == null) ...[
                            TextField(
                              controller: _messageCtrl,
                              maxLines: 2,
                              decoration: const InputDecoration(
                                labelText: 'Emergency Message',
                              ),
                            ),
                            const SizedBox(height: 14),
                            SizedBox(
                              width: double.infinity,
                              height: 54,
                              child: ElevatedButton.icon(
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: SafeRouteColors.sosCrimson,
                                ),
                                onPressed: vm.isSending
                                    ? null
                                    : () => vm.triggerSos(
                                          message: _messageCtrl.text.trim(),
                                        ),
                                icon: const Icon(Icons.notifications_active),
                                label: Text(
                                  vm.isSending
                                      ? 'SENDING SOS...'
                                      : 'TRIGGER SOS ALERT NOW',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ),
                            ),
                          ] else ...[
                            Wrap(
                              spacing: 10,
                              runSpacing: 10,
                              alignment: WrapAlignment.center,
                              children: [
                                OutlinedButton.icon(
                                  onPressed: () => _confirmCancel(active.id),
                                  icon: const Icon(Icons.cancel_outlined),
                                  label: const Text('Cancel False Alarm'),
                                ),
                                if (active.notifiedContacts.isNotEmpty)
                                  ElevatedButton.icon(
                                    onPressed: () => _sendSmsFallback(
                                      active.notifiedContacts.first['phone']
                                              ?.toString() ??
                                          '',
                                      '${active.message} Location: https://maps.google.com/?q=${active.latitude},${active.longitude}',
                                    ),
                                    icon: const Icon(Icons.sms_outlined),
                                    label: const Text('SMS Fallback'),
                                  ),
                              ],
                            ),
                          ],
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Emergency Helplines (Quick Dial)',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 10),
                          Wrap(
                            spacing: 10,
                            runSpacing: 10,
                            children: [
                              _HelplineChip(
                                label: 'National Emergency 112',
                                onTap: () => _launchHelpline('112'),
                              ),
                              _HelplineChip(
                                label: 'Women Helpline 1091',
                                onTap: () => _launchHelpline('1091'),
                              ),
                              _HelplineChip(
                                label: 'Police 100',
                                onTap: () => _launchHelpline('100'),
                              ),
                              _HelplineChip(
                                label: 'Ambulance 108',
                                onTap: () => _launchHelpline('108'),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'SOS Alert History',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 8),
                          if (vm.alerts.isEmpty)
                            const Text(
                              'No SOS alerts triggered yet.',
                              style: TextStyle(color: SafeRouteColors.textMuted),
                            )
                          else
                            ...vm.alerts.map(
                              (a) => ListTile(
                                contentPadding: EdgeInsets.zero,
                                leading: Icon(
                                  a.status == 'active'
                                      ? Icons.crisis_alert
                                      : Icons.check_circle_outline,
                                  color: a.status == 'active'
                                      ? SafeRouteColors.sosCrimson
                                      : SafeRouteColors.textMuted,
                                ),
                                title: Text(a.message, maxLines: 1, overflow: TextOverflow.ellipsis),
                                subtitle: Text(
                                  '${a.address} • ${a.notifiedContacts.length} contacts notified',
                                ),
                                trailing: Chip(label: Text(a.status.toUpperCase())),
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

class _HelplineChip extends StatelessWidget {
  const _HelplineChip({required this.label, required this.onTap});

  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      avatar: const Icon(Icons.call, size: 16, color: SafeRouteColors.sosCrimson),
      label: Text(label, style: const TextStyle(fontWeight: FontWeight.w600)),
      onPressed: onTap,
    );
  }
}
