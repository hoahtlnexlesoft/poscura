import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:material_ui/material_ui.dart';

import 'screens/dashboard.dart';
import 'screens/login.dart';
import 'shell.dart';
import 'theme.dart';

void main() {
  LucideIcons.forceCompileTimeTreeShaking();
  runApp(const PoscuraApp());
}

final _router = GoRouter(
  initialLocation: '/login',
  routes: [
    GoRoute(path: '/login', pageBuilder: (c, s) => const NoTransitionPage(child: LoginScreen())),
    ShellRoute(
      builder: (c, s, child) => AppShell(location: s.uri.path, child: child),
      routes: [
        GoRoute(
          path: '/',
          pageBuilder: (c, s) {
            final demo = s.uri.queryParameters['demo'];
            return NoTransitionPage(child: Dashboard(key: ValueKey(demo), initial: homeStateFrom(demo)));
          },
        ),
        GoRoute(path: '/monitor', pageBuilder: (c, s) => const NoTransitionPage(child: NotPortedYet(title: 'Monitor'))),
        GoRoute(path: '/workout', pageBuilder: (c, s) => const NoTransitionPage(child: NotPortedYet(title: 'Workout'))),
        GoRoute(path: '/community', pageBuilder: (c, s) => const NoTransitionPage(child: NotPortedYet(title: 'Community'))),
      ],
    ),
  ],
);

class PoscuraApp extends StatelessWidget {
  const PoscuraApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp.router(
        title: 'Poscura',
        debugShowCheckedModeBanner: false,
        theme: poscuraTheme(),
        routerConfig: _router,
      );
}
