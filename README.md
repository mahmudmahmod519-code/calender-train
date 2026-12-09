# calender-train

نظام إدارة التمرين والاشتراكات للاعبين — consists من:

- **Backend (NestJS + PostgreSQL)** — في مجلد `backend/`
  - إدارة مواعيد التمرين (تعديل الوقت، إلغاء/تفعيل)
  - تسجيل اشتراكات اللاعبين
  - تصدير البيانات إلى CSV/Excel جاهز للطباعة
- **Mobile App (Flutter / Dart)** — في مجلد `mobile_app/`
  - تطبيق موبايل (APK) للاعبين لعرض المواعيد وتسجيل الاشتراكات
  - GitHub Actions لبناء الـ APK وتشغيل الاختبارات تلقائيًا

## الهيكل

```
backend/      # NestJS API + لوحة الأدمن
mobile_app/   # Flutter تطبيق اللاعبين (APK)
```

## التشغيل

### Backend
```bash
cd backend
npm install
npm run start:dev
```

### Mobile
```bash
cd mobile_app
flutter pub get
flutter run
```
