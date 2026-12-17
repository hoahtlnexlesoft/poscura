import 'package:material_ui/material_ui.dart';

/// Poscura colours, converted from the oklch values in src/styles.css (React app).
class P {
  static const bg = Color(0xFF060A12);
  static const fg = Color(0xFFF0F6FC);
  static const card = Color(0xFF0F141D);
  static const surface1 = Color(0xFF0D111A);
  static const surface2 = Color(0xFF121720);
  static const sidebar = Color(0xFF04070E);
  static const primary = Color(0xFF0091FF);
  static const secondary = Color(0xFF00BC85);
  static const muted = Color(0xFF171C24);
  static const mutedFg = Color(0xFF999FA8);
  static const accent = Color(0xFF15273E);
  static const destructive = Color(0xFFEE343B);
  static const warning = Color(0xFFF2A618);
  static const success = Color(0xFF2BBB71);
  static const input = Color(0xFF282E38);

  /// border: white at 7.5%
  static const border = Color(0x13FFFFFF);

  static Color white(double a) => Colors.white.withValues(alpha: a);

  /// primary → secondary, used for brand text and highlights
  static const brandGradient = LinearGradient(colors: [primary, secondary]);

  static Color tone(String t) => switch (t) {
        'success' => success,
        'warning' => warning,
        'destructive' => destructive,
        _ => primary,
      };
}

const kFont = 'Quicksand';

ThemeData poscuraTheme() {
  final base = ThemeData(
    brightness: Brightness.dark,
    useMaterial3: true,
    fontFamily: kFont,
    scaffoldBackgroundColor: P.bg,
    colorScheme: const ColorScheme.dark(
      surface: P.bg,
      primary: P.primary,
      secondary: P.secondary,
      error: P.destructive,
      onSurface: P.fg,
    ),
    splashFactory: InkSparkle.splashFactory,
  );
  return base.copyWith(
    textTheme: base.textTheme.apply(bodyColor: P.fg, displayColor: P.fg, fontFamily: kFont),
  );
}
