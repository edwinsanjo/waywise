import 'package:flutter/material.dart';
import '../../../core/theme.dart';
import '../view_models/notifications_view_model.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key, required this.viewModel});

  final NotificationsViewModel viewModel;

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  @override
  void initState() {
    super.initState();
    widget.viewModel.load();
  }

  IconData _iconForType(String type) {
    switch (type) {
      case 'sos':
        return Icons.sos_rounded;
      case 'checkin_reminder':
        return Icons.alarm_outlined;
      case 'transport':
        return Icons.directions_transit_outlined;
      case 'community':
        return Icons.campaign_outlined;
      case 'journey':
        return Icons.route_outlined;
      default:
        return Icons.shield_outlined;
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
              constraints: const BoxConstraints(maxWidth: 880),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    alignment: WrapAlignment.spaceBetween,
                    children: [
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          ('all', 'All'),
                          ('sos', 'SOS'),
                          ('safety_alert', 'Safety'),
                          ('checkin_reminder', 'Check-ins'),
                          ('transport', 'Transit'),
                        ].map((t) {
                          return ChoiceChip(
                            label: Text(t.$2),
                            selected: vm.type == t.$1,
                            onSelected: (_) => vm.setType(t.$1),
                          );
                        }).toList(),
                      ),
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          FilterChip(
                            label: const Text('Unread Only'),
                            selected: vm.unreadOnly,
                            onSelected: vm.setUnreadOnly,
                          ),
                          const SizedBox(width: 8),
                          TextButton(
                            onPressed: vm.markAllRead,
                            child: const Text('Mark All Read'),
                          ),
                        ],
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  if (vm.isLoading)
                    const Center(child: Padding(
                      padding: EdgeInsets.all(24),
                      child: CircularProgressIndicator(),
                    ))
                  else if (vm.notifications.isEmpty)
                    const Card(
                      child: Padding(
                        padding: EdgeInsets.all(24),
                        child: Text('No notifications to display.'),
                      ),
                    )
                  else
                    ...vm.notifications.map(
                      (n) => Card(
                        color: n.isRead ? Colors.white : const Color(0xFFF0F7FF),
                        child: ListTile(
                          leading: Icon(
                            _iconForType(n.type),
                            color: n.type == 'sos'
                                ? SafeRouteColors.sosCrimson
                                : SafeRouteColors.primaryNavy,
                          ),
                          title: Text(
                            n.title,
                            style: TextStyle(
                              fontWeight: n.isRead ? FontWeight.w600 : FontWeight.w800,
                            ),
                          ),
                          subtitle: Text(n.body),
                          trailing: n.isRead
                              ? const Icon(Icons.done_all, size: 18, color: SafeRouteColors.safeTeal)
                              : TextButton(
                                  onPressed: () => vm.markRead(n.id),
                                  child: const Text('Mark Read'),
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
