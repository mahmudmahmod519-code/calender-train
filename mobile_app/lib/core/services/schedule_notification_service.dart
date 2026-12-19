import 'dart:convert';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:intl/intl.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:training_mobile/shared/models/schedule_item.dart';

class ScheduleNotificationService {
  ScheduleNotificationService._();

  static final ScheduleNotificationService instance =
      ScheduleNotificationService._();

  static const String _prefsKey = 'last_schedule_snapshot';
  static const String _channelId = 'schedule_changes_channel';
  static const String _channelName = 'تغييرات مواعيد التمرين';
  static const String _channelDescription =
      'إشعارات عند تعديل موعد التمرين أو إلغاء يوم';

  final FlutterLocalNotificationsPlugin _plugin =
      FlutterLocalNotificationsPlugin();
  bool _initialized = false;
  int _nextId = 1;

  Future<void> init() async {
    if (_initialized) return;

    try {
      const androidSettings =
          AndroidInitializationSettings('@mipmap/ic_launcher');
      const initSettings = InitializationSettings(android: androidSettings);

      await _plugin.initialize(initSettings);

      final androidImpl = _plugin.resolvePlatformSpecificImplementation<
          AndroidFlutterLocalNotificationsPlugin>();
      await androidImpl?.requestNotificationsPermission();

      _initialized = true;
    } catch (_) {
      // Never crash the app if notifications fail to initialize on a device.
    }
  }

  /// Compares [current] schedules with the last saved snapshot.
  /// Shows a local notification for any cancelled, reactivated, or rescheduled day,
  /// saves the new snapshot, and returns human-readable Arabic change messages.
  Future<List<String>> checkAndNotifyChanges(List<ScheduleItem> current) async {
    final prefs = await SharedPreferences.getInstance();
    final rawPrevious = prefs.getString(_prefsKey);

    final currentMap = <String, Map<String, String>>{};
    for (final item in current) {
      currentMap[item.dayOfWeek] = {
        'status': item.status,
        'time': '${item.time.hour.toString().padLeft(2, '0')}:${item.time.minute.toString().padLeft(2, '0')}',
      };
    }

    final messages = <String>[];

    if (rawPrevious != null && rawPrevious.isNotEmpty) {
      final previousMap = (jsonDecode(rawPrevious) as Map<String, dynamic>)
          .map((k, v) => MapEntry(k, Map<String, dynamic>.from(v as Map)));

      for (final item in current) {
        final prev = previousMap[item.dayOfWeek];
        if (prev == null) continue;

        final prevStatus = prev['status'] as String? ?? 'SCHEDULED';
        final prevTime = prev['time'] as String? ?? '';
        final newTimeKey = currentMap[item.dayOfWeek]!['time']!;
        final formattedTime = DateFormat('hh:mm a', 'ar').format(item.time);

        if (prevStatus != item.status) {
          if (item.isCancelled) {
            final title = 'تم إلغاء التمرين';
            final body = 'تم إلغاء تمرين يوم ${item.dayNameAr}';
            messages.add(body);
            await showNotification(title: title, body: body);
          } else if (item.isScheduled) {
            final title = 'تم إعادة تفعيل التمرين';
            final body =
                'عاد تمرين يوم ${item.dayNameAr} الساعة $formattedTime';
            messages.add(body);
            await showNotification(title: title, body: body);
          }
        } else if (prevTime.isNotEmpty && prevTime != newTimeKey) {
          final title = 'تم تعديل موعد التمرين';
          final body =
              'تغير موعد تمرين يوم ${item.dayNameAr} إلى الساعة $formattedTime';
          messages.add(body);
          await showNotification(title: title, body: body);
        }
      }
    }

    await prefs.setString(_prefsKey, jsonEncode(currentMap));
    return messages;
  }

  Future<void> showNotification({
    required String title,
    required String body,
  }) async {
    try {
      if (!_initialized) {
        await init();
      }
      if (!_initialized) return;

      const androidDetails = AndroidNotificationDetails(
        _channelId,
        _channelName,
        channelDescription: _channelDescription,
        importance: Importance.high,
        priority: Priority.high,
        icon: '@mipmap/ic_launcher',
      );
      const details = NotificationDetails(android: androidDetails);

      await _plugin.show(_nextId++, title, body, details);
    } catch (_) {
      // Fail silently so UI/polling never crashes.
    }
  }
}
