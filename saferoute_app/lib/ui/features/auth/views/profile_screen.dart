import 'package:flutter/material.dart';
import '../../../core/theme.dart';
import '../view_models/auth_view_model.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key, required this.authViewModel});

  final AuthViewModel authViewModel;

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  late final TextEditingController _nameCtrl;
  late final TextEditingController _phoneCtrl;
  late final TextEditingController _homeAreaCtrl;
  late final TextEditingController _noteCtrl;

  @override
  void initState() {
    super.initState();
    final u = widget.authViewModel.user!;
    _nameCtrl = TextEditingController(text: u.name);
    _phoneCtrl = TextEditingController(text: u.phone);
    _homeAreaCtrl = TextEditingController(text: u.homeArea);
    _noteCtrl = TextEditingController(text: u.emergencyNote);
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _homeAreaCtrl.dispose();
    _noteCtrl.dispose();
    super.dispose();
  }

  Future<void> _verifyChannel(String channel) async {
    final codeCtrl = TextEditingController();
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text('Verify ${channel == 'phone' ? 'Phone' : 'Email'}'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Enter the 6-digit verification code.',
            ),
            const SizedBox(height: 10),
            TextField(
              controller: codeCtrl,
              decoration:
                  const InputDecoration(labelText: 'Verification Code'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () async {
              final res = await widget.authViewModel
                  .verifyContact(channel, codeCtrl.text.trim());
              if (ctx.mounted) Navigator.pop(ctx, res);
            },
            child: const Text('Verify'),
          ),
        ],
      ),
    );
    if (ok == true && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('${channel.toUpperCase()} verified!')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final palette = context.palette;
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 720),
          child: ListenableBuilder(
            listenable: widget.authViewModel,
            builder: (context, _) {
              final vm = widget.authViewModel;
              final user = vm.user;
              if (user == null) return const SizedBox.shrink();

              return Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              CircleAvatar(
                                radius: 28,
                                backgroundColor: palette.safe,
                                child: Text(
                                  user.name.isNotEmpty
                                      ? user.name[0].toUpperCase()
                                      : 'U',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 22,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 14),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      user.name,
                                      style: const TextStyle(
                                        fontSize: 19,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                    const SizedBox(height: 2),
                                    Text(
                                      '${user.email} • ${user.role.toUpperCase()}',
                                      style: TextStyle(
                                        color: palette.mutedText,
                                        fontSize: 13,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),
                          Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            crossAxisAlignment: WrapCrossAlignment.center,
                            children: [
                              Chip(
                                avatar: Icon(
                                  user.emailVerified
                                      ? Icons.verified
                                      : Icons.pending_outlined,
                                  size: 16,
                                  color: user.emailVerified
                                      ? palette.safe
                                      : palette.caution,
                                ),
                                label: Text(
                                  user.emailVerified
                                      ? 'Email Verified'
                                      : 'Email Unverified',
                                ),
                              ),
                              if (!user.emailVerified)
                                OutlinedButton(
                                  onPressed: () => _verifyChannel('email'),
                                  child: const Text('Verify Email'),
                                ),
                              Chip(
                                avatar: Icon(
                                  user.phoneVerified
                                      ? Icons.verified
                                      : Icons.pending_outlined,
                                  size: 16,
                                  color: user.phoneVerified
                                      ? palette.safe
                                      : palette.caution,
                                ),
                                label: Text(
                                  user.phoneVerified
                                      ? 'Phone Verified'
                                      : 'Phone Unverified',
                                ),
                              ),
                              if (!user.phoneVerified)
                                OutlinedButton(
                                  onPressed: () => _verifyChannel('phone'),
                                  child: const Text('Verify Phone'),
                                ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          const Text(
                            'Emergency Profile & Transit Corridor',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 14),
                          TextField(
                            controller: _nameCtrl,
                            decoration:
                                const InputDecoration(labelText: 'Full Name'),
                          ),
                          const SizedBox(height: 12),
                          TextField(
                            controller: _phoneCtrl,
                            decoration: const InputDecoration(
                              labelText: 'Phone Number',
                            ),
                          ),
                          const SizedBox(height: 12),
                          TextField(
                            controller: _homeAreaCtrl,
                            decoration: const InputDecoration(
                              labelText: 'Home / Primary Transit Area',
                            ),
                          ),
                          const SizedBox(height: 12),
                          TextField(
                            controller: _noteCtrl,
                            maxLines: 2,
                            decoration: const InputDecoration(
                              labelText: 'Emergency Medical / Safety Note',
                            ),
                          ),
                          const SizedBox(height: 16),
                          ElevatedButton.icon(
                            onPressed: vm.isBusy
                                ? null
                                : () async {
                                    final ok = await vm.updateProfile(
                                      name: _nameCtrl.text.trim(),
                                      phone: _phoneCtrl.text.trim(),
                                      homeArea: _homeAreaCtrl.text.trim(),
                                      emergencyNote: _noteCtrl.text.trim(),
                                    );
                                    if (ok && context.mounted) {
                                      ScaffoldMessenger.of(context)
                                          .showSnackBar(
                                        const SnackBar(
                                          content: Text('Profile saved'),
                                        ),
                                      );
                                    }
                                  },
                            icon: const Icon(Icons.save_outlined),
                            label: const Text('Save Changes'),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 6),
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: palette.sos,
                      side: BorderSide(color: palette.sos.withValues(alpha: 0.4)),
                    ),
                    onPressed: vm.logout,
                    icon: const Icon(Icons.logout),
                    label: const Text('Sign Out'),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}
