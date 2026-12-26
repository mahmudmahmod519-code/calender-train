import 'dart:async';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:training_mobile/core/networking/api_client.dart';
import 'package:training_mobile/core/services/app_update_service.dart';
import 'package:training_mobile/core/services/schedule_notification_service.dart';
import 'package:training_mobile/shared/models/schedule_item.dart';

class ScheduleScreen extends StatefulWidget {
  const ScheduleScreen({super.key});

  @override
  State<ScheduleScreen> createState() => _ScheduleScreenState();
}

class _ScheduleScreenState extends State<ScheduleScreen> {
  final ApiClient _api = ApiClient();
  List<ScheduleItem> _schedules = [];
  bool _isLoading = true;
  String? _error;
  Timer? _pollTimer;

  final DateTimeFormatter _formatter = DateTimeFormatter();

  @override
  void initState() {
    super.initState();
    _loadSchedule();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ScheduleNotificationService.instance.requestPermission();
      AppUpdateService.checkForUpdate(context);
    });
    _pollTimer = Timer.periodic(
      const Duration(seconds: 30),
      (_) => _loadSchedule(silent: true),
    );
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    super.dispose();
  }

  Future<void> _loadSchedule({bool silent = false}) async {
    if (!silent) {
      setState(() {
        _isLoading = true;
        _error = null;
      });
    }
    try {
      final list = await _api.getSchedule();
      final items = list
          .map((json) => ScheduleItem.fromJson(json as Map<String, dynamic>))
          .toList();

      List<String> changes = [];
      try {
        changes = await ScheduleNotificationService.instance
            .checkAndNotifyChanges(items);
      } catch (_) {}

      if (!mounted) return;
      setState(() {
        _schedules = items;
        _isLoading = false;
        _error = null;
      });

      if (changes.isNotEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(changes.join('\n')),
            backgroundColor: Colors.orange.shade800,
            duration: const Duration(seconds: 5),
          ),
        );
      }
    } catch (e) {
      if (!mounted || silent) return;
      setState(() {
        _error = 'فشل في تحميل المواعيد: $e';
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('مواعيد التمرين'),
        centerTitle: true,
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadSchedule,
          ),
          IconButton(
            icon: const Icon(Icons.receipt_long),
            onPressed: () =>
                Navigator.pushNamed(context, '/subscription'),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadSchedule,
        child: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : _error != null
                ? Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(_error!,
                            style: const TextStyle(color: Colors.red)),
                        const SizedBox(height: 16),
                        ElevatedButton(
                          onPressed: _loadSchedule,
                          child: const Text('محاولة مرة أخرى'),
                        ),
                      ],
                    ),
                  )
                : _schedules.isEmpty
                    ? const Center(child: Text('لا توجد مواعيد محددة'))
                    : ListView.builder(
                        itemCount: _schedules.length,
                        itemBuilder: (context, index) {
                          final item = _schedules[index];
                          return Card(
                            margin: const EdgeInsets.symmetric(
                                horizontal: 16, vertical: 8),
                            child: ListTile(
                              leading: CircleAvatar(
                                backgroundColor: item.isCancelled
                                    ? Colors.red.shade100
                                    : Colors.green.shade100,
                                child: Icon(
                                  item.isCancelled
                                      ? Icons.event_busy
                                      : Icons.event_available,
                                  color: item.isCancelled
                                      ? Colors.red
                                      : Colors.green,
                                ),
                              ),
                              title: Text(
                                item.dayNameAr,
                                style: const TextStyle(
                                    fontWeight: FontWeight.bold),
                              ),
                              subtitle: Column(
                                crossAxisAlignment:
                                    CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'الوقت: ${_formatter.formatTime(item.time)}',
                                  ),
                                  Text(
                                    'الحالة: ${item.statusAr}',
                                    style: TextStyle(
                                      color: item.isCancelled
                                          ? Colors.red
                                          : Colors.green,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                  if (item.notes != null &&
                                      item.notes!.isNotEmpty)
                                    Text('ملاحظات: ${item.notes}'),
                                ],
                              ),
                              trailing: item.isCancelled
                                  ? const Text('ملغي',
                                      style: TextStyle(
                                          color: Colors.red,
                                          fontWeight: FontWeight.bold))
                                  : const Text('محدد',
                                      style: TextStyle(
                                          color: Colors.green,
                                          fontWeight: FontWeight.bold)),
                            ),
                          );
                        },
                      ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () =>
            Navigator.pushNamed(context, '/subscription'),
        child: const Icon(Icons.add),
      ),
    );
  }
}

// Simple formatter helper
class DateTimeFormatter {
  String formatTime(DateTime dateTime) {
    return DateFormat('hh:mm a', 'ar').format(dateTime);
  }

  String formatDate(DateTime dateTime) {
    return DateFormat('yyyy-MM-dd', 'ar').format(dateTime);
  }
}
