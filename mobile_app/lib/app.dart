import 'package:flutter/material.dart';
import 'package:training_mobile/features/schedule/presentation/schedule_screen.dart';
import 'package:training_mobile/features/subscriptions/presentation/subscription_form_screen.dart';

class TrainingApp extends StatelessWidget {
  const TrainingApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'التدريب',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primarySwatch: Colors.green,
        useMaterial3: true,
        fontFamily: 'Cairo',
      ),
      initialRoute: '/',
      routes: {
        '/': (context) => const ScheduleScreen(),
        '/subscription': (context) => const SubscriptionFormScreen(),
      },
    );
  }
}
