import 'package:flutter/material.dart';
import '../../../core/sort_bar.dart';
import '../../../core/state_views.dart';
import '../../../core/theme.dart';
import '../view_models/contacts_view_model.dart';

class ContactsScreen extends StatefulWidget {
  const ContactsScreen({super.key, required this.viewModel});

  final ContactsViewModel viewModel;

  @override
  State<ContactsScreen> createState() => _ContactsScreenState();
}

class _ContactsScreenState extends State<ContactsScreen> {
  static const _sortOptions = [
    SortOption(
      key: 'is_primary_emergency',
      label: 'Primary Contacts',
      defaultAscending: false,
    ),
    SortOption(key: 'name', label: 'Name (A–Z)', defaultAscending: true),
  ];

  @override
  void initState() {
    super.initState();
    widget.viewModel.load();
  }

  Future<void> _addDialog() async {
    final nameCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    final relCtrl = TextEditingController(text: 'Family');
    bool isPrimary = true;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) => AlertDialog(
          title: const Text('Add Trusted Contact'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: nameCtrl,
                decoration: const InputDecoration(labelText: 'Contact Name'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: phoneCtrl,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(labelText: 'Phone Number'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: relCtrl,
                decoration: const InputDecoration(labelText: 'Relationship'),
              ),
              CheckboxListTile(
                contentPadding: EdgeInsets.zero,
                value: isPrimary,
                onChanged: (v) => setModalState(() => isPrimary = v ?? true),
                title: const Text('Primary Emergency Contact'),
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
                if (nameCtrl.text.trim().isEmpty ||
                    phoneCtrl.text.trim().isEmpty) {
                  return;
                }
                await widget.viewModel.addContact(
                  name: nameCtrl.text.trim(),
                  phone: phoneCtrl.text.trim(),
                  relationship: relCtrl.text.trim(),
                  isPrimary: isPrimary,
                );
                if (ctx.mounted) Navigator.pop(ctx);
              },
              child: const Text('Save Contact'),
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
        return Scaffold(
          floatingActionButton: FloatingActionButton.extended(
            onPressed: _addDialog,
            backgroundColor: Theme.of(context).colorScheme.primary,
            foregroundColor: Theme.of(context).colorScheme.onPrimary,
            icon: const Icon(Icons.person_add_alt_1),
            label: const Text('Add Contact'),
          ),
          body: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 88),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 900),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    SortFilterBar(
                      label: 'Sort Contacts',
                      options: _sortOptions,
                      selectedKey: vm.sortBy,
                      ascending: vm.ascending,
                      onSortChanged: vm.setSort,
                    ),
                    const SizedBox(height: 14),
                    if (vm.isLoading)
                      const SkeletonList(itemCount: 3, height: 112)
                    else if (vm.contacts.isEmpty)
                      EmptyStateView(
                        icon: Icons.group_outlined,
                        title: 'No trusted contacts added yet',
                        message:
                            'Add at least one emergency contact so one-tap SOS and live location sharing can alert someone you trust.',
                        actionLabel: 'Add First Contact',
                        onAction: _addDialog,
                      )
                    else
                      ...vm.contacts.map(
                        (c) => Card(
                          child: Padding(
                            padding: const EdgeInsets.all(14),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    CircleAvatar(
                                      backgroundColor: c.isPrimaryEmergency
                                          ? palette.sosContainer
                                          : palette.subtleSurface,
                                      child: Icon(
                                        c.isPrimaryEmergency
                                            ? Icons.star
                                            : Icons.person_outline,
                                        color: c.isPrimaryEmergency
                                            ? palette.sos
                                            : Theme.of(context)
                                                .colorScheme
                                                .primary,
                                      ),
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            c.name,
                                            style: const TextStyle(
                                              fontSize: 16,
                                              fontWeight: FontWeight.w700,
                                            ),
                                          ),
                                          Text(
                                            '${c.relationship} • ${c.phone}',
                                            style: tabularNumericStyle.copyWith(
                                              color: palette.mutedText,
                                              fontSize: 13,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    IconButton(
                                      tooltip: 'Remove contact',
                                      onPressed: () => vm.deleteContact(c.id),
                                      icon: Icon(
                                        Icons.delete_outline,
                                        color: palette.sos,
                                      ),
                                    ),
                                  ],
                                ),
                                const Divider(height: 18),
                                Wrap(
                                  spacing: 8,
                                  runSpacing: 6,
                                  children: [
                                    FilterChip(
                                      label: const Text('Primary SOS'),
                                      selected: c.isPrimaryEmergency,
                                      onSelected: (v) => vm.togglePermissions(
                                        c,
                                        isPrimary: v,
                                      ),
                                    ),
                                    FilterChip(
                                      label: const Text('Notify on SOS'),
                                      selected: c.notifyOnSos,
                                      onSelected: (v) => vm.togglePermissions(
                                        c,
                                        notifySos: v,
                                      ),
                                    ),
                                    FilterChip(
                                      label: const Text('View Live Location'),
                                      selected: c.canViewLiveLocation,
                                      onSelected: (v) => vm.togglePermissions(
                                        c,
                                        canViewLive: v,
                                      ),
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
