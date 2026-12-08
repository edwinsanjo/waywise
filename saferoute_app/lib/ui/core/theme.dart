import 'package:flutter/material.dart';

class SafeRouteColors {
  // Light (Daylight Atlas)
  static const Color primaryNavy = Color(0xFF0E1B2E);
  static const Color railSlate = Color(0xFF101D30);
  static const Color safeTeal = Color(0xFF0D9488);
  static const Color safeGreen = Color(0xFF15803D);
  static const Color cautionAmber = Color(0xFFD97706);
  static const Color sosCrimson = Color(0xFFDC2626);
  static const Color surfaceBg = Color(0xFFF5F6F3);
  static const Color surfaceSubtle = Color(0xFFECEFF3);
  static const Color cardBg = Colors.white;
  static const Color outlineHairline = Color(0xFFDDE3EA);
  static const Color textPrimary = Color(0xFF0F172A);
  static const Color textMuted = Color(0xFF526173);

  // Dark (Night Commute)
  static const Color darkBg = Color(0xFF0A111C);
  static const Color darkSurface = Color(0xFF131F31);
  static const Color darkSurfaceElevated = Color(0xFF1A293F);
  static const Color darkOutline = Color(0xFF283A54);
  static const Color darkTextPrimary = Color(0xFFF1F5F9);
  static const Color darkTextMuted = Color(0xFF94A3B8);
}

@immutable
class SafeRoutePalette extends ThemeExtension<SafeRoutePalette> {
  const SafeRoutePalette({
    required this.safe,
    required this.safeContainer,
    required this.caution,
    required this.cautionContainer,
    required this.sos,
    required this.sosContainer,
    required this.mutedText,
    required this.hairline,
    required this.subtleSurface,
    required this.railBackground,
    required this.railForeground,
  });

  final Color safe;
  final Color safeContainer;
  final Color caution;
  final Color cautionContainer;
  final Color sos;
  final Color sosContainer;
  final Color mutedText;
  final Color hairline;
  final Color subtleSurface;
  final Color railBackground;
  final Color railForeground;

  static const light = SafeRoutePalette(
    safe: Color(0xFF0D9488),
    safeContainer: Color(0xFFE6F6F4),
    caution: Color(0xFFB45309),
    cautionContainer: Color(0xFFFEF3C7),
    sos: Color(0xFFDC2626),
    sosContainer: Color(0xFFFEE2E2),
    mutedText: SafeRouteColors.textMuted,
    hairline: SafeRouteColors.outlineHairline,
    subtleSurface: SafeRouteColors.surfaceSubtle,
    railBackground: SafeRouteColors.railSlate,
    railForeground: Color(0xFFF1F5F9),
  );

  static const dark = SafeRoutePalette(
    safe: Color(0xFF2DD4BF),
    safeContainer: Color(0xFF0F3534),
    caution: Color(0xFFFBBF24),
    cautionContainer: Color(0xFF3A290D),
    sos: Color(0xFFF87171),
    sosContainer: Color(0xFF3F1619),
    mutedText: SafeRouteColors.darkTextMuted,
    hairline: SafeRouteColors.darkOutline,
    subtleSurface: SafeRouteColors.darkSurfaceElevated,
    railBackground: Color(0xFF080E17),
    railForeground: Color(0xFFE2E8F0),
  );

  @override
  SafeRoutePalette copyWith({
    Color? safe,
    Color? safeContainer,
    Color? caution,
    Color? cautionContainer,
    Color? sos,
    Color? sosContainer,
    Color? mutedText,
    Color? hairline,
    Color? subtleSurface,
    Color? railBackground,
    Color? railForeground,
  }) {
    return SafeRoutePalette(
      safe: safe ?? this.safe,
      safeContainer: safeContainer ?? this.safeContainer,
      caution: caution ?? this.caution,
      cautionContainer: cautionContainer ?? this.cautionContainer,
      sos: sos ?? this.sos,
      sosContainer: sosContainer ?? this.sosContainer,
      mutedText: mutedText ?? this.mutedText,
      hairline: hairline ?? this.hairline,
      subtleSurface: subtleSurface ?? this.subtleSurface,
      railBackground: railBackground ?? this.railBackground,
      railForeground: railForeground ?? this.railForeground,
    );
  }

  @override
  SafeRoutePalette lerp(ThemeExtension<SafeRoutePalette>? other, double t) {
    if (other is! SafeRoutePalette) return this;
    return SafeRoutePalette(
      safe: Color.lerp(safe, other.safe, t) ?? safe,
      safeContainer:
          Color.lerp(safeContainer, other.safeContainer, t) ?? safeContainer,
      caution: Color.lerp(caution, other.caution, t) ?? caution,
      cautionContainer:
          Color.lerp(cautionContainer, other.cautionContainer, t) ??
              cautionContainer,
      sos: Color.lerp(sos, other.sos, t) ?? sos,
      sosContainer:
          Color.lerp(sosContainer, other.sosContainer, t) ?? sosContainer,
      mutedText: Color.lerp(mutedText, other.mutedText, t) ?? mutedText,
      hairline: Color.lerp(hairline, other.hairline, t) ?? hairline,
      subtleSurface:
          Color.lerp(subtleSurface, other.subtleSurface, t) ?? subtleSurface,
      railBackground:
          Color.lerp(railBackground, other.railBackground, t) ?? railBackground,
      railForeground:
          Color.lerp(railForeground, other.railForeground, t) ?? railForeground,
    );
  }
}

extension SafeRouteThemeX on BuildContext {
  SafeRoutePalette get palette =>
      Theme.of(this).extension<SafeRoutePalette>() ?? SafeRoutePalette.light;
}

class ThemeController extends ChangeNotifier {
  ThemeMode _mode = ThemeMode.light;

  ThemeMode get mode => _mode;
  bool get isDark => _mode == ThemeMode.dark;

  void toggle() {
    _mode = _mode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    notifyListeners();
  }
}

const TextStyle tabularNumericStyle = TextStyle(
  fontFeatures: [FontFeature.tabularFigures()],
);

ThemeData buildSafeRouteTheme({Brightness brightness = Brightness.light}) {
  final isDark = brightness == Brightness.dark;
  final palette = isDark ? SafeRoutePalette.dark : SafeRoutePalette.light;

  final colorScheme = isDark
      ? const ColorScheme.dark(
          primary: Color(0xFF38BDF8),
          onPrimary: Color(0xFF081423),
          secondary: Color(0xFF2DD4BF),
          onSecondary: Color(0xFF062421),
          error: Color(0xFFF87171),
          surface: SafeRouteColors.darkSurface,
          onSurface: SafeRouteColors.darkTextPrimary,
          outline: SafeRouteColors.darkOutline,
          outlineVariant: SafeRouteColors.darkOutline,
        )
      : const ColorScheme.light(
          primary: SafeRouteColors.primaryNavy,
          onPrimary: Colors.white,
          secondary: SafeRouteColors.safeTeal,
          onSecondary: Colors.white,
          error: SafeRouteColors.sosCrimson,
          surface: SafeRouteColors.cardBg,
          onSurface: SafeRouteColors.textPrimary,
          outline: SafeRouteColors.outlineHairline,
          outlineVariant: SafeRouteColors.outlineHairline,
        );

  final bg = isDark ? SafeRouteColors.darkBg : SafeRouteColors.surfaceBg;
  final card = isDark ? SafeRouteColors.darkSurface : SafeRouteColors.cardBg;
  final border =
      isDark ? SafeRouteColors.darkOutline : SafeRouteColors.outlineHairline;
  final ink =
      isDark ? SafeRouteColors.darkTextPrimary : SafeRouteColors.textPrimary;

  return ThemeData(
    useMaterial3: true,
    brightness: brightness,
    colorScheme: colorScheme,
    scaffoldBackgroundColor: bg,
    extensions: [palette],
    dividerTheme: DividerThemeData(color: border, thickness: 1, space: 1),
    appBarTheme: AppBarTheme(
      backgroundColor:
          isDark ? SafeRouteColors.darkSurface : SafeRouteColors.primaryNavy,
      foregroundColor: Colors.white,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      titleTextStyle: const TextStyle(
        color: Colors.white,
        fontSize: 18,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.2,
      ),
    ),
    cardTheme: CardThemeData(
      color: card,
      elevation: 0,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: BorderSide(color: border),
      ),
    ),
    chipTheme: ChipThemeData(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      side: BorderSide(color: border),
      labelStyle: TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: isDark ? SafeRouteColors.darkSurfaceElevated : Colors.white,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: border),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: border),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: colorScheme.secondary, width: 1.8),
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: colorScheme.primary,
        foregroundColor: colorScheme.onPrimary,
        minimumSize: const Size(48, 48),
        elevation: 0,
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
        textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(48, 48),
        side: BorderSide(color: border),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        textStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
      ),
    ),
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(
        minimumSize: const Size(48, 44),
        textStyle: const TextStyle(fontWeight: FontWeight.w600),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: card,
      indicatorColor: palette.safeContainer,
      elevation: 0,
      labelTextStyle: WidgetStateProperty.resolveWith((states) {
        final selected = states.contains(WidgetState.selected);
        return TextStyle(
          fontSize: 12,
          fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
          color: selected ? ink : palette.mutedText,
        );
      }),
    ),
  );
}
