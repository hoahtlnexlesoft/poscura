import 'dart:math' as math;

import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:material_ui/material_ui.dart';

import '../theme.dart';

/// Text style shortcut: size, weight, colour.
TextStyle ts(double size, {FontWeight w = FontWeight.w400, Color? c, double? h, double? ls}) =>
    TextStyle(fontFamily: kFont, fontSize: size, fontWeight: w, color: c ?? P.fg, height: h, letterSpacing: ls);

/// Calm card with a title row (icon + title + optional aside) and a faint corner glow, as `Card` in PostureSummary.tsx.
class PCard extends StatelessWidget {
  const PCard({super.key, this.title, this.icon, this.aside, required this.child, this.padding = const EdgeInsets.fromLTRB(16, 12, 16, 16)});
  final String? title;
  final IconData? icon;
  final Widget? aside;
  final Widget child;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: P.surface1,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: P.white(0.035)),
        gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [P.white(0.025), P.white(0.0)], stops: const [0, 0.35]),
        boxShadow: const [BoxShadow(color: Color(0xB3000000), blurRadius: 32, offset: Offset(0, 12), spreadRadius: -20)],
      ),
      child: Stack(children: [
        const Positioned(left: -64, top: -64, child: Glow(size: 144, color: Color(0x1A0091FF))),
        Padding(
          padding: padding,
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            if (title != null) ...[
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Row(children: [
                  if (icon != null) ...[Icon(icon, size: 17, color: P.primary), const SizedBox(width: 10)],
                  Expanded(child: Text(title!, overflow: TextOverflow.ellipsis, style: ts(15, w: FontWeight.w600, c: P.fg.withValues(alpha: 0.9)))),
                  ?aside,
                ]),
              ),
              Container(height: 1, margin: const EdgeInsets.fromLTRB(0, 0, 0, 14), transform: Matrix4.translationValues(0, 0, 0), color: P.border),
            ],
            child,
          ]),
        ),
      ]),
    );
  }
}

/// Soft blurred colour blob (decorative light).
class Glow extends StatelessWidget {
  const Glow({super.key, required this.size, required this.color});
  final double size;
  final Color color;
  @override
  Widget build(BuildContext context) => IgnorePointer(
        child: Container(
          width: size,
          height: size,
          decoration: BoxDecoration(shape: BoxShape.circle, gradient: RadialGradient(colors: [color, color.withValues(alpha: 0)])),
        ),
      );
}

/// Primary pill button (blue, soft glow), as `gradBtn`.
class GradButton extends StatefulWidget {
  const GradButton({super.key, required this.label, this.icon, required this.onTap, this.height = 48, this.expand = true, this.fontSize = 15, this.iconFilled = false});
  final String label;
  final IconData? icon;
  final VoidCallback onTap;
  final double height;
  final bool expand;
  final double fontSize;
  final bool iconFilled;
  @override
  State<GradButton> createState() => _GradButtonState();
}

class _GradButtonState extends State<GradButton> {
  bool _down = false;
  @override
  Widget build(BuildContext context) {
    final content = Row(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
      if (widget.icon != null) ...[
        // lucide's play is an outline; the React app fills it, so use the solid rounded play there
        widget.iconFilled ? Icon(Icons.play_arrow_rounded, size: widget.fontSize + 5, color: Colors.white) : Icon(widget.icon, size: widget.fontSize + 1, color: Colors.white),
        SizedBox(width: widget.iconFilled ? 4 : 8),
      ],
      Text(widget.label, style: ts(widget.fontSize, w: FontWeight.w600, c: Colors.white)),
    ]);
    return GestureDetector(
      onTapDown: (_) => setState(() => _down = true),
      onTapCancel: () => setState(() => _down = false),
      onTapUp: (_) => setState(() => _down = false),
      onTap: widget.onTap,
      child: MouseRegion(
        cursor: SystemMouseCursors.click,
        child: AnimatedScale(
          scale: _down ? 0.98 : 1,
          duration: const Duration(milliseconds: 120),
          child: Container(
            height: widget.height,
            width: widget.expand ? double.infinity : null,
            padding: const EdgeInsets.symmetric(horizontal: 20),
            alignment: Alignment.center,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(999),
              gradient: const LinearGradient(colors: [Color(0xFF1C9BFF), P.primary, Color(0xFF0A7DF0)]),
              boxShadow: const [BoxShadow(color: Color(0x990091FF), blurRadius: 28, offset: Offset(0, 12), spreadRadius: -14)],
            ),
            child: content,
          ),
        ),
      ),
    );
  }
}

/// Outlined pill button, as `ghostBtn`.
class GhostButton extends StatelessWidget {
  const GhostButton({super.key, required this.label, this.icon, required this.onTap, this.height = 44});
  final String label;
  final IconData? icon;
  final VoidCallback onTap;
  final double height;
  @override
  Widget build(BuildContext context) {
    return Material(
      color: P.white(0.02),
      shape: StadiumBorder(side: BorderSide(color: P.white(0.10))),
      child: InkWell(
        customBorder: const StadiumBorder(),
        onTap: onTap,
        child: SizedBox(
          height: height,
          child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            if (icon != null) ...[Icon(icon, size: 16, color: P.fg.withValues(alpha: 0.9)), const SizedBox(width: 8)],
            Text(label, style: ts(14, w: FontWeight.w600, c: P.fg.withValues(alpha: 0.9))),
          ]),
        ),
      ),
    );
  }
}

/// Blue text link with a chevron, as `linkCls`.
class LinkText extends StatelessWidget {
  const LinkText(this.label, {super.key, required this.onTap, this.size = 13.5});
  final String label;
  final VoidCallback onTap;
  final double size;
  @override
  Widget build(BuildContext context) => GestureDetector(
        onTap: onTap,
        child: MouseRegion(
          cursor: SystemMouseCursors.click,
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Text(label, style: ts(size, w: FontWeight.w600, c: P.primary)),
            const SizedBox(width: 4),
            Icon(LucideIcons.chevronRight, size: size + 2, color: P.primary),
          ]),
        ),
      );
}

/// "For wellness and habit awareness only…" line.
class Disclaimer extends StatelessWidget {
  const Disclaimer({super.key, this.center = false});
  final bool center;
  @override
  Widget build(BuildContext context) {
    final base = ts(11.5, c: P.mutedFg.withValues(alpha: 0.8), h: 1.6);
    final link = ts(11.5, w: FontWeight.w600, c: P.primary, h: 1.6);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 4),
      child: Text.rich(
        TextSpan(style: base, children: [
          const TextSpan(text: 'For wellness and habit awareness only. Based on '),
          TextSpan(text: 'MediaPipe Pose', style: link),
          const TextSpan(text: ' and '),
          TextSpan(text: 'Digital Photogrammetry', style: link),
          const TextSpan(text: ' research.'),
        ]),
        textAlign: center ? TextAlign.center : TextAlign.start,
      ),
    );
  }
}

/// Text painted with the brand gradient (primary → secondary).
class GradientText extends StatelessWidget {
  const GradientText(this.text, {super.key, required this.style});
  final String text;
  final TextStyle style;
  @override
  Widget build(BuildContext context) => ShaderMask(
        blendMode: BlendMode.srcIn,
        shaderCallback: (r) => P.brandGradient.createShader(Rect.fromLTWH(0, 0, r.width, r.height)),
        child: Text(text, style: style),
      );
}

/// Small progress ring with the figure in the middle, as `Ring`.
class Ring extends StatelessWidget {
  const Ring({super.key, required this.pct, required this.label, this.color = P.primary, this.size = 44});
  final double pct;
  final String label;
  final Color color;
  final double size;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: pct),
        duration: const Duration(milliseconds: 900),
        curve: Curves.easeOutCubic,
        builder: (_, v, _) => SizedBox(
          width: size,
          height: size,
          child: CustomPaint(
            painter: _RingPainter(v / 100, color),
            child: Center(child: Text(label, style: ts(11, w: FontWeight.w600))),
          ),
        ),
      );
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.f, this.color);
  final double f;
  final Color color;
  @override
  void paint(Canvas canvas, Size s) {
    final sw = s.width * 5 / 48;
    final r = Rect.fromLTWH(sw / 2, sw / 2, s.width - sw, s.height - sw);
    canvas.drawArc(r, 0, math.pi * 2, false, Paint()..style = PaintingStyle.stroke..strokeWidth = sw..color = P.white(0.08));
    canvas.drawArc(r, -math.pi / 2, math.pi * 2 * f, false, Paint()..style = PaintingStyle.stroke..strokeWidth = sw..strokeCap = StrokeCap.round..color = color);
  }

  @override
  bool shouldRepaint(_RingPainter o) => o.f != f;
}

/// Segmented half-circle score gauge (20 rounded bars), as `Gauge`.
class Gauge extends StatelessWidget {
  const Gauge({super.key, required this.score, required this.color, this.width = 150, this.caption = 'out of 100'});
  final int score;
  final Color color;
  final double width;
  final String caption;
  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: score.toDouble()),
      duration: const Duration(milliseconds: 900),
      curve: Curves.easeOutCubic,
      builder: (_, v, _) => SizedBox(
        width: width,
        height: width * 134 / 240,
        child: Stack(children: [
          Positioned.fill(child: CustomPaint(painter: _GaugePainter(v / 100, color))),
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Column(children: [
              Text('${v.round()}', style: ts(width * 44 / 180, w: FontWeight.w300, h: 1)),
              const SizedBox(height: 4),
              Text(caption, style: ts(11, w: FontWeight.w600, c: P.white(0.75))),
            ]),
          ),
        ]),
      ),
    );
  }
}

class _GaugePainter extends CustomPainter {
  _GaugePainter(this.f, this.color);
  final double f;
  final Color color;
  @override
  void paint(Canvas canvas, Size s) {
    final k = s.width / 240;
    const n = 20;
    final lit = (f * n).round();
    for (var i = 0; i < n; i++) {
      final a = -90 + i * 180 / (n - 1);
      final r = a * math.pi / 180;
      final cx = (120 + 98 * math.sin(r)) * k, cy = (122 - 98 * math.cos(r)) * k;
      canvas.save();
      canvas.translate(cx, cy);
      canvas.rotate(r);
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromCenter(center: Offset.zero, width: 8 * k, height: 26 * k), Radius.circular(4 * k)),
        Paint()..color = i < lit ? color : P.white(0.13),
      );
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_GaugePainter o) => o.f != f;
}

/// Fades and lifts its child in, after an optional delay (as `.ps-rise`).
class Rise extends StatefulWidget {
  const Rise({super.key, required this.child, this.delay = Duration.zero});
  final Widget child;
  final Duration delay;
  @override
  State<Rise> createState() => _RiseState();
}

class _RiseState extends State<Rise> with SingleTickerProviderStateMixin {
  late final AnimationController c = AnimationController(vsync: this, duration: const Duration(milliseconds: 450));
  @override
  void initState() {
    super.initState();
    Future.delayed(widget.delay, () {
      if (mounted) c.forward();
    });
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = CurvedAnimation(parent: c, curve: Curves.easeOutCubic);
    return FadeTransition(
      opacity: a,
      child: AnimatedBuilder(animation: a, builder: (_, child) => Transform.translate(offset: Offset(0, 6 * (1 - a.value)), child: child), child: widget.child),
    );
  }
}
