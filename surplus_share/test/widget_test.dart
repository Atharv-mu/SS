import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:surplus_share/main.dart';

void main() {
  testWidgets('App smoke test', (WidgetTester tester) async {
    // Build our app and trigger a frame.
    await tester.pumpWidget(
      const ProviderScope(
        child: SurplusShareApp(),
      ),
    );

    // Verify home browse header title renders successfully
    expect(find.text('SurplusShare'), findsOneWidget);
  });
}
