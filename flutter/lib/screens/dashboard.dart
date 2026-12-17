/* Dashboard, ported from src/components/HomeRevamp.tsx. Copy is verbatim from the approved revamp.
 *   fresh → 03a first login: get started, how you feel
 *   none  → 03b a plan is suggested but not started
 *   today → 03c a plan is running: workout assessment + today's sessions
 *   mid   → 03d halfway: reminder to run the mid-program check
 *   final → 03e near the end: results so far + reminder to run the end-of-program check */
import 'dart:math' as math;

import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:material_ui/material_ui.dart';

import '../shell.dart';
import '../theme.dart';
import '../widgets/body_map.dart';
import '../widgets/common.dart';

enum HomeState { fresh, none, today, mid, finalCheck }

HomeState homeStateFrom(String? s) => switch (s) {
      'fresh' => HomeState.fresh,
      'none' => HomeState.none,
      'mid' => HomeState.mid,
      'final' => HomeState.finalCheck,
      _ => HomeState.today,
    };

class Dashboard extends StatefulWidget {
  const Dashboard({super.key, required this.initial});
  final HomeState initial;
  @override
  State<Dashboard> createState() => _DashboardState();
}

class _DashboardState extends State<Dashboard> {
  late HomeState state = widget.initial;

  @override
  void didUpdateWidget(Dashboard old) {
    super.didUpdateWidget(old);
    if (old.initial != widget.initial) state = widget.initial;
  }

  @override
  Widget build(BuildContext context) {
    final l = Layout.of(context);
    const gap = SizedBox(height: 16);
    if (state == HomeState.fresh) return _Fresh(layout: l);
    final left = [const Rise(child: _Highlights()), gap, const Rise(delay: Duration(milliseconds: 80), child: _Summary())];
    final right = <Widget>[
      const Rise(delay: Duration(milliseconds: 60), child: _HowYouFeel()),
      gap,
      if (state == HomeState.none)
        Rise(delay: const Duration(milliseconds: 120), child: _Suggested(onStart: () => setState(() => state = HomeState.today)))
      else ...[
        Rise(delay: const Duration(milliseconds: 120), child: _Assessment(stage: state)),
        gap,
        const Rise(delay: Duration(milliseconds: 180), child: _TodaySessions()),
      ],
    ];
    return _Page(layout: l, left: left, right: right);
  }
}

/// Scrollable page: one column on phones (max 448 wide), two panes on wide landscape screens.
class _Page extends StatelessWidget {
  const _Page({required this.layout, required this.left, required this.right});
  final Layout layout;
  final List<Widget> left;
  final List<Widget> right;
  @override
  Widget build(BuildContext context) {
    final railPad = layout.rail ? 96.0 : 16.0;
    if (layout.land) {
      return SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(16, 16, railPad, 24),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: left)),
          const SizedBox(width: 24),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: right)),
        ]),
      );
    }
    return SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(16, 16, railPad, 24),
      child: Center(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: layout.rail ? 720 : 448),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [...left, const SizedBox(height: 16), ...right]),
        ),
      ),
    );
  }
}

/* ---------- 03a first login ---------- */
class _Fresh extends StatelessWidget {
  const _Fresh({required this.layout});
  final Layout layout;
  @override
  Widget build(BuildContext context) {
    final words = Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Rise(child: _WelcomeCard(withPhoto: !layout.land)),
      const SizedBox(height: 16),
      Rise(
        delay: const Duration(milliseconds: 80),
        child: PCard(
          title: 'How you feel',
          icon: LucideIcons.heartPulse,
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text('Already in pain? Tell us where, so your plan starts there.', style: ts(13.5, c: P.mutedFg, h: 1.45)),
            const SizedBox(height: 12),
            const _LogButton(),
          ]),
        ),
      ),
      const SizedBox(height: 16),
      const Disclaimer(center: true),
    ]);
    if (layout.land) {
      return Padding(
        padding: EdgeInsets.fromLTRB(16, 16, layout.rail ? 96 : 16, 16),
        child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          const Expanded(child: Rise(child: _LivePhoto(radius: 28, liveBottom: 24))),
          const SizedBox(width: 24),
          Expanded(child: Center(child: SingleChildScrollView(child: words))),
        ]),
      );
    }
    return SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(16, 16, layout.rail ? 96 : 16, 24),
      child: Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 448), child: words)),
    );
  }
}

class _WelcomeCard extends StatelessWidget {
  const _WelcomeCard({required this.withPhoto});
  final bool withPhoto;
  @override
  Widget build(BuildContext context) {
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: P.white(0.08)),
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [P.primary.withValues(alpha: 0.16), const Color(0xFF0B1322), P.secondary.withValues(alpha: 0.10)]),
      ),
      child: Stack(children: [
        const Positioned(right: -80, top: -96, child: Glow(size: 256, color: Color(0x330091FF))),
        const Positioned(left: -64, bottom: -96, child: Glow(size: 224, color: Color(0x1A00BC85))),
        Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          if (withPhoto)
            AspectRatio(
              aspectRatio: 5 / 4,
              // the photo melts into the card below it
              child: ShaderMask(
                blendMode: BlendMode.dstIn,
                shaderCallback: (r) => const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: [0.62, 0.84, 1], colors: [Colors.white, Color(0x66FFFFFF), Color(0x00FFFFFF)]).createShader(r),
                child: const _LivePhoto(radius: 0, liveBottom: null),
              ),
            ),
          Padding(
            padding: EdgeInsets.fromLTRB(20, withPhoto ? 4 : 24, 20, 20),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Your AI Personalized', style: ts(24, w: FontWeight.w700, h: 1.2)),
              GradientText('Posture Coach', style: ts(24, w: FontWeight.w700, h: 1.2)),
              const SizedBox(height: 6),
              Text('Detect poor posture. Get personalized workouts. Build healthier habits every day.', style: ts(14, c: P.mutedFg, h: 1.6)),
              const SizedBox(height: 20),
              GradButton(label: 'Start monitoring', icon: LucideIcons.video, onTap: () {}),
            ]),
          ),
        ]),
      ]),
    );
  }
}

/// The live camera picture (office worker at her desk) with a LIVE pill.
class _LivePhoto extends StatelessWidget {
  const _LivePhoto({required this.radius, required this.liveBottom});
  final double radius;
  final double? liveBottom;
  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: Stack(fit: StackFit.expand, children: [
        Image.asset('assets/images/posture-good.jpg', fit: BoxFit.cover, alignment: const Alignment(0, -0.35)),
        Positioned(left: 12, bottom: liveBottom, top: liveBottom == null ? null : null, child: liveBottom == null ? const SizedBox() : const _LivePill()),
        if (liveBottom == null) const Positioned(left: 12, bottom: 0, top: 0, child: Align(alignment: Alignment(0, 0.35), child: _LivePill())),
      ]),
    );
  }
}

class _LivePill extends StatefulWidget {
  const _LivePill();
  @override
  State<_LivePill> createState() => _LivePillState();
}

class _LivePillState extends State<_LivePill> with SingleTickerProviderStateMixin {
  late final AnimationController c = AnimationController(vsync: this, duration: const Duration(seconds: 2))..repeat(reverse: true);
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        decoration: BoxDecoration(color: Colors.black.withValues(alpha: 0.45), borderRadius: BorderRadius.circular(99)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          FadeTransition(opacity: Tween(begin: 0.4, end: 1.0).animate(c), child: Container(width: 6, height: 6, decoration: const BoxDecoration(color: P.destructive, shape: BoxShape.circle))),
          const SizedBox(width: 6),
          Text('LIVE', style: ts(10.5, w: FontWeight.w600, c: P.white(0.85), ls: 1.3)),
        ]),
      );
}

class _LogButton extends StatelessWidget {
  const _LogButton();
  @override
  Widget build(BuildContext context) => GhostButton(label: 'Log discomfort', icon: LucideIcons.plus, onTap: () {});
}

/* ---------- highlights ---------- */
class _Highlights extends StatelessWidget {
  const _Highlights();
  @override
  Widget build(BuildContext context) {
    final body = ts(13.5, c: P.fg.withValues(alpha: 0.9), h: 1.55);
    final tiles = [
      (P.success, LucideIcons.trendingUp, 'Improvement', TextSpan(style: body, children: [
        const TextSpan(text: 'Your shoulders & upper back are back to '),
        TextSpan(text: 'Balanced', style: body.copyWith(fontWeight: FontWeight.w600, color: P.success)),
        const TextSpan(text: ', better than usual. Keep those habits going.'),
      ])),
      (P.warning, LucideIcons.triangleAlert, 'Needs care', TextSpan(style: body, children: [
        const TextSpan(text: 'Your head & neck need the most care in your latest check. You logged head & neck pain at '),
        TextSpan(text: '7/10', style: body.copyWith(fontWeight: FontWeight.w600, color: P.destructive)),
        const TextSpan(text: '.'),
      ])),
    ];
    return PCard(
      title: 'Posture Highlights',
      icon: LucideIcons.activity,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        for (final (i, t) in tiles.indexed) ...[
          if (i > 0) const SizedBox(height: 10),
          Rise(
            delay: Duration(milliseconds: 100 + i * 90),
            child: Container(
              clipBehavior: Clip.antiAlias,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: t.$1.withValues(alpha: 0.25)),
                gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [t.$1.withValues(alpha: 0.14), t.$1.withValues(alpha: 0.03)]),
              ),
              child: Stack(children: [
                Positioned(right: -8, bottom: -12, child: Icon(t.$2, size: 64, color: t.$1.withValues(alpha: 0.08))),
                Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [Icon(t.$2, size: 14, color: t.$1), const SizedBox(width: 6), Text(t.$3, style: ts(12, w: FontWeight.w600, c: t.$1))]),
                    const SizedBox(height: 6),
                    Text.rich(t.$4),
                  ]),
                ),
              ]),
            ),
          ),
        ],
        const SizedBox(height: 12),
        Material(
          color: P.white(0.04),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: BorderSide(color: P.white(0.06))),
          child: InkWell(
            borderRadius: BorderRadius.circular(12),
            onTap: () {},
            child: SizedBox(
              height: 44,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 14),
                child: Row(children: [
                  Expanded(child: Text('Tap to view detail report', style: ts(13.5, w: FontWeight.w600, c: P.primary))),
                  const Icon(LucideIcons.chevronRight, size: 16, color: P.primary),
                ]),
              ),
            ),
          ),
        ),
        const SizedBox(height: 12),
        const Disclaimer(),
      ]),
    );
  }
}

/* ---------- summary ---------- */
class _Summary extends StatelessWidget {
  const _Summary();
  static const checks = <double>[62, 64, 66, 65, 70, 66, 72, 75];
  @override
  Widget build(BuildContext context) {
    return PCard(
      title: 'Posture Summary',
      icon: LucideIcons.gauge,
      aside: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        decoration: BoxDecoration(color: P.white(0.06), borderRadius: BorderRadius.circular(99)),
        child: Text('Last 30 days', style: ts(11.5, c: P.mutedFg)),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Average score', style: ts(12, c: P.mutedFg)),
              const SizedBox(height: 4),
              const Gauge(score: 68, color: P.warning, width: 150),
            ]),
          ),
          Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
              Text('Monitoring time', style: ts(12, c: P.mutedFg)),
              const SizedBox(height: 6),
              Row(children: [
                for (final (i, (v, u)) in [('08', 'Hrs'), ('40', 'min')].indexed) ...[
                  if (i > 0) const SizedBox(width: 6),
                  Container(
                    width: 54,
                    height: 58,
                    decoration: BoxDecoration(color: P.primary.withValues(alpha: 0.06), borderRadius: BorderRadius.circular(16), border: Border.all(color: P.primary.withValues(alpha: 0.25))),
                    child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                      Text(v, style: ts(20, w: FontWeight.w600, h: 1)),
                      const SizedBox(height: 4),
                      Text(u, style: ts(11, c: P.mutedFg)),
                    ]),
                  ),
                ],
              ]),
            ]),
          ),
        ]),
        const SizedBox(height: 12),
        Row(children: [
          Text('Score per check', style: ts(12, c: P.mutedFg)),
          const SizedBox(width: 12),
          const Expanded(child: SizedBox(height: 36, child: _Spark(values: checks))),
        ]),
        const SizedBox(height: 12),
        Container(height: 1, color: P.border),
        const SizedBox(height: 12),
        const BodyMap(parts: {'head': Level.moderate, 'shoulders': Level.balanced, 'spine': Level.balanced}),
      ]),
    );
  }
}

class _Spark extends StatelessWidget {
  const _Spark({required this.values});
  final List<double> values;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: 1),
        duration: const Duration(milliseconds: 900),
        curve: Curves.easeOutCubic,
        builder: (_, t, _) => CustomPaint(painter: _SparkPainter(values, t)),
      );
}

class _SparkPainter extends CustomPainter {
  _SparkPainter(this.v, this.t);
  final List<double> v;
  final double t;
  @override
  void paint(Canvas canvas, Size s) {
    final mn = v.reduce(math.min) - 4, mx = v.reduce(math.max) + 2;
    final pad = 5.0;
    final pts = [for (var i = 0; i < v.length; i++) Offset(i / (v.length - 1) * (s.width - pad), pad + (s.height - pad * 2) * (1 - (v[i] - mn) / (mx - mn)))];
    final line = Path()..moveTo(pts.first.dx, pts.first.dy);
    for (final p in pts.skip(1)) {
      line.lineTo(p.dx, p.dy);
    }
    final area = Path.from(line)
      ..lineTo(pts.last.dx, s.height)
      ..lineTo(0, s.height)
      ..close();
    canvas.save();
    canvas.clipRect(Rect.fromLTWH(0, 0, s.width * t, s.height));
    canvas.drawPath(area, Paint()..shader = LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [P.primary.withValues(alpha: 0.35), P.primary.withValues(alpha: 0)]).createShader(Offset.zero & s));
    canvas.drawPath(line, Paint()..style = PaintingStyle.stroke..strokeWidth = 1.8..strokeJoin = StrokeJoin.round..strokeCap = StrokeCap.round..color = P.primary);
    canvas.restore();
    if (t > 0.98) canvas.drawCircle(pts.last, 3.5, Paint()..color = P.primary);
  }

  @override
  bool shouldRepaint(_SparkPainter o) => o.t != t;
}

/* ---------- how you feel ---------- */
class _HowYouFeel extends StatelessWidget {
  const _HowYouFeel();
  @override
  Widget build(BuildContext context) {
    const logs = [('Head & Neck', 'today 08:50', 7), ('Lower back', 'yesterday 19:00', 2)];
    return PCard(
      title: 'How you feel',
      icon: LucideIcons.heartPulse,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        for (final (i, (part, at, v)) in logs.indexed) ...[
          if (i > 0) const SizedBox(height: 12),
          Row(children: [
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(part, style: ts(14, w: FontWeight.w600)),
                Text(at, style: ts(12, c: P.mutedFg)),
              ]),
            ),
            SizedBox(
              width: 96,
              height: 4,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(99),
                child: Stack(children: [
                  Container(color: P.white(0.08)),
                  TweenAnimationBuilder<double>(
                    tween: Tween(begin: 0, end: v / 10),
                    duration: const Duration(milliseconds: 800),
                    curve: Curves.easeOutCubic,
                    builder: (_, f, _) => FractionallySizedBox(widthFactor: f, child: Container(color: v >= 6 ? P.destructive : P.primary)),
                  ),
                ]),
              ),
            ),
            SizedBox(width: 40, child: Text('$v/10', textAlign: TextAlign.right, style: ts(14, w: FontWeight.w600, c: v >= 6 ? P.destructive : P.primary))),
          ]),
        ],
        const SizedBox(height: 12),
        Align(alignment: Alignment.centerLeft, child: LinkText('See all logs', onTap: () {})),
        const SizedBox(height: 14),
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(color: P.white(0.03), borderRadius: BorderRadius.circular(16), border: Border.all(color: P.white(0.07))),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Pain you logged · today 08:50', style: ts(12, c: P.mutedFg)),
            const SizedBox(height: 4),
            Text('Run a check to see how your posture affects your head & neck.', style: ts(13.5, c: P.fg.withValues(alpha: 0.9), h: 1.55)),
            const SizedBox(height: 12),
            GradButton(label: 'Start monitoring', onTap: () {}, height: 40, expand: false, fontSize: 14),
          ]),
        ),
        const SizedBox(height: 10),
        const _LogButton(),
      ]),
    );
  }
}

/* ---------- 03b plan suggested, not started ---------- */
class _PlanHead extends StatelessWidget {
  const _PlanHead({required this.meta, this.child});
  final String meta;
  final Widget? child;
  @override
  Widget build(BuildContext context) {
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: P.white(0.08)),
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [P.primary.withValues(alpha: 0.10), P.white(0.03), P.secondary.withValues(alpha: 0.06)]),
      ),
      child: Stack(children: [
        const Positioned(right: -40, top: -48, child: Glow(size: 144, color: Color(0x330091FF))),
        Positioned(right: -12, bottom: -20, child: Transform.rotate(angle: -0.31, child: Icon(LucideIcons.dumbbell, size: 96, color: P.white(0.04)))),
        Padding(
          padding: const EdgeInsets.all(14),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(16),
                  gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [P.primary, P.secondary]),
                  boxShadow: const [BoxShadow(color: Color(0x990091FF), blurRadius: 24, offset: Offset(0, 10), spreadRadius: -10)],
                ),
                child: const Icon(LucideIcons.dumbbell, size: 22, color: Colors.white),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('Neck Relief', style: ts(17, w: FontWeight.w600, h: 1.2)),
                  const SizedBox(height: 2),
                  Text(meta, style: ts(12.5, c: P.mutedFg)),
                ]),
              ),
            ]),
            ?child,
          ]),
        ),
      ]),
    );
  }
}

class _Suggested extends StatelessWidget {
  const _Suggested({required this.onStart});
  final VoidCallback onStart;
  @override
  Widget build(BuildContext context) {
    final t = ts(13, c: P.mutedFg, h: 1.6);
    return PCard(
      title: 'Suggested workout',
      icon: LucideIcons.sparkles,
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        _PlanHead(
          meta: 'Suggested today · 4 weeks · 4 exercises',
          child: Padding(padding: const EdgeInsets.only(top: 12), child: LinkText('Exercise details', onTap: () {})),
        ),
        const SizedBox(height: 12),
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Padding(padding: EdgeInsets.only(top: 2), child: Icon(LucideIcons.sparkles, size: 16, color: P.primary)),
          const SizedBox(width: 8),
          Expanded(
            child: Text.rich(TextSpan(style: t, children: [
              const TextSpan(text: 'We recommend this plan for your '),
              TextSpan(text: 'head & neck', style: t.copyWith(fontWeight: FontWeight.w600, color: P.fg)),
              const TextSpan(text: ', where you need the most care. Finish your first session to unlock your Workout Assessment.'),
            ])),
          ),
        ]),
        const SizedBox(height: 16),
        // READY WHEN YOU ARE · See the change in 2 weeks · Start plan
        Container(
          margin: const EdgeInsets.symmetric(horizontal: -16),
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
          decoration: BoxDecoration(
            border: Border(top: BorderSide(color: P.white(0.07))),
            gradient: LinearGradient(colors: [P.primary.withValues(alpha: 0.07), P.secondary.withValues(alpha: 0.05)]),
          ),
          child: Row(children: [
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('READY WHEN YOU ARE', style: ts(11, w: FontWeight.w600, c: P.mutedFg, ls: 2)),
                const SizedBox(height: 2),
                Text('See the change in 2 weeks', style: ts(15, w: FontWeight.w600)),
              ]),
            ),
            GradButton(label: 'Start plan', icon: LucideIcons.play, iconFilled: true, onTap: onStart, height: 44, expand: false, fontSize: 14),
          ]),
        ),
      ]),
    );
  }
}

/* ---------- 03c–03e plan running ---------- */
class _Assessment extends StatelessWidget {
  const _Assessment({required this.stage});
  final HomeState stage;
  @override
  Widget build(BuildContext context) {
    final (done, pct) = switch (stage) { HomeState.mid => (254, 47.0), HomeState.finalCheck => (488, 89.0), _ => (172, 32.0) };
    final cap = ts(11.5, w: FontWeight.w600, c: P.mutedFg, ls: 1.4);
    return PCard(
      title: 'Workout Assessment',
      icon: LucideIcons.listChecks,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Transform.translate(offset: const Offset(0, -6), child: Text('Neck Relief', style: ts(13.5, c: P.mutedFg))),
        const SizedBox(height: 6),
        Row(children: [
          Expanded(child: Text('WORKOUT PROGRESS', style: cap)),
          Text('Started Nov 03, 2026', style: ts(11.5, c: P.mutedFg.withValues(alpha: 0.8))),
        ]),
        const SizedBox(height: 10),
        _ProgressRow(done: done, total: 546, pct: pct),
        const SizedBox(height: 16),
        Container(height: 1, color: P.white(0.06)),
        const SizedBox(height: 16),
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(child: Text('POSTURE IMPROVEMENT · HEAD & NECK', style: cap.copyWith(height: 1.4))),
          if (stage == HomeState.finalCheck) LinkText('See result', onTap: () {}, size: 13),
        ]),
        const SizedBox(height: 10),
        if (stage == HomeState.today) const _Takeaway('Good progress: 172 sessions done. Keep going, and your mid re-check in week 3 shows the first change.'),
        if (stage == HomeState.mid) const _Takeaway('Your workouts are already working on your head & neck.'),
        if (stage == HomeState.finalCheck) ...[
          const _Takeaway('Less time in bad posture and less pain than at the start.'),
          const SizedBox(height: 12),
          const _ImprovementStrip(),
        ],
        if (stage != HomeState.today) ...[
          const SizedBox(height: 16),
          Rise(child: _RecheckCard(title: stage == HomeState.mid ? "Halfway! See what's changed." : "Almost done! See how far you've come.")),
        ],
      ]),
    );
  }
}

class _ProgressRow extends StatelessWidget {
  const _ProgressRow({required this.done, required this.total, required this.pct});
  final int done;
  final int total;
  final double pct;
  @override
  Widget build(BuildContext context) {
    Widget cell(Widget ring, IconData icon, String label, int v, int of) => Row(children: [
          ring,
          const SizedBox(width: 12),
          Flexible(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(mainAxisSize: MainAxisSize.min, children: [Icon(icon, size: 12, color: P.mutedFg), const SizedBox(width: 4), Text(label, style: ts(11.5, c: P.mutedFg))]),
              const SizedBox(height: 2),
              Text.rich(TextSpan(children: [
                TextSpan(text: '$v', style: ts(20, w: FontWeight.w600, h: 1.2)),
                TextSpan(text: ' / $of', style: ts(12, c: P.mutedFg)),
              ])),
            ]),
          ),
        ]);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      decoration: BoxDecoration(color: P.white(0.025), borderRadius: BorderRadius.circular(16), border: Border.all(color: P.white(0.05))),
      child: IntrinsicHeight(
        child: Row(children: [
          Expanded(child: cell(Ring(pct: pct, label: '${pct.round()}%'), LucideIcons.dumbbell, 'Sessions', done, total)),
          Container(width: 1, margin: const EdgeInsets.symmetric(horizontal: 14), color: P.white(0.08)),
          Expanded(child: cell(const Ring(pct: 82, label: '82', color: P.success), LucideIcons.target, 'Avg accuracy', 82, 100)),
        ]),
      ),
    );
  }
}

class _Takeaway extends StatelessWidget {
  const _Takeaway(this.text);
  final String text;
  @override
  Widget build(BuildContext context) => Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Padding(padding: EdgeInsets.only(top: 2), child: Icon(LucideIcons.sparkles, size: 16, color: P.success)),
        const SizedBox(width: 8),
        Expanded(child: Text(text, style: ts(13.5, c: P.fg.withValues(alpha: 0.9), h: 1.55))),
      ]);
}

class _ImprovementStrip extends StatelessWidget {
  const _ImprovementStrip();
  @override
  Widget build(BuildContext context) {
    const tiles = [('Pain', '7', '/10'), ('Bad posture', '2 min', ''), ('Posture score', '65', '/100')];
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      decoration: BoxDecoration(color: P.success.withValues(alpha: 0.05), borderRadius: BorderRadius.circular(16), border: Border.all(color: P.success.withValues(alpha: 0.15))),
      child: IntrinsicHeight(
        child: Row(children: [
          for (final (i, (k, v, u)) in tiles.indexed) ...[
            if (i > 0) Container(width: 1, color: P.white(0.06)),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Expanded(child: Text(k, style: ts(11.5, c: P.mutedFg, h: 1.2))),
                    const Icon(LucideIcons.trendingUp, size: 14, color: P.success),
                  ]),
                  const SizedBox(height: 6),
                  Text.rich(TextSpan(children: [
                    TextSpan(text: v, style: ts(17, w: FontWeight.w600, h: 1)),
                    if (u.isNotEmpty) TextSpan(text: u, style: ts(11, c: P.mutedFg)),
                  ])),
                ]),
              ),
            ),
          ],
        ]),
      ),
    );
  }
}

class _RecheckCard extends StatelessWidget {
  const _RecheckCard({required this.title});
  final String title;
  @override
  Widget build(BuildContext context) {
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: P.primary.withValues(alpha: 0.30)),
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [P.primary.withValues(alpha: 0.12), P.secondary.withValues(alpha: 0.06)]),
      ),
      child: Stack(children: [
        const Positioned(right: -32, top: -40, child: Glow(size: 112, color: Color(0x330091FF))),
        Padding(
          padding: const EdgeInsets.all(14),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Padding(padding: EdgeInsets.only(top: 2), child: Icon(LucideIcons.refreshCw, size: 16, color: P.primary)),
              const SizedBox(width: 8),
              Expanded(child: Text(title, style: ts(14, w: FontWeight.w600, c: P.primary, h: 1.35))),
            ]),
            const SizedBox(height: 12),
            GradButton(label: 'Start monitoring', icon: LucideIcons.video, onTap: () {}, height: 44, fontSize: 14),
          ]),
        ),
      ]),
    );
  }
}

/* ---------- today's sessions ---------- */
class _TodaySessions extends StatelessWidget {
  const _TodaySessions();
  static const rows = [
    ('Isometric Neck Flexion', '15:00', 'In progress', 2, 3),
    ('Neck Rotation', '18:00', 'In progress', 1, 2),
    ('Chin Tucks', '08:00', 'Not started', 0, 3),
    ('Squeeze Blades', '', 'Done', 3, 3),
    ('Chest Stretch', '', 'Done', 2, 2),
  ];
  @override
  Widget build(BuildContext context) {
    return PCard(
      title: "Today's sessions",
      icon: LucideIcons.calendarCheck,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        _upNext(),
        for (final (i, r) in rows.indexed) Padding(padding: const EdgeInsets.only(top: 8), child: Rise(delay: Duration(milliseconds: 80 + i * 50), child: _row(r))),
      ]),
    );
  }

  Widget _upNext() => Container(
        clipBehavior: Clip.antiAlias,
        padding: const EdgeInsets.fromLTRB(14, 8, 8, 8),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: P.primary.withValues(alpha: 0.30)),
          gradient: LinearGradient(colors: [P.primary.withValues(alpha: 0.14), P.primary.withValues(alpha: 0.06), P.secondary.withValues(alpha: 0.06)]),
        ),
        child: Row(children: [
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('UP NEXT', style: ts(10, w: FontWeight.w600, c: P.primary.withValues(alpha: 0.9), ls: 1.6)),
              Text.rich(TextSpan(children: [
                TextSpan(text: 'Chin Tucks', style: ts(14, w: FontWeight.w600)),
                TextSpan(text: ' · 08:00', style: ts(14, c: P.mutedFg)),
              ]), overflow: TextOverflow.ellipsis),
            ]),
          ),
          GradButton(label: 'Continue', icon: LucideIcons.play, iconFilled: true, onTap: () {}, height: 36, expand: false, fontSize: 13.5),
        ]),
      );

  Widget _row((String, String, String, int, int) r) {
    final (name, time, status, done, total) = r;
    final isDone = status == 'Done';
    final dot = switch (status) { 'In progress' => P.primary, 'Not started' => P.warning, 'Done' => P.success, _ => P.destructive };
    final tone = isDone ? P.success : P.primary;
    return Opacity(
      opacity: isDone ? 0.8 : 1,
      child: Container(
        padding: const EdgeInsets.fromLTRB(10, 10, 12, 10),
        decoration: BoxDecoration(color: P.white(0.025), borderRadius: BorderRadius.circular(16), border: Border.all(color: P.white(0.07))),
        child: Row(children: [
          Container(
            width: 56,
            height: 44,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: tone.withValues(alpha: 0.10), borderRadius: BorderRadius.circular(12)),
            child: isDone
                ? Container(width: 20, height: 20, decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: P.success, width: 1.5)), child: const Icon(LucideIcons.check, size: 12, color: P.success))
                : Text(time, style: ts(14, w: FontWeight.w600, c: P.primary)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(name, overflow: TextOverflow.ellipsis, style: ts(14, w: FontWeight.w600)),
              const SizedBox(height: 2),
              Row(children: [
                Container(width: 6, height: 6, decoration: BoxDecoration(color: dot, shape: BoxShape.circle)),
                const SizedBox(width: 6),
                Text('$status · Session $done/$total', style: ts(12, c: P.mutedFg)),
              ]),
            ]),
          ),
          if (!isDone)
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: P.primary.withValues(alpha: 0.7), width: 1.5)),
              child: const Icon(Icons.play_arrow_rounded, size: 20, color: P.primary),
            ),
        ]),
      ),
    );
  }
}
