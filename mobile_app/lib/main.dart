import 'package:flutter/material.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:training_mobile/app.dart';
import 'package:training_mobile/core/services/schedule_notification_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await initializeDateFormatting('ar', null);
  await ScheduleNotificationService.instance.init();
  runApp(const TrainingApp());
}
