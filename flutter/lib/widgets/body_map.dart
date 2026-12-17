import 'package:flutter_svg/flutter_svg.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:material_ui/material_ui.dart';

import '../theme.dart';
import 'body_paths.dart';
import 'common.dart';

enum Level { balanced, slight, moderate, significant }

extension LevelX on Level {
  String get label => switch (this) { Level.balanced => 'Balanced', Level.slight => 'Slight', Level.moderate => 'Moderate', Level.significant => 'Significant' };
  Color get color => switch (this) { Level.balanced => P.success, Level.slight => P.primary, Level.moderate => P.warning, Level.significant => P.destructive };
  IconData get icon => switch (this) { Level.balanced => LucideIcons.circleCheck, Level.slight => LucideIcons.info, Level.moderate => LucideIcons.eye, Level.significant => LucideIcons.triangleAlert };
  (String, String) get grad => switch (this) {
        Level.balanced => ('#4FDB7B', '#16A34A'),
        Level.slight => ('#8FD0FF', '#3B9CF0'),
        Level.moderate => ('#FFDA75', '#FFAE18'),
        Level.significant => ('#FF7575', '#DC2626'),
      };
}

const kPartLabel = {'head': 'Head & Neck', 'shoulders': 'Shoulders &\nUpper Back', 'spine': 'Spine & Torso'};

/// Body silhouette with the three monitored areas coloured by level, labels and pointer lines beside it
/// (as `BodyMap` in PostureSummary.tsx, 320 × 190).
class BodyMap extends StatelessWidget {
  const BodyMap({super.key, required this.parts, this.onPart});
  final Map<String, Level> parts;
  final void Function(String part)? onPart;

  @visibleForTesting
  String svgForTest() => _svg();
  String _svg() {
    final b = StringBuffer('<svg xmlns="http://www.w3.org/2000/svg" viewBox="67 2 200 366"><defs>');
    for (final l in Level.values) {
      final (a, c) = l.grad;
      b.write('<linearGradient id="g${l.index}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="$a"/><stop offset="1" stop-color="$c"/></linearGradient>');
    }
    b.write('<linearGradient id="gn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDEDED"/><stop offset="1" stop-color="#CDCDCD"/></linearGradient>');
    b.write('</defs>');
    b.write('<path d="$kBodyPath" fill="#EFF6FF" stroke="#DBDBDB" stroke-width="2.4"/>');
    b.write('<path d="$kHipsPath" fill="url(#gn)"/>');
    for (final p in ['shoulders', 'head', 'spine']) {
      final l = parts[p] ?? Level.balanced;
      b.write('<path d="${kPartPath[p]}" fill="url(#g${l.index})"/>');
    }
    b.write('</svg>');
    return b.toString();
  }

  @override
  Widget build(BuildContext context) {
    const pointers = [
      ('head', true, 6.0, [Offset(100, 14), Offset(140, 14), Offset(158, 28)]),
      ('shoulders', false, 58.0, [Offset(222, 66), Offset(212, 66), Offset(196, 78)]),
      ('spine', true, 108.0, [Offset(100, 116), Offset(140, 116), Offset(158, 110)]),
    ];
    return Center(
      child: SizedBox(
        width: 320,
        height: 190,
        child: Stack(clipBehavior: Clip.none, children: [
          Positioned(left: 110, top: 0, width: 100, height: 183, child: SvgPicture.string(_svg())),
          Positioned.fill(child: IgnorePointer(child: CustomPaint(painter: _PointerPainter([for (final p in pointers) (p.$4, (parts[p.$1] ?? Level.balanced).color)])))),
          for (final (part, left, top, _) in pointers)
            Positioned(
              top: top - 4,
              left: left ? -6 : null,
              right: left ? null : -6,
              width: 108,
              child: Align(
                alignment: left ? Alignment.centerRight : Alignment.centerLeft,
                child: GestureDetector(
                  onTap: () => onPart?.call(part),
                  child: MouseRegion(
                    cursor: SystemMouseCursors.click,
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                      child: Column(crossAxisAlignment: left ? CrossAxisAlignment.end : CrossAxisAlignment.start, children: [
                        Text(kPartLabel[part]!, textAlign: left ? TextAlign.right : TextAlign.left, style: ts(12.5, w: FontWeight.w600, h: 1.25, c: P.fg.withValues(alpha: 0.9))),
                        const SizedBox(height: 2),
                        _tag(parts[part] ?? Level.balanced, left),
                      ]),
                    ),
                  ),
                ),
              ),
            ),
        ]),
      ),
    );
  }

  Widget _tag(Level l, bool left) {
    final chips = [
      Text(l.label, style: ts(11, w: FontWeight.w700, c: l.color)),
      const SizedBox(width: 4),
      Icon(l.icon, size: 12, color: l.color),
    ];
    final chev = Icon(LucideIcons.chevronRight, size: 14, color: P.mutedFg.withValues(alpha: 0.6));
    return Row(mainAxisSize: MainAxisSize.min, children: left ? [...chips, const SizedBox(width: 4), chev] : [...chips.reversed, const SizedBox(width: 4), chev]);
  }
}

class _PointerPainter extends CustomPainter {
  _PointerPainter(this.lines);
  final List<(List<Offset>, Color)> lines;
  @override
  void paint(Canvas canvas, Size size) {
    for (final (pts, c) in lines) {
      final dash = Paint()
        ..color = P.white(0.5)
        ..strokeWidth = 1.1;
      for (var i = 0; i < pts.length - 1; i++) {
        final a = pts[i], b = pts[i + 1];
        final len = (b - a).distance;
        final dir = (b - a) / len;
        for (double t = 0; t < len; t += 4) {
          canvas.drawLine(a + dir * t, a + dir * (t + 2).clamp(0, len), dash);
        }
      }
      final d = pts.last;
      canvas.drawCircle(d, 4, Paint()..color = const Color(0xFF0B1220));
      canvas.drawCircle(d, 4, Paint()..style = PaintingStyle.stroke..strokeWidth = 1.5..color = Colors.white);
      canvas.drawCircle(d, 1.8, Paint()..color = c);
    }
  }

  @override
  bool shouldRepaint(_PointerPainter o) => false;
}
