# تدريب موبايل (Flutter)

تطبيق موبايل للاعبين لعرض مواعيد التمرين وتسجيل الاشتراكات.

## المتطلبات
- Flutter SDK (3.0.0 أو أحدث)
- Dart SDK

## التشغيل

```bash
#进入 المشروع
cd mobile_app

# تثبيت الحزم
flutter pub get

# تشغيل على محاكي أو جهاز متصل
flutter run

# بناء APK للإصدار
flutter build apk --release
```

## الإعداد
قبل التشغيل، عدل رابط السيرفر في:
`lib/core/config/api_config.dart`

```dart
static const String baseUrl = 'http://10.0.2.2:3000'; // Android emulator
// static const String baseUrl = 'http://localhost:3000'; // iOS
// static const String baseUrl = 'https://your-backend.com'; // Production
```

## هيكل المشروع
```
lib/
  main.dart                 # نقطة الدخول
  app.dart                  # إعداد MaterialApp والمسارات
  core/
    config/
      api_config.dart       # إعدادات API
    networking/
      api_client.dart       # عميل Dio للتواصل مع الـ Backend
  shared/
    models/
      schedule_item.dart    # نموذج الموعد
      subscription.dart     # نموذج الاشتراك
  features/
    schedule/
      presentation/
        schedule_screen.dart  # شاشة عرض المواعيد
    subscriptions/
      presentation/
        subscription_form_screen.dart  # شاشة تسجيل الاشتراك
```

## الميزات
- عرض مواعيد التمرين (السبت، الاثنين، الأربعاء، الجمعة)
- عرض حالة التمرين (محدد / ملغي) بوضوح
- تحديث تلقائي عند فتح الشاشة أو السحب للتجديد (Pull-to-refresh)
- تسجيل اشتراك جديد (اسم اللاعب، عدد الأيام، السعر، تاريخ ووقت الدفع بالضبط)
- إرسال البيانات إلى الـ Backend (NestJS)

## backend المطلوب
يجب أن يكون Backend (NestJS) يعمل ويتم الوصول إليه عبر الرابط المحدد في `api_config.dart`.
