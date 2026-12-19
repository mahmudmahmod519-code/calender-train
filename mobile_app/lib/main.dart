import 'package:flutter/material.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:training_mobile/app.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await initializeDateFormatting('ar', null);
  } catch (e) {
    debugPrint('Date formatting init failed: $e');
  }
  runApp(const TrainingApp());
}
