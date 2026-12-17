/* Sign in / sign up, ported from src/routes/login.tsx. Copy is unchanged from the approved screen.
 * Phones: brand on top, form below, glowing light arcs behind. Open foldables & desktop: the camera picture fills
 * the left pane (ends at the hinge), the form sits in the right pane. */
import 'dart:ui' as ui;

import 'package:flutter_svg/flutter_svg.dart';
import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:material_ui/material_ui.dart';

import '../shell.dart';
import '../theme.dart';
import '../widgets/common.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  bool signin = true;
  bool showPwd = false;
  bool agree = false;
  String error = '';
  final email = TextEditingController();
  final pwd = TextEditingController();
  final confirm = TextEditingController();

  void _submit() {
    setState(() => error = '');
    if (email.text.isEmpty || pwd.text.isEmpty) return setState(() => error = 'Enter email and password.');
    if (!signin) {
      if (pwd.text != confirm.text) return setState(() => error = 'Passwords do not match.');
      if (!agree) return setState(() => error = 'Please agree to Terms & Privacy.');
    }
    context.go('/?demo=fresh');
  }

  @override
  Widget build(BuildContext context) {
    final l = Layout.of(context);
    final short = l.short;
    final form = _form(short, l.land);
    return Scaffold(
      backgroundColor: P.bg,
      body: l.land
          ? Row(children: [
              const Expanded(child: _BrandPane()),
              Expanded(
                child: Stack(children: [
                  const Positioned.fill(child: _Ambient()),
                  Center(child: SingleChildScrollView(padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 24), child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 360), child: form))),
                ]),
              ),
            ])
          : Stack(children: [
              const Positioned.fill(child: _Ambient()),
              SafeArea(
                child: Center(
                  child: SingleChildScrollView(
                    padding: EdgeInsets.symmetric(horizontal: 16, vertical: short ? 8 : 16),
                    child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 420), child: form),
                  ),
                ),
              ),
            ]),
    );
  }

  Widget _form(bool short, bool land) {
    final tile = short ? 66.0 : (land ? 72.0 : 92.0);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Rise(
        child: Column(children: [
          SizedBox(height: short ? 4 : (land ? 0 : 24)),
          _LogoTile(size: tile),
          SizedBox(height: short ? 10 : 16),
          Text('POSCURA', style: ts(short ? 11.5 : 13, w: FontWeight.w600, c: P.fg.withValues(alpha: 0.85), ls: 5)),
          SizedBox(height: short ? 12 : 24),
          signin
              ? Wrap(alignment: WrapAlignment.center, children: [
                  Text('Welcome To ', style: ts(short ? 24 : 28, w: FontWeight.w700, h: 1.2)),
                  GradientText('Poscura', style: ts(short ? 24 : 28, w: FontWeight.w700, h: 1.2)),
                ])
              : Text('Create account', style: ts(short ? 24 : 28, w: FontWeight.w700, h: 1.2)),
          const SizedBox(height: 4),
          Text(signin ? 'Continue your posture journey' : 'Start your posture journey', style: ts(14, c: P.mutedFg)),
        ]),
      ),
      SizedBox(height: short ? 16 : 28),
      Rise(
        delay: const Duration(milliseconds: 120),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            _Social(svg: _googleMark, size: short || land ? 48 : 56),
            const SizedBox(width: 16),
            _Social(svg: _facebookMark, size: short || land ? 48 : 56),
            const SizedBox(width: 16),
            _Social(svg: _appleMark, size: short || land ? 48 : 56),
          ]),
          SizedBox(height: short ? 12 : 20),
          Row(children: [
            Expanded(child: Container(height: 1, decoration: BoxDecoration(gradient: LinearGradient(colors: [P.white(0), P.white(0.1)])))),
            Padding(padding: const EdgeInsets.symmetric(horizontal: 12), child: Text('or email', style: ts(12, c: P.mutedFg))),
            Expanded(child: Container(height: 1, decoration: BoxDecoration(gradient: LinearGradient(colors: [P.white(0.1), P.white(0)])))),
          ]),
          SizedBox(height: short ? 12 : 20),
          Container(
            clipBehavior: Clip.antiAlias,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: P.white(0.09)),
              gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [P.white(0.06), P.white(0.025)]),
              boxShadow: const [BoxShadow(color: Color(0xCC000000), blurRadius: 40, offset: Offset(0, 18), spreadRadius: -24)],
            ),
            child: Column(children: [
              _Field(icon: LucideIcons.mail, label: 'Email', controller: email, short: short, keyboard: TextInputType.emailAddress),
              Container(height: 1, color: P.white(0.06)),
              _Field(
                icon: LucideIcons.lock,
                label: 'Password',
                controller: pwd,
                short: short,
                obscure: !showPwd,
                trailing: IconButton(
                  onPressed: () => setState(() => showPwd = !showPwd),
                  icon: Icon(showPwd ? LucideIcons.eyeOff : LucideIcons.eye, size: 16, color: P.mutedFg),
                ),
              ),
              if (!signin) ...[
                Container(height: 1, color: P.white(0.06)),
                _Field(icon: LucideIcons.lock, label: 'Confirm password', controller: confirm, short: short, obscure: !showPwd),
              ],
            ]),
          ),
          const SizedBox(height: 10),
          if (signin)
            Align(
              alignment: Alignment.centerRight,
              child: GestureDetector(
                onTap: () => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(email.text.isEmpty ? 'Enter your email above, then tap Forgot password' : 'Reset link sent to ${email.text}'))),
                child: Text('Forgot password?', style: ts(12.5, w: FontWeight.w500, c: P.primary)),
              ),
            )
          else
            GestureDetector(
              onTap: () => setState(() => agree = !agree),
              child: Row(children: [
                SizedBox(width: 24, height: 24, child: Checkbox(value: agree, onChanged: (v) => setState(() => agree = v ?? false), activeColor: P.primary)),
                const SizedBox(width: 8),
                Text('I agree to the Terms & Privacy.', style: ts(12, c: P.mutedFg)),
              ]),
            ),
          if (error.isNotEmpty) ...[
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(color: P.destructive.withValues(alpha: 0.10), borderRadius: BorderRadius.circular(12)),
              child: Row(children: [
                const Icon(LucideIcons.circleAlert, size: 14, color: P.destructive),
                const SizedBox(width: 6),
                Expanded(child: Text(error, style: ts(12.5, c: P.destructive))),
              ]),
            ),
          ],
          SizedBox(height: short ? 12 : 18),
          _SignInButton(label: signin ? 'Sign In' : 'Create', height: short ? 48 : 54, onTap: _submit),
          SizedBox(height: short ? 12 : 20),
          Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            Text(signin ? "Don't have an account? " : 'Have an account? ', style: ts(13, c: P.mutedFg)),
            GestureDetector(
              onTap: () => setState(() {
                error = '';
                signin = !signin;
              }),
              child: Text(signin ? 'Sign Up' : 'Sign In', style: ts(13, w: FontWeight.w600, c: P.primary)),
            ),
          ]),
        ]),
      ),
    ]);
  }
}

/// App-icon tile: a glowing blue rim that flares out, glossy top light and a sheen that sweeps across.
class _LogoTile extends StatefulWidget {
  const _LogoTile({required this.size});
  final double size;
  @override
  State<_LogoTile> createState() => _LogoTileState();
}

class _LogoTileState extends State<_LogoTile> with SingleTickerProviderStateMixin {
  late final AnimationController c = AnimationController(vsync: this, duration: const Duration(milliseconds: 4200))..repeat();
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.size;
    final r = s * 0.31;
    return Stack(alignment: Alignment.center, clipBehavior: Clip.none, children: [
      Positioned.fill(child: OverflowBox(maxWidth: s * 2.8, maxHeight: s * 2.8, child: Glow(size: s * 2.8, color: P.primary.withValues(alpha: 0.16)))),
      Container(
        padding: const EdgeInsets.all(1.5),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(r + 1.5),
          gradient: const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF9AD4FF), Color(0xFF2F7DFF), Color(0xFF1A4FD6)]),
          boxShadow: const [
            BoxShadow(color: Color(0x405AA0FF), spreadRadius: 1),
            BoxShadow(color: Color(0x8C388CFF), blurRadius: 22, spreadRadius: 2),
            BoxShadow(color: Color(0x591F6EFF), blurRadius: 60, spreadRadius: 6),
            BoxShadow(color: Color(0xCC000000), blurRadius: 50, offset: Offset(0, 24), spreadRadius: -16),
          ],
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(r),
          child: Container(
            width: s,
            height: s,
            decoration: const BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF16408A), Color(0xFF0E2A63), Color(0xFF0A1636)])),
            child: Stack(alignment: Alignment.center, children: [
              Positioned(top: 0, left: 0, right: 0, height: s / 2, child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [P.white(0.2), P.white(0)])))),
              Image.asset('assets/images/poscura-logo.png', width: s * 0.65, height: s * 0.65),
              AnimatedBuilder(
                animation: c,
                builder: (_, _) {
                  final t = (c.value / 0.3).clamp(0.0, 1.0); // sweep, then rest
                  return Positioned(
                    left: -s / 3 + t * s * 1.66,
                    top: 0,
                    bottom: 0,
                    width: s / 3,
                    child: Transform(
                      transform: Matrix4.skewX(-0.21),
                      child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(colors: [P.white(0), P.white(0.3), P.white(0)]))),
                    ),
                  );
                },
              ),
            ]),
          ),
        ),
      ),
    ]);
  }
}

class _Field extends StatefulWidget {
  const _Field({required this.icon, required this.label, required this.controller, required this.short, this.obscure = false, this.trailing, this.keyboard});
  final IconData icon;
  final String label;
  final TextEditingController controller;
  final bool short;
  final bool obscure;
  final Widget? trailing;
  final TextInputType? keyboard;
  @override
  State<_Field> createState() => _FieldState();
}

class _FieldState extends State<_Field> {
  final focus = FocusNode();
  @override
  void initState() {
    super.initState();
    focus.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final on = focus.hasFocus;
    return AnimatedContainer(
      duration: const Duration(milliseconds: 200),
      height: widget.short ? 50 : 58,
      color: on ? P.primary.withValues(alpha: 0.06) : Colors.transparent,
      child: Stack(children: [
        Positioned(
          left: 0,
          top: 8,
          bottom: 8,
          child: AnimatedScale(
            scale: on ? 1 : 0,
            duration: const Duration(milliseconds: 200),
            child: Container(width: 3, decoration: const BoxDecoration(color: P.primary, borderRadius: BorderRadius.horizontal(right: Radius.circular(3)))),
          ),
        ),
        Padding(
          padding: const EdgeInsets.only(left: 16, right: 6),
          child: Row(children: [
            Icon(widget.icon, size: 18, color: on ? P.primary : P.mutedFg),
            const SizedBox(width: 12),
            Expanded(
              child: TextField(
                controller: widget.controller,
                focusNode: focus,
                obscureText: widget.obscure,
                keyboardType: widget.keyboard,
                cursorColor: P.primary,
                style: ts(14.5),
                decoration: InputDecoration(
                  border: InputBorder.none,
                  isDense: true,
                  contentPadding: const EdgeInsets.only(top: 6, bottom: 4),
                  labelText: widget.label,
                  labelStyle: ts(14.5, c: P.mutedFg.withValues(alpha: 0.8)),
                  floatingLabelStyle: ts(13, w: FontWeight.w500, c: on ? P.primary : P.mutedFg),
                ),
              ),
            ),
            ?widget.trailing,
          ]),
        ),
      ]),
    );
  }
}

class _SignInButton extends StatelessWidget {
  const _SignInButton({required this.label, required this.height, required this.onTap});
  final String label;
  final double height;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(999),
        gradient: const LinearGradient(colors: [Color(0xFF4FB8FF), P.primary, Color(0xFF1A5CFF)]),
        boxShadow: const [BoxShadow(color: Color(0xD91F8BFF), blurRadius: 36, offset: Offset(0, 16), spreadRadius: -12)],
      ),
      child: Material(
        type: MaterialType.transparency,
        child: InkWell(
          borderRadius: BorderRadius.circular(999),
          onTap: onTap,
          child: SizedBox(
            height: height,
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              Text(label, style: ts(16, w: FontWeight.w600, c: Colors.white)),
              const SizedBox(width: 6),
              const Icon(LucideIcons.arrowRight, size: 16, color: Colors.white),
            ]),
          ),
        ),
      ),
    );
  }
}

class _Social extends StatelessWidget {
  const _Social({required this.svg, required this.size});
  final String svg;
  final double size;
  @override
  Widget build(BuildContext context) => Material(
        color: P.white(0.04),
        shape: CircleBorder(side: BorderSide(color: P.white(0.09))),
        child: InkWell(
          customBorder: const CircleBorder(),
          onTap: () => context.go('/?demo=fresh'),
          child: SizedBox(width: size, height: size, child: Center(child: SvgPicture.string(svg, width: 22, height: 22))),
        ),
      );
}

/// Ambient light on phones: two breathing glows and the sweeping light arcs (top right and bottom).
class _Ambient extends StatelessWidget {
  const _Ambient();
  @override
  Widget build(BuildContext context) => IgnorePointer(
        child: Stack(children: [
          Positioned(right: -96, top: -128, child: Glow(size: 420, color: P.primary.withValues(alpha: 0.09))),
          Positioned(left: -96, bottom: -160, child: Glow(size: 380, color: P.primary.withValues(alpha: 0.06))),
          Positioned.fill(child: CustomPaint(painter: _ArcsPainter())),
        ]),
      );
}

/// Port of LightArcs.tsx: viewBox 400 × 860, the top layer anchored to the top, the bottom wave to the bottom.
class _ArcsPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // "xMidYMin slice" / "xMidYMax slice": scale to cover, centred horizontally
    final k = (size.width / 400) > (size.height / 860) ? size.width / 400 : size.height / 860;
    final dx = (size.width - 400 * k) / 2;

    Path p(List<double> v) {
      final path = Path()..moveTo(v[0], v[1]);
      for (var i = 2; i + 5 < v.length + 1; i += 6) {
        path.cubicTo(v[i], v[i + 1], v[i + 2], v[i + 3], v[i + 4], v[i + 5]);
      }
      return path;
    }

    final rimTop = ui.Gradient.linear(const Offset(400, 0), const Offset(0, 420), const [Color(0xFFBFE3FF), Color(0xFF5AA8FF), Color(0x003D8BFF)], const [0, 0.45, 1]);
    final rimBot = ui.Gradient.linear(const Offset(0, 0), const Offset(400, 0), const [Color(0x003D8BFF), Color(0xCC5AA8FF), Color(0xFFCFEAFF)], const [0, 0.55, 1]);
    final glow = Paint()..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5);

    // top layer
    canvas.save();
    canvas.translate(dx, 0);
    canvas.scale(k);
    final topEdge = p([400, 50, 330, 120, 230, 175, 120, 205, 70, 218, 30, 232, 0, 250]);
    canvas.drawPath(Path.from(topEdge)..lineTo(0, 0)..lineTo(400, 0)..close(),
        Paint()..shader = ui.Gradient.linear(const Offset(400, 0), const Offset(80, 520), const [Color(0x382B6FE8), Color(0x1A163F9C), Color(0x000B1D4D)], const [0, 0.55, 1]));
    canvas.drawPath(topEdge, Paint.from(glow)..style = PaintingStyle.stroke..strokeWidth = 7..shader = rimTop..color = const Color(0xE6FFFFFF));
    canvas.drawPath(topEdge, Paint()..style = PaintingStyle.stroke..strokeWidth = 1.6..shader = rimTop);
    final inner = p([400, 150, 320, 175, 250, 230, 190, 300, 140, 360, 70, 400, 0, 420]);
    canvas.drawPath(inner, Paint()..style = PaintingStyle.stroke..strokeWidth = 1..shader = rimTop..color = const Color(0x40FFFFFF));
    canvas.restore();

    // bottom wave
    canvas.save();
    canvas.translate(dx, size.height - 860 * k);
    canvas.scale(k);
    final bot = p([0, 850, 110, 862, 220, 812, 300, 782, 340, 767, 375, 760, 400, 757]);
    canvas.drawPath(Path.from(bot)..lineTo(400, 920)..lineTo(0, 920)..close(),
        Paint()..shader = ui.Gradient.linear(const Offset(400, 760), const Offset(0, 920), const [Color(0x2E2563EB), Color(0x000A1A44)]));
    canvas.drawPath(bot, Paint.from(glow)..style = PaintingStyle.stroke..strokeWidth = 7..shader = rimBot);
    canvas.drawPath(bot, Paint()..style = PaintingStyle.stroke..strokeWidth = 1.6..shader = rimBot);
    canvas.drawPath(p([90, 900, 180, 872, 280, 838, 400, 815]), Paint()..style = PaintingStyle.stroke..strokeWidth = 1..shader = rimBot..color = const Color(0x66FFFFFF));
    canvas.restore();
  }

  @override
  bool shouldRepaint(_ArcsPainter o) => false;
}

/// Wide screens: a full-height brand pane ending at the hinge — faint grid, soft glows, the live camera picture.
class _BrandPane extends StatelessWidget {
  const _BrandPane();
  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        border: Border(right: BorderSide(color: P.white(0.06))),
        gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFF0B1426), Color(0xFF080E1B), Color(0xFF060912)]),
      ),
      child: Stack(children: [
        Positioned.fill(child: CustomPaint(painter: _GridPainter())),
        Center(child: Glow(size: 460, color: P.primary.withValues(alpha: 0.08))),
        Positioned(right: -96, bottom: -128, child: Glow(size: 340, color: P.secondary.withValues(alpha: 0.05))),
        Column(children: [
          Expanded(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(28, 28, 28, 8),
              child: Center(
                child: AspectRatio(
                  aspectRatio: 3 / 4,
                  child: Container(
                    clipBehavior: Clip.antiAlias,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(28),
                      border: Border.all(color: P.white(0.08)),
                      boxShadow: const [BoxShadow(color: Color(0x73506EFF), blurRadius: 50, spreadRadius: -18)],
                    ),
                    child: Image.asset('assets/images/posture-good.jpg', fit: BoxFit.cover, alignment: const Alignment(0, -0.3)),
                  ),
                ),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(40, 0, 40, 28),
            child: Text.rich(
              TextSpan(style: ts(12, c: P.mutedFg, h: 1.6), children: [
                const TextSpan(text: 'For wellness and habit awareness only. Based on '),
                TextSpan(text: 'MediaPipe Pose', style: ts(12, c: P.fg.withValues(alpha: 0.8), h: 1.6)),
                const TextSpan(text: ' and '),
                TextSpan(text: 'Digital Photogrammetry', style: ts(12, c: P.fg.withValues(alpha: 0.8), h: 1.6)),
                const TextSpan(text: ' research.'),
              ]),
              textAlign: TextAlign.center,
            ),
          ),
        ]),
      ]),
    );
  }
}

class _GridPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size s) {
    final c = s.center(Offset.zero);
    for (double x = 0; x < s.width; x += 32) {
      for (double y = 0; y < s.height; y += 32) {
        final d = ((Offset(x, y) - c).distance / (s.shortestSide * 0.75)).clamp(0.0, 1.0);
        final a = 0.035 * (1 - d);
        if (a <= 0) continue;
        final paint = Paint()..color = P.white(a)..strokeWidth = 1;
        canvas.drawLine(Offset(x, y), Offset(x + 32, y), paint);
        canvas.drawLine(Offset(x, y), Offset(x, y + 32), paint);
      }
    }
  }

  @override
  bool shouldRepaint(_GridPainter o) => false;
}

const _googleMark = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'
    '<path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/>'
    '<path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/>'
    '<path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/>'
    '<path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>';
const _facebookMark = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="12" fill="#1877F2"/>'
    '<path fill="#fff" d="M16.7 15.5l.5-3.5h-3.3V9.8c0-1 .5-1.9 2-1.9h1.5v-3s-1.4-.2-2.7-.2c-2.8 0-4.5 1.7-4.5 4.7V12H7.1v3.5h3.1V24h3.8v-8.5h2.7z"/></svg>';
const _appleMark = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path fill="#fff" d="M16.4 12.7c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 0 0-3.8-2c-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9a5 5 0 0 0-4.2 2.6c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.4-.8 1.5 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5a11 11 0 0 0 1.4-2.9c0-.1-2.7-1.1-2.7-4.1zM13.9 5.1c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>';
