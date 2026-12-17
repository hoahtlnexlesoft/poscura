import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:material_ui/material_ui.dart';

import 'theme.dart';
import 'widgets/common.dart';

/// Screen-size classes, matching the React app's Tailwind variants.
class Layout {
  Layout(this.size);
  final Size size;
  /// ≥600 wide: navigation rail on the right (open foldables, tablets)
  bool get rail => size.width >= 600;
  /// wide landscape (≥800 × ≥600): two panes split at the hinge
  bool get land => size.width >= 800 && size.height >= 600 && size.width > size.height;
  /// short phones (iPhone SE): tighter spacing
  bool get short => size.height <= 740 && size.width < 600;
  static Layout of(BuildContext c) => Layout(MediaQuery.sizeOf(c));
}

const _tabs = [
  ('Dashboard', '/', LucideIcons.house),
  ('Monitor', '/monitor', LucideIcons.activity),
  ('Workout', '/workout', LucideIcons.dumbbell),
  ('Community', '/community', LucideIcons.users),
];

/// App chrome: top bar, bottom tab bar on phones, floating rail on the right on wide screens.
class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.location, required this.child});
  final String location;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final l = Layout.of(context);
    return Scaffold(
      backgroundColor: P.bg,
      drawer: const _Menu(),
      body: SafeArea(
        bottom: false,
        child: Stack(children: [
          Column(children: [
            _TopBar(showActions: !l.rail),
            Expanded(child: child),
            if (!l.rail) _BottomBar(location: location),
          ]),
          if (l.rail) Positioned(right: 12, top: 8, bottom: 16, child: _Rail(location: location)),
        ]),
      ),
    );
  }
}

class _RoundButton extends StatelessWidget {
  const _RoundButton({required this.icon, required this.onTap, this.badge});
  final IconData icon;
  final VoidCallback onTap;
  final String? badge;
  @override
  Widget build(BuildContext context) => Stack(clipBehavior: Clip.none, children: [
        Material(
          color: P.card,
          shape: CircleBorder(side: BorderSide(color: P.border)),
          child: InkWell(customBorder: const CircleBorder(), onTap: onTap, child: SizedBox(width: 38, height: 38, child: Icon(icon, size: 17, color: P.fg))),
        ),
        if (badge != null)
          Positioned(
            right: -3,
            top: -4,
            child: Container(
              constraints: const BoxConstraints(minWidth: 17),
              height: 17,
              padding: const EdgeInsets.symmetric(horizontal: 4),
              alignment: Alignment.center,
              decoration: BoxDecoration(color: P.destructive, borderRadius: BorderRadius.circular(99), border: Border.all(color: P.bg, width: 1.5)),
              child: Text(badge!, style: ts(10, w: FontWeight.w700, c: Colors.white, h: 1)),
            ),
          ),
      ]);
}

class _TopBar extends StatelessWidget {
  const _TopBar({required this.showActions});
  final bool showActions;
  @override
  Widget build(BuildContext context) {
    return Container(
      height: 56,
      padding: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(color: P.bg.withValues(alpha: 0.8), border: Border(bottom: BorderSide(color: P.border))),
      child: Row(children: [
        Builder(builder: (c) => _RoundButton(icon: LucideIcons.menu, onTap: () => Scaffold.of(c).openDrawer())),
        const SizedBox(width: 8),
        GestureDetector(
          onTap: () => context.go('/'),
          child: Row(children: [
            ClipRRect(borderRadius: BorderRadius.circular(8), child: Image.asset('assets/images/poscura-logo.png', width: 32, height: 32)),
            const SizedBox(width: 8),
            Text('Poscura', style: ts(14.5, w: FontWeight.w700)),
          ]),
        ),
        const Spacer(),
        if (showActions) ...[
          _RoundButton(icon: LucideIcons.clipboardList, onTap: () {}),
          const SizedBox(width: 8),
          _RoundButton(icon: LucideIcons.bell, onTap: () {}, badge: '3'),
        ],
      ]),
    );
  }
}

class _BottomBar extends StatelessWidget {
  const _BottomBar({required this.location});
  final String location;
  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(color: P.sidebar.withValues(alpha: 0.95), border: Border(top: BorderSide(color: P.white(0.06)))),
      padding: EdgeInsets.only(bottom: MediaQuery.paddingOf(context).bottom),
      child: Row(children: [for (final t in _tabs) Expanded(child: _TabItem(tab: t, active: location == t.$2))]),
    );
  }
}

class _TabItem extends StatelessWidget {
  const _TabItem({required this.tab, required this.active, this.rail = false});
  final (String, String, IconData) tab;
  final bool active;
  final bool rail;
  @override
  Widget build(BuildContext context) {
    final c = active ? P.primary : P.fg.withValues(alpha: 0.7);
    return InkWell(
      onTap: () => context.go(tab.$2),
      borderRadius: BorderRadius.circular(16),
      child: Padding(
        padding: EdgeInsets.symmetric(vertical: rail ? 8 : 10),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            width: rail ? 56 : null,
            height: rail ? 32 : 22,
            decoration: BoxDecoration(color: rail && active ? P.primary.withValues(alpha: 0.15) : null, borderRadius: BorderRadius.circular(99)),
            child: Icon(tab.$3, size: 20, color: c, shadows: active ? const [Shadow(color: P.primary, blurRadius: 8)] : null),
          ),
          const SizedBox(height: 4),
          Text(tab.$1, style: ts(10, w: FontWeight.w500, c: c)),
        ]),
      ),
    );
  }
}

class _Rail extends StatelessWidget {
  const _Rail({required this.location});
  final String location;
  BoxDecoration get _cap => BoxDecoration(
        color: P.sidebar.withValues(alpha: 0.85),
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: P.white(0.06)),
        boxShadow: const [BoxShadow(color: Color(0x99000000), blurRadius: 40, offset: Offset(0, 18), spreadRadius: -12)],
      );
  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 72,
      child: Column(children: [
        Container(
          decoration: _cap,
          padding: const EdgeInsets.symmetric(vertical: 14),
          child: Column(children: [
            IconButton(onPressed: () {}, icon: const Icon(LucideIcons.clipboardList, size: 19, color: P.fg)),
            const SizedBox(height: 10),
            Stack(clipBehavior: Clip.none, children: [
              IconButton(onPressed: () {}, icon: const Icon(LucideIcons.bell, size: 19, color: P.fg)),
              Positioned(right: 4, top: 2, child: Container(width: 16, height: 16, alignment: Alignment.center, decoration: const BoxDecoration(color: P.destructive, shape: BoxShape.circle), child: Text('3', style: ts(9.5, w: FontWeight.w700, c: Colors.white, h: 1)))),
            ]),
          ]),
        ),
        const Spacer(),
        Container(
          decoration: _cap,
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 4),
          child: Column(children: [for (final t in _tabs) Padding(padding: const EdgeInsets.symmetric(vertical: 4), child: _TabItem(tab: t, active: location == t.$2, rail: true))]),
        ),
        const Spacer(),
      ]),
    );
  }
}

/// Side menu: account items, plus the prototype's screen list (as the web viewer's sidebar).
class _Menu extends StatelessWidget {
  const _Menu();
  @override
  Widget build(BuildContext context) {
    const screens = [
      ('01', 'Sign in', '/login'),
      ('03a', 'Dashboard — First Login', '/?demo=fresh'),
      ('03b', 'Dashboard — have Plan but no schedule', '/?demo=none'),
      ('03c', 'Dashboard — have Plan in progress', '/?demo=today'),
      ('03d', 'Dashboard — remind mid-program check', '/?demo=mid'),
      ('03e', 'Dashboard — remind end-of-program check', '/?demo=final'),
    ];
    return Drawer(
      backgroundColor: P.bg,
      child: SafeArea(
        child: ListView(padding: const EdgeInsets.all(16), children: [
          Row(children: [
            ClipRRect(borderRadius: BorderRadius.circular(8), child: Image.asset('assets/images/poscura-logo.png', width: 28, height: 28)),
            const SizedBox(width: 8),
            Text('Poscura', style: ts(14, w: FontWeight.w700)),
          ]),
          const SizedBox(height: 20),
          Padding(padding: const EdgeInsets.only(left: 8, bottom: 8), child: Text('SCREENS', style: ts(11, w: FontWeight.w600, c: P.mutedFg, ls: 1.2))),
          for (final s in screens)
            ListTile(
              dense: true,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              leading: SizedBox(width: 34, child: Text(s.$1, style: ts(12.5, c: P.mutedFg))),
              title: Text(s.$2, style: ts(13.5, w: FontWeight.w500)),
              onTap: () {
                Navigator.of(context).pop();
                context.go(s.$3);
              },
            ),
        ]),
      ),
    );
  }
}

/// Placeholder for tabs that are not ported to Flutter yet.
class NotPortedYet extends StatelessWidget {
  const NotPortedYet({super.key, required this.title});
  final String title;
  @override
  Widget build(BuildContext context) => Center(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(title, style: ts(20, w: FontWeight.w700)),
          const SizedBox(height: 6),
          Text('Coming in the next Flutter batch', style: ts(13.5, c: P.mutedFg)),
        ]),
      );
}
