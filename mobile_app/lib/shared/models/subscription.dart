class Subscription {
  final String id;
  final String playerName;
  final int daysCount;
  final double price;
  final DateTime paidAt;
  final String? notes;
  final DateTime createdAt;

  Subscription({
    required this.id,
    required this.playerName,
    required this.daysCount,
    required this.price,
    required this.paidAt,
    this.notes,
    required this.createdAt,
  });

  factory Subscription.fromJson(Map<String, dynamic> json) {
    return Subscription(
      id: json['id'] as String,
      playerName: json['playerName'] as String,
      daysCount: json['daysCount'] as int,
      price: (json['price'] as num).toDouble(),
      paidAt: DateTime.parse(json['paidAt'] as String).toLocal(),
      notes: json['notes'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String).toLocal(),
    );
  }
}
