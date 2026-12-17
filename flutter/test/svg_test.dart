import 'package:flutter_svg/flutter_svg.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:poscura/widgets/body_map.dart';

void main() {
  testWidgets('body svg parses', (t) async {
    final m = BodyMap(parts: const {'head': Level.moderate});
    final svg = m.svgForTest();
    final info = await vg.loadPicture(SvgStringLoader(svg), null);
    expect(info.size.width, greaterThan(0));
  });
}
