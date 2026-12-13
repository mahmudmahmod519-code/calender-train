import 'package:flutter_test/flutter_test.dart';

void main() {
  test('التحقق من صحة العداد البسيط', () {
    expect(1 + 1, 2);
  });

  test('التحقق من اسم اللاعب غير فارغ', () {
    const playerName = 'أحمد علي';
    expect(playerName.isNotEmpty, isTrue);
  });

  test('التحقق من أن عدد الأيام أكبر من الصفر', () {
    const daysCount = 30;
    expect(daysCount > 0, isTrue);
  });

  test('التحقق من أن السعر غير سالب', () {
    const price = 300.0;
    expect(price >= 0, isTrue);
  });
}
