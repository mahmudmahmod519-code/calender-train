import 'dart:convert';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';
import 'package:training_mobile/shared/models/schedule_item.dart';

class ScheduleNotificationService {
  ScheduleNotificationService._();

  static final ScheduleNotificationService instance =
      ScheduleNotificationService._();

  static const MethodChannel _channel =
      MethodChannel('com.training.training_mobile/notifications');

  int _nextId = 1;
  bool _permissionRequested = false;

  Future<void> requestPermission() async {
    if (_permissionRequested) return;
    _permissionRequested = true;
    try {
      await _channel.invokeMethod('requestPermission');
    } catch (_) {
      // Never crash the app if notifications are unavailable.
    }
  }

  /// Compares [current] schedules with the last saved snapshot.
  /// Shows a native Android notification for any cancelled, reactivated,
  /// or rescheduled day, saves the new snapshot, and returns Arabic messages.
  Future<List<String>> checkAndNotifyChanges(List<ScheduleItem> current) async {
    final messages = <String>[];
    try {
      final rawPrevious = await _channel.invokeMethod<String>('getSnapshot');

      final currentMap = <String, Map<String, String>>{};
      for (final item in current) {
        currentMap[item.dayOfWeek] = {
          'status': item.status,
          'scope': item.cancelledScope,
          'time':
              '${item.time.hour.toString().padLeft(2, '0')}:${item.time.minute.toString().padLeft(2, '0')}',
        };
      }

      if (rawPrevious != null && rawPrevious.isNotEmpty) {
        final previousMap = (jsonDecode(rawPrevious) as Map<String, dynamic>)
            .map((k, v) => MapEntry(k, Map<String, dynamic>.from(v as Map)));

        for (final item in current) {
          final prev = previousMap[item.dayOfWeek];
          if (prev == null) continue;

          final prevStatus = prev['status'] as String? ?? 'SCHEDULED';
          final prevScope = prev['scope'] as String? ??
              (prevStatus == 'CANCELLED' ? 'ALL' : 'NONE');
          final prevTime = prev['time'] as String? ?? '';
          final newTimeKey = currentMap[item.dayOfWeek]!['time']!;
          final formattedTime = DateFormat('hh:mm a', 'ar').format(item.time);

          if (prevScope != item.cancelledScope || prevStatus != item.status) {
            if (item.isCancelledAll) {
              const title = 'تم إلغاء التمرين للكل';
              final body = 'تم إلغاء تمرين يوم ${item.dayNameAr} للفريقين (الكبير والصغير)';
              messages.add(body);
              await showNotification(title: title, body: body);
            } else if (item.isCancelledSenior) {
              const title = 'إلغاء تمرين الفريق الكبير';
              final body =
                  'تم إلغاء تمرين يوم ${item.dayNameAr} للفريق الكبير فقط — الفريق الصغير يتمرن في موعده';
              messages.add(body);
              await showNotification(title: title, body: body);
            } else if (item.isCancelledJunior) {
              const title = 'إلغاء تمرين الفريق الصغير';
              final body =
                  'تم إلغاء تمرين يوم ${item.dayNameAr} للفريق الصغير فقط — الفريق الكبير يتمرن في موعده';
              messages.add(body);
              await showNotification(title: title, body: body);
            } else {
              const title = 'تم إعادة تفعيل التمرين للكل';
              final body =
                  'عاد تمرين يوم ${item.dayNameAr} للكل الساعة $formattedTime';
              messages.add(body);
              await showNotification(title: title, body: body);
            }
          } else if (prevTime.isNotEmpty && prevTime != newTimeKey) {
            const title = 'تم تعديل موعد التمرين';
            final body =
                'تغير موعد تمرين يوم ${item.dayNameAr} إلى الساعة $formattedTime';
            messages.add(body);
            await showNotification(title: title, body: body);
          }
        }
      }

      await _channel.invokeMethod('saveSnapshot', {
        'data': jsonEncode(currentMap),
      });
    } catch (_) {
      // Fail silently so schedule loading never breaks.
    }
    return messages;
  }

  Future<void> showNotification({
    required String title,
    required String body,
  }) async {
    try {
      await _channel.invokeMethod('showNotification', {
        'title': title,
        'body': body,
        'id': _nextId++,
      });
    } catch (_) {
      // Fail silently so UI/polling never crashes.
    }
  }
}
