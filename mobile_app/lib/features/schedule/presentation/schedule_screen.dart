import 'dart:async';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:training_mobile/app.dart';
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
            backgroundColor: AppColors.warning,
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
            duration: const Duration(seconds: 5),
          ),
        );
      }
    } catch (e) {
      if (!mounted || silent) return;
      setState(() {
        _error = 'تعذر تحميل المواعيد، تأكد من الاتصال بالإنترنت.';
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('مواعيد التمرين'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            tooltip: 'تحديث',
            onPressed: _loadSchedule,
          ),
        ],
      ),
      body: RefreshIndicator(
        color: AppColors.primary,
        onRefresh: _loadSchedule,
        child: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : _error != null
                ? ListView(
                    children: [
                      const SizedBox(height: 120),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 24),
                        child: Column(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(20),
                              decoration: BoxDecoration(
                                color: AppColors.dangerBg,
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(
                                  color: AppColors.danger.withOpacity(0.25),
                                ),
                              ),
                              child: Text(
                                _error!,
                                textAlign: TextAlign.center,
                                style: const TextStyle(
                                  color: AppColors.danger,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                            const SizedBox(height: 16),
                            ElevatedButton(
                              onPressed: _loadSchedule,
                              child: const Padding(
                                padding: EdgeInsets.symmetric(
                                    horizontal: 24, vertical: 12),
                                child: Text('محاولة مرة أخرى'),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  )
                : _schedules.isEmpty
                    ? const Center(
                        child: Text(
                          'لا توجد مواعيد محددة حالياً',
                          style: TextStyle(color: AppColors.textMuted),
                        ),
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.fromLTRB(16, 16, 16, 96),
                        itemCount: _schedules.length + 1,
                        itemBuilder: (context, index) {
                          if (index == 0) {
                            return Container(
                              margin: const EdgeInsets.only(bottom: 16),
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                gradient: const LinearGradient(
                                  colors: [
                                    AppColors.primary,
                                    AppColors.primaryDark,
                                  ],
                                  begin: Alignment.topRight,
                                  end: Alignment.bottomLeft,
                                ),
                                borderRadius: BorderRadius.circular(16),
                              ),
                              child: const Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'الجدول الأسبوعي للتدريب',
                                    style: TextStyle(
                                      color: Colors.white,
                                      fontSize: 17,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                  SizedBox(height: 4),
                                  Text(
                                    'اسحب للأسفل لتحديث المواعيد ومتابعة حالة الفريق الكبير والصغير.',
                                    style: TextStyle(
                                      color: Color(0xFFCCFBF1),
                                      fontSize: 12.5,
                                    ),
                                  ),
                                ],
                              ),
                            );
                          }

                          final item = _schedules[index - 1];
                          final isAllCancelled = item.isCancelledAll;
                          final isPartial = item.isPartiallyCancelled;

                          final statusColor = isAllCancelled
                              ? AppColors.danger
                              : (isPartial
                                  ? AppColors.warning
                                  : AppColors.success);
                          final statusBg = isAllCancelled
                              ? AppColors.dangerBg
                              : (isPartial
                                  ? AppColors.warningBg
                                  : AppColors.successBg);

                          return Container(
                            margin: const EdgeInsets.only(bottom: 12),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(color: AppColors.border),
                            ),
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(16),
                              child: IntrinsicHeight(
                                child: Row(
                                  crossAxisAlignment:
                                      CrossAxisAlignment.stretch,
                                  children: [
                                    Container(width: 5, color: statusColor),
                                    Expanded(
                                      child: Padding(
                                        padding: const EdgeInsets.all(16),
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Row(
                                              mainAxisAlignment:
                                                  MainAxisAlignment
                                                      .spaceBetween,
                                              children: [
                                                Text(
                                                  item.dayNameAr,
                                                  style: const TextStyle(
                                                    fontSize: 17,
                                                    fontWeight: FontWeight.bold,
                                                    color:
                                                        AppColors.textPrimary,
                                                  ),
                                                ),
                                                Container(
                                                  padding: const EdgeInsets
                                                      .symmetric(
                                                      horizontal: 10,
                                                      vertical: 4),
                                                  decoration: BoxDecoration(
                                                    color: statusBg,
                                                    borderRadius:
                                                        BorderRadius.circular(
                                                            999),
                                                    border: Border.all(
                                                      color: statusColor
                                                          .withOpacity(0.3),
                                                    ),
                                                  ),
                                                  child: Row(
                                                    mainAxisSize:
                                                        MainAxisSize.min,
                                                    children: [
                                                      Container(
                                                        width: 7,
                                                        height: 7,
                                                        decoration:
                                                            BoxDecoration(
                                                          color: statusColor,
                                                          shape:
                                                              BoxShape.circle,
                                                        ),
                                                      ),
                                                      const SizedBox(width: 6),
                                                      Text(
                                                        item.badgeTextAr,
                                                        style: TextStyle(
                                                          color: statusColor,
                                                          fontSize: 12,
                                                          fontWeight:
                                                              FontWeight.bold,
                                                        ),
                                                      ),
                                                    ],
                                                  ),
                                                ),
                                              ],
                                            ),
                                            const SizedBox(height: 8),
                                            Text(
                                              'الوقت: ${_formatter.formatTime(item.time)}',
                                              style: const TextStyle(
                                                fontSize: 14,
                                                fontWeight: FontWeight.w600,
                                                color: AppColors.primary,
                                              ),
                                            ),
                                            const SizedBox(height: 4),
                                            Text(
                                              'الحالة: ${item.statusAr}',
                                              style: TextStyle(
                                                fontSize: 13,
                                                fontWeight: FontWeight.w600,
                                                color: statusColor,
                                              ),
                                            ),
                                            if (item.scopeHintAr != null) ...[
                                              const SizedBox(height: 8),
                                              Container(
                                                width: double.infinity,
                                                padding:
                                                    const EdgeInsets.symmetric(
                                                        horizontal: 10,
                                                        vertical: 6),
                                                decoration: BoxDecoration(
                                                  color: AppColors.warningBg,
                                                  borderRadius:
                                                      BorderRadius.circular(8),
                                                  border: Border.all(
                                                    color: AppColors.warning
                                                        .withOpacity(0.25),
                                                  ),
                                                ),
                                                child: Text(
                                                  item.scopeHintAr!,
                                                  style: const TextStyle(
                                                    color: AppColors.warning,
                                                    fontSize: 12,
                                                    fontWeight: FontWeight.w600,
                                                  ),
                                                ),
                                              ),
                                            ],
                                            if (item.notes != null &&
                                                item.notes!.isNotEmpty) ...[
                                              const SizedBox(height: 8),
                                              Text(
                                                item.notes!,
                                                style: const TextStyle(
                                                  fontSize: 13,
                                                  color: AppColors.textMuted,
                                                ),
                                              ),
                                            ],
                                          ],
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          );
                        },
                      ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Navigator.pushNamed(context, '/subscription'),
        label: const Text(
          'تسجيل اشتراك',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
      ),
    );
  }
}

class DateTimeFormatter {
  String formatTime(DateTime dateTime) {
    return DateFormat('hh:mm a', 'ar').format(dateTime);
  }

  String formatDate(DateTime dateTime) {
    return DateFormat('yyyy-MM-dd', 'ar').format(dateTime);
  }
}
