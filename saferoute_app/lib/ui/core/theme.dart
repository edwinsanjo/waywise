import 'package:flutter/material.dart';

class SafeRouteColors {
  static const Color primaryNavy = Color(0xFF0F2744);
  static const Color safeTeal = Color(0xFF0E9F8B);
  static const Color safeGreen = Color(0xFF16A34A);
  static const Color cautionAmber = Color(0xFFD97706);
  static const Color sosCrimson = Color(0xFFDC2626);
  static const Color surfaceBg = Color(0xFFF4F7FB);
  static const Color cardBg = Colors.white;
  static const Color textMuted = Color(0xFF5B6B82);
}

ThemeData buildSafeRouteTheme() {
  final colorScheme = ColorScheme.fromSeed(
    seedColor: SafeRouteColors.primaryNavy,
    primary: SafeRouteColors.primaryNavy,
    secondary: SafeRouteColors.safeTeal,
    error: SafeRouteColors.sosCrimson,
    surface: SafeRouteColors.surfaceBg,
  );

  return ThemeData(
    useMaterial3: true,
    colorScheme: colorScheme,
    scaffoldBackgroundColor: SafeRouteColors.surfaceBg,
    appBarTheme: const AppBarTheme(
      backgroundColor: SafeRouteColors.primaryNavy,
      foregroundColor: Colors.white,
      elevation: 0,
      centerTitle: false,
    ),
    cardTheme: CardThemeData(
      color: SafeRouteColors.cardBg,
      elevation: 1,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: Color(0xFFE3EAF3)),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: Color(0xFFD4DFEC)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: Color(0xFFD4DFEC)),
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: SafeRouteColors.primaryNavy,
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 13),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
      ),
    ),
  );
}
