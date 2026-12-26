class ScheduleItem {
  final String id;
  final String dayOfWeek;
  final DateTime time;
  final bool isActive;
  final String status; // 'SCHEDULED' or 'CANCELLED'
  final String cancelledScope; // 'NONE' | 'ALL' | 'SENIOR' | 'JUNIOR'
  final String? notes;
  final String? updatedBy;
  final DateTime? updatedAt;
  final DateTime? createdAt;

  ScheduleItem({
    required this.id,
    required this.dayOfWeek,
    required this.time,
    required this.isActive,
    required this.status,
    this.cancelledScope = 'NONE',
    this.notes,
    this.updatedBy,
    this.updatedAt,
    this.createdAt,
  });

  factory ScheduleItem.fromJson(Map<String, dynamic> json) {
    final status = json['status'] as String? ?? 'SCHEDULED';
    final rawScope = (json['cancelledScope'] as String?)?.toUpperCase();
    final scope = (rawScope != null && rawScope.isNotEmpty)
        ? rawScope
        : (status == 'CANCELLED' ? 'ALL' : 'NONE');
    return ScheduleItem(
      id: json['id'] as String,
      dayOfWeek: json['dayOfWeek'] as String,
      time: DateTime.parse(json['time'] as String).toLocal(),
      isActive: json['isActive'] as bool? ?? true,
      status: status,
      cancelledScope: scope,
      notes: json['notes'] as String?,
      updatedBy: json['updatedBy'] as String?,
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'] as String)
          : null,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'] as String)
          : null,
    );
  }

  bool get isCancelledAll =>
      cancelledScope == 'ALL' ||
      (status == 'CANCELLED' && cancelledScope == 'NONE');
  bool get isCancelledSenior => cancelledScope == 'SENIOR';
  bool get isCancelledJunior => cancelledScope == 'JUNIOR';
  bool get isPartiallyCancelled => isCancelledSenior || isCancelledJunior;
  bool get isCancelled => isCancelledAll;
  bool get isScheduled => !isCancelledAll && !isPartiallyCancelled;

  String get dayNameAr {
    switch (dayOfWeek) {
      case 'SATURDAY': return 'السبت';
      case 'MONDAY': return 'الاثنين';
      case 'WEDNESDAY': return 'الأربعاء';
      case 'FRIDAY': return 'الجمعة';
      default: return dayOfWeek;
    }
  }

  String get statusAr {
    if (isCancelledAll) return 'ملغي للكل';
    if (isCancelledSenior) return 'ملغي للفريق الكبير فقط';
    if (isCancelledJunior) return 'ملغي للفريق الصغير فقط';
    return 'محدد للكل';
  }

  String get badgeTextAr {
    if (isCancelledAll) return 'ملغي للكل';
    if (isCancelledSenior) return 'الكبير ملغي';
    if (isCancelledJunior) return 'الصغير ملغي';
    return 'محدد';
  }

  String? get scopeHintAr {
    if (isCancelledSenior) return 'الفريق الصغير يتمرن في موعده';
    if (isCancelledJunior) return 'الفريق الكبير يتمرن في موعده';
    return null;
  }
}
