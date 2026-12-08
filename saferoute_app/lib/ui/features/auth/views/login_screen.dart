import 'package:flutter/material.dart';
import '../../../core/theme.dart';
import '../view_models/auth_view_model.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key, required this.authViewModel});

  final AuthViewModel authViewModel;

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  bool _isRegisterMode = false;
  bool _obscurePassword = true;
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  final _homeAreaCtrl =
      TextEditingController(text: 'Indiranagar Metro Corridor');
  final _ecNameCtrl = TextEditingController();
  final _ecPhoneCtrl = TextEditingController();

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _phoneCtrl.dispose();
    _passwordCtrl.dispose();
    _homeAreaCtrl.dispose();
    _ecNameCtrl.dispose();
    _ecPhoneCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    if (_isRegisterMode) {
      await widget.authViewModel.register(
        name: _nameCtrl.text.trim(),
        email: _emailCtrl.text.trim(),
        phone: _phoneCtrl.text.trim(),
        password: _passwordCtrl.text,
        homeArea: _homeAreaCtrl.text.trim(),
        emergencyContactName: _ecNameCtrl.text.trim().isEmpty
            ? null
            : _ecNameCtrl.text.trim(),
        emergencyContactPhone: _ecPhoneCtrl.text.trim().isEmpty
            ? null
            : _ecPhoneCtrl.text.trim(),
      );
    } else {
      await widget.authViewModel.login(
        _emailCtrl.text.trim(),
        _passwordCtrl.text,
      );
    }
  }

  Future<void> _showPasswordResetDialog() async {
    final emailCtrl = TextEditingController(text: _emailCtrl.text.trim());
    final codeCtrl = TextEditingController();
    final passCtrl = TextEditingController();
    String? issuedDemoCode;
    String? statusMsg;

    await showDialog<void>(
      context: context,
      builder: (dialogCtx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return AlertDialog(
              title: const Text('Reset Password'),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    TextField(
                      controller: emailCtrl,
                      decoration:
                          const InputDecoration(labelText: 'Account Email'),
                    ),
                    const SizedBox(height: 10),
                    OutlinedButton(
                      onPressed: () async {
                        final code = await widget.authViewModel
                            .requestReset(emailCtrl.text.trim());
                        setModalState(() {
                          issuedDemoCode = code;
                          if (code != null) {
                            statusMsg = 'Verification code sent. Check your inbox.';
                          } else {
                            statusMsg = widget.authViewModel.error ?? 'Failed';
                          }
                        });
                      },
                      child: const Text('Send Verification Code'),
                    ),
                    if (statusMsg != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        statusMsg!,
                        style: TextStyle(
                          fontSize: 12,
                          color: issuedDemoCode != null
                              ? SafeRouteColors.safeGreen
                              : SafeRouteColors.sosCrimson,
                        ),
                      ),
                    ],
                    const SizedBox(height: 10),
                    TextField(
                      controller: codeCtrl,
                      decoration:
                          const InputDecoration(labelText: 'Reset Code'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: passCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'New Password (min 6)',
                      ),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.of(dialogCtx).pop(),
                  child: const Text('Close'),
                ),
                ElevatedButton(
                  onPressed: () async {
                    final ok = await widget.authViewModel.confirmReset(
                      email: emailCtrl.text.trim(),
                      code: codeCtrl.text.trim(),
                      newPassword: passCtrl.text,
                    );
                    if (!dialogCtx.mounted) return;
                    if (ok) {
                      Navigator.of(dialogCtx).pop();
                      if (!mounted) return;
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text(
                            'Password updated. You can sign in now.',
                          ),
                        ),
                      );
                    } else {
                      setModalState(() {
                        statusMsg = widget.authViewModel.error ??
                            'Could not reset password';
                      });
                    }
                  },
                  child: const Text('Update Password'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  Future<void> _showServerConfigDialog() async {
    final urlCtrl =
        TextEditingController(text: widget.authViewModel.apiBaseUrl);
    await showDialog<void>(
      context: context,
      builder: (dialogCtx) => AlertDialog(
        title: const Text('Backend API URL'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Web uses http://localhost:3000. Android Emulator uses http://10.0.2.2:3000.',
              style: TextStyle(fontSize: 12, color: context.palette.mutedText),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: urlCtrl,
              decoration: const InputDecoration(labelText: 'API Base URL'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogCtx).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () async {
              await widget.authViewModel.updateServerUrl(urlCtrl.text);
              if (dialogCtx.mounted) Navigator.of(dialogCtx).pop();
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  Widget _buildAtlasPanel(BuildContext context) {
    final palette = context.palette;
    return Container(
      padding: const EdgeInsets.all(28),
      decoration: BoxDecoration(
        color: palette.railBackground,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              Container(
                width: 42,
                height: 42,
                decoration: BoxDecoration(
                  color: palette.safe.withValues(alpha: 0.2),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: palette.safe),
                ),
                child: Icon(Icons.shield, color: palette.safe),
              ),
              const SizedBox(width: 12),
              const Text(
                'SafeRoute',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ],
          ),
          const SizedBox(height: 28),
          const Text(
            'Safer urban journeys, sorted by lighting, activity, and live alerts.',
            style: TextStyle(
              color: Colors.white,
              fontSize: 26,
              fontWeight: FontWeight.w700,
              height: 1.25,
              letterSpacing: -0.4,
            ),
          ),
          const SizedBox(height: 14),
          const Text(
            'Compare illuminated corridors, track metro and bus arrivals, share live GPS progress with trusted contacts, and trigger one-tap SOS whenever needed.',
            style: TextStyle(
              color: Color(0xFFB6C6D9),
              fontSize: 14,
              height: 1.5,
            ),
          ),
          const SizedBox(height: 24),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: const [
              _AtlasMetricChip(Icons.alt_route, 'Safety-Scored Routes'),
              _AtlasMetricChip(Icons.sos, 'One-Tap SOS & SMS'),
              _AtlasMetricChip(Icons.directions_transit, 'Multi-Modal Transit'),
              _AtlasMetricChip(Icons.fact_check_outlined, 'Arrival Check-ins'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildAuthFormCard(BuildContext context) {
    final palette = context.palette;
    return ListenableBuilder(
      listenable: widget.authViewModel,
      builder: (context, _) {
        final vm = widget.authViewModel;
        return Card(
          margin: EdgeInsets.zero,
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      const Expanded(
                        child: Text(
                          'SafeRoute Access',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      IconButton(
                        tooltip: 'Backend API Settings',
                        onPressed: _showServerConfigDialog,
                        icon: const Icon(Icons.settings_ethernet),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Sign in or create an account to sync contacts, routes, and check-ins.',
                    style: TextStyle(fontSize: 13, color: palette.mutedText),
                  ),
                  const SizedBox(height: 16),
                  SegmentedButton<bool>(
                    segments: const [
                      ButtonSegment(value: false, label: Text('Login')),
                      ButtonSegment(value: true, label: Text('Sign Up')),
                    ],
                    selected: {_isRegisterMode},
                    onSelectionChanged: (val) {
                      setState(() => _isRegisterMode = val.first);
                    },
                  ),
                  const SizedBox(height: 16),
                  if (_isRegisterMode) ...[
                    TextFormField(
                      controller: _nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Full Name',
                        prefixIcon: Icon(Icons.person_outline),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty
                          ? 'Enter your name'
                          : null,
                    ),
                    const SizedBox(height: 12),
                  ],
                  TextFormField(
                    controller: _emailCtrl,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(
                      labelText: 'Email Address',
                      prefixIcon: Icon(Icons.email_outlined),
                    ),
                    validator: (v) => v == null || !v.contains('@')
                        ? 'Enter a valid email'
                        : null,
                  ),
                  const SizedBox(height: 12),
                  if (_isRegisterMode) ...[
                    TextFormField(
                      controller: _phoneCtrl,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'Phone Number',
                        prefixIcon: Icon(Icons.phone_outlined),
                      ),
                      validator: (v) => v == null || v.trim().length < 7
                          ? 'Enter phone number'
                          : null,
                    ),
                    const SizedBox(height: 12),
                  ],
                  TextFormField(
                    controller: _passwordCtrl,
                    obscureText: _obscurePassword,
                    decoration: InputDecoration(
                      labelText: 'Password',
                      prefixIcon: const Icon(Icons.lock_outline),
                      suffixIcon: IconButton(
                        tooltip: _obscurePassword
                            ? 'Show password'
                            : 'Hide password',
                        onPressed: () => setState(
                          () => _obscurePassword = !_obscurePassword,
                        ),
                        icon: Icon(
                          _obscurePassword
                              ? Icons.visibility_outlined
                              : Icons.visibility_off_outlined,
                        ),
                      ),
                    ),
                    validator: (v) => v == null || v.length < 6
                        ? 'Minimum 6 characters'
                        : null,
                  ),
                  if (_isRegisterMode) ...[
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _homeAreaCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Primary Urban Area',
                        prefixIcon: Icon(Icons.location_city_outlined),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _ecNameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Emergency Contact Name (Optional)',
                        prefixIcon: Icon(Icons.contact_emergency_outlined),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _ecPhoneCtrl,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'Emergency Contact Phone (Optional)',
                        prefixIcon: Icon(Icons.phone_forwarded_outlined),
                      ),
                    ),
                  ],
                  if (vm.error != null) ...[
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: palette.sosContainer,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        vm.error!,
                        style: TextStyle(color: palette.sos, fontSize: 13),
                      ),
                    ),
                  ],
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: vm.isBusy ? null : _submit,
                    child: vm.isBusy
                        ? const SizedBox(
                            height: 18,
                            width: 18,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : Text(
                            _isRegisterMode
                                ? 'Create SafeRoute Account'
                                : 'Sign In',
                          ),
                  ),
                  if (!_isRegisterMode) ...[
                    const SizedBox(height: 6),
                    Align(
                      alignment: Alignment.centerRight,
                      child: TextButton(
                        onPressed: _showPasswordResetDialog,
                        child: const Text('Forgot Password?'),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: LayoutBuilder(
              builder: (context, constraints) {
                final wide = constraints.maxWidth >= 860;
                if (wide) {
                  return ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 980),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(flex: 5, child: _buildAtlasPanel(context)),
                        const SizedBox(width: 24),
                        Expanded(flex: 5, child: _buildAuthFormCard(context)),
                      ],
                    ),
                  );
                }
                return ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 460),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(
                              color: context.palette.railBackground,
                              borderRadius: BorderRadius.circular(11),
                            ),
                            child: Icon(
                              Icons.shield,
                              color: context.palette.safe,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'SafeRoute',
                                  style: TextStyle(
                                    fontSize: 22,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                Text(
                                  'Personal Safety & Smart Urban Mobility',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: context.palette.mutedText,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      _buildAuthFormCard(context),
                    ],
                  ),
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}

class _AtlasMetricChip extends StatelessWidget {
  const _AtlasMetricChip(this.icon, this.label);

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: Colors.white12),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 15, color: const Color(0xFF2DD4BF)),
          const SizedBox(width: 6),
          Text(
            label,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}
