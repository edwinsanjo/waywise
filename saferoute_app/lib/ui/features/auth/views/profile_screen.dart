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
    final codeCtrl = TextEditingController(text: '123456');
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text('Verify ${channel == 'phone' ? 'Phone' : 'Email'}'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Enter the 6-digit OTP sent to your contact (demo: 123456).'),
            const SizedBox(height: 10),
            TextField(
              controller: codeCtrl,
              decoration: const InputDecoration(labelText: 'Verification Code'),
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
    return Scaffold(
      appBar: AppBar(title: const Text('Profile & Verification')),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 680),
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
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                CircleAvatar(
                                  radius: 26,
                                  backgroundColor: SafeRouteColors.primaryNavy,
                                  child: Text(
                                    user.name.isNotEmpty
                                        ? user.name[0].toUpperCase()
                                        : 'U',
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 20,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        user.name,
                                        style: const TextStyle(
                                          fontSize: 18,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                      Text(
                                        '${user.email} • ${user.role.toUpperCase()}',
                                        style: const TextStyle(
                                          color: SafeRouteColors.textMuted,
                                          fontSize: 13,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 14),
                            Wrap(
                              spacing: 8,
                              runSpacing: 8,
                              children: [
                                Chip(
                                  avatar: Icon(
                                    user.emailVerified
                                        ? Icons.verified
                                        : Icons.pending_outlined,
                                    size: 16,
                                    color: user.emailVerified
                                        ? SafeRouteColors.safeGreen
                                        : SafeRouteColors.cautionAmber,
                                  ),
                                  label: Text(
                                    user.emailVerified
                                        ? 'Email Verified'
                                        : 'Email Unverified',
                                  ),
                                ),
                                if (!user.emailVerified)
                                  TextButton(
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
                                        ? SafeRouteColors.safeGreen
                                        : SafeRouteColors.cautionAmber,
                                  ),
                                  label: Text(
                                    user.phoneVerified
                                        ? 'Phone Verified'
                                        : 'Phone Unverified',
                                  ),
                                ),
                                if (!user.phoneVerified)
                                  TextButton(
                                    onPressed: () => _verifyChannel('phone'),
                                    child: const Text('Verify Phone'),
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
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            const Text(
                              'Profile & Emergency Details',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _nameCtrl,
                              decoration:
                                  const InputDecoration(labelText: 'Full Name'),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _phoneCtrl,
                              decoration: const InputDecoration(
                                  labelText: 'Phone Number'),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _homeAreaCtrl,
                              decoration: const InputDecoration(
                                  labelText: 'Home / Primary Transit Area'),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _noteCtrl,
                              maxLines: 2,
                              decoration: const InputDecoration(
                                labelText: 'Emergency Medical / Safety Note',
                              ),
                            ),
                            const SizedBox(height: 14),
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
                    const SizedBox(height: 14),
                    OutlinedButton.icon(
                      onPressed: vm.logout,
                      icon: const Icon(Icons.logout,
                          color: SafeRouteColors.sosCrimson),
                      label: const Text(
                        'Sign Out',
                        style: TextStyle(color: SafeRouteColors.sosCrimson),
                      ),
                    ),
                  ],
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}
