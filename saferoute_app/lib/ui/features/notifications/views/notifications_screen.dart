import 'package:flutter/material.dart';
import '../../../core/state_views.dart';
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
    final palette = context.palette;
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final vm = widget.viewModel;
        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 900),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    alignment: WrapAlignment.spaceBetween,
                    crossAxisAlignment: WrapCrossAlignment.center,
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
                  const SizedBox(height: 14),
                  if (vm.isLoading)
                    const SkeletonList(itemCount: 3, height: 84)
                  else if (vm.notifications.isEmpty)
                    EmptyStateView(
                      icon: Icons.notifications_none,
                      title: 'No alerts match these filters',
                      message:
                          'Everything is caught up. Switch back to All alerts to review earlier safety notifications.',
                      actionLabel: 'Show All Alerts',
                      onAction: () {
                        vm.setUnreadOnly(false);
                        vm.setType('all');
                      },
                    )
                  else
                    ...vm.notifications.map(
                      (n) => Card(
                        color: n.isRead ? null : palette.safeContainer.withValues(alpha: 0.45),
                        child: ListTile(
                          leading: Stack(
                            clipBehavior: Clip.none,
                            children: [
                              Icon(
                                _iconForType(n.type),
                                color: n.type == 'sos'
                                    ? palette.sos
                                    : palette.safe,
                              ),
                              if (!n.isRead)
                                Positioned(
                                  right: -2,
                                  top: -2,
                                  child: Container(
                                    width: 8,
                                    height: 8,
                                    decoration: BoxDecoration(
                                      color: palette.sos,
                                      shape: BoxShape.circle,
                                    ),
                                  ),
                                ),
                            ],
                          ),
                          title: Text(
                            n.title,
                            style: TextStyle(
                              fontWeight:
                                  n.isRead ? FontWeight.w600 : FontWeight.w800,
                            ),
                          ),
                          subtitle: Text(
                            n.body,
                            style: TextStyle(color: palette.mutedText),
                          ),
                          trailing: n.isRead
                              ? Icon(
                                  Icons.done_all,
                                  size: 18,
                                  color: palette.safe,
                                )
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
