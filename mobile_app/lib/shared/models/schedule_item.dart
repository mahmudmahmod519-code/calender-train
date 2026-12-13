class ScheduleItem {
  final String id;
  final String dayOfWeek;
  final DateTime time;
  final bool isActive;
  final String status; // 'SCHEDULED' or 'CANCELLED'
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
    this.notes,
    this.updatedBy,
    this.updatedAt,
    this.createdAt,
  });

  factory ScheduleItem.fromJson(Map<String, dynamic> json) {
    return ScheduleItem(
      id: json['id'] as String,
      dayOfWeek: json['dayOfWeek'] as String,
      time: DateTime.parse(json['time'] as String).toLocal(),
      isActive: json['isActive'] as bool? ?? true,
      status: json['status'] as String? ?? 'SCHEDULED',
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

  bool get isCancelled => status == 'CANCELLED';
  bool get isScheduled => status == 'SCHEDULED';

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
    switch (status) {
      case 'CANCELLED': return 'ملغي';
      case 'SCHEDULED': return 'محدد';
      default: return status;
    }
  }
}
