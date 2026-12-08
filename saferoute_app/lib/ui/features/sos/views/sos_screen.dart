import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/state_views.dart';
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
    final palette = context.palette;
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        final active = vm.activeAlert;

        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 840),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (vm.error != null) ...[
                    ErrorStateBanner(
                      message: vm.error!,
                      onRetry: vm.loadAlerts,
                    ),
                    const SizedBox(height: 12),
                  ],
                  Card(
                    color: active != null ? palette.sosContainer : null,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                      side: BorderSide(
                        color: active != null ? palette.sos : palette.hairline,
                        width: active != null ? 1.8 : 1,
                      ),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(22),
                      child: Column(
                        children: [
                          Container(
                            width: 68,
                            height: 68,
                            decoration: BoxDecoration(
                              color: palette.sosContainer,
                              shape: BoxShape.circle,
                              border: Border.all(
                                color: palette.sos.withValues(alpha: 0.4),
                              ),
                            ),
                            child: Icon(
                              active != null
                                  ? Icons.warning_rounded
                                  : Icons.sos_rounded,
                              size: 36,
                              color: palette.sos,
                            ),
                          ),
                          const SizedBox(height: 12),
                          Text(
                            active != null
                                ? 'SOS Emergency Active'
                                : 'One-Tap Emergency SOS',
                            style: TextStyle(
                              fontSize: 21,
                              fontWeight: FontWeight.w800,
                              color: palette.sos,
                            ),
                          ),
                          const SizedBox(height: 6),
                          ConstrainedBox(
                            constraints: const BoxConstraints(maxWidth: 520),
                            child: Text(
                              active != null
                                  ? 'Live GPS (${active.latitude.toStringAsFixed(4)}, ${active.longitude.toStringAsFixed(4)}) sent to ${active.notifiedContacts.length} trusted contact(s).'
                                  : 'Sends your live GPS coordinates and alert message to all SOS-enabled trusted contacts and provides instant helpline access.',
                              textAlign: TextAlign.center,
                              style: tabularNumericStyle.copyWith(
                                color: palette.mutedText,
                                fontSize: 13,
                              ),
                            ),
                          ),
                          const SizedBox(height: 18),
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
                                  foregroundColor: Colors.white,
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
                                    label: const Text('Open SMS Fallback'),
                                  ),
                              ],
                            ),
                          ],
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
                            'Emergency Helplines (Quick Dial)',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 12),
                          Wrap(
                            spacing: 10,
                            runSpacing: 10,
                            children: [
                              _HelplineButton(
                                label: 'National Emergency 112',
                                onTap: () => _launchHelpline('112'),
                              ),
                              _HelplineButton(
                                label: 'Women Helpline 1091',
                                onTap: () => _launchHelpline('1091'),
                              ),
                              _HelplineButton(
                                label: 'Police 100',
                                onTap: () => _launchHelpline('100'),
                              ),
                              _HelplineButton(
                                label: 'Ambulance 108',
                                onTap: () => _launchHelpline('108'),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                  if (vm.isLoading)
                    const SkeletonList(itemCount: 2, height: 84)
                  else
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
                              Text(
                                'No SOS alerts have been triggered on this account.',
                                style: TextStyle(color: palette.mutedText),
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
                                        ? palette.sos
                                        : palette.safe,
                                  ),
                                  title: Text(
                                    a.message,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                  subtitle: Text(
                                    '${a.address} • ${a.notifiedContacts.length} contact(s) notified',
                                    style: TextStyle(color: palette.mutedText),
                                  ),
                                  trailing: Chip(
                                    label: Text(a.status.toUpperCase()),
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

class _HelplineButton extends StatelessWidget {
  const _HelplineButton({required this.label, required this.onTap});

  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return OutlinedButton.icon(
      onPressed: onTap,
      icon: Icon(Icons.call, size: 17, color: palette.sos),
      label: Text(label),
    );
  }
}
