import 'package:flutter/material.dart';
import '../../../core/theme.dart';

class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: SafeRouteColors.primaryNavy,
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 88,
                height: 88,
                decoration: BoxDecoration(
                  color: SafeRouteColors.safeTeal.withValues(alpha: 0.18),
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(
                    color: SafeRouteColors.safeTeal,
                    width: 2,
                  ),
                ),
                child: const Icon(
                  Icons.shield_outlined,
                  size: 46,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 20),
              const Text(
                'SafeRoute',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 30,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.5,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Personal Safety & Smart Urban Mobility',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: Color(0xFFBBD0E8),
                  fontSize: 15,
                ),
              ),
              const SizedBox(height: 28),
              const CircularProgressIndicator(color: SafeRouteColors.safeTeal),
            ],
          ),
        ),
      ),
    );
  }
}
