import 'package:dio/dio.dart';
import '../config/api_config.dart';

class ApiClient {
  final Dio _dio = Dio(BaseOptions(
    baseUrl: ApiConfig.baseUrl,
    connectTimeout: const Duration(seconds: 15),
    receiveTimeout: const Duration(seconds: 15),
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  ));

  // GET schedule (public - for players)
  Future<List<dynamic>> getSchedule() async {
    final response = await _dio.get(ApiConfig.scheduleEndpoint);
    return response.data as List<dynamic>;
  }

  // POST subscription (public - for players)
  Future<Map<String, dynamic>> createSubscription({
    required String playerName,
    required int daysCount,
    required double price,
    required String paidAt, // ISO 8601 string
    String? notes,
  }) async {
    final response = await _dio.post(
      ApiConfig.subscriptionsEndpoint,
      data: {
        'playerName': playerName,
        'daysCount': daysCount,
        'price': price,
        'paidAt': paidAt,
        if (notes != null && notes.isNotEmpty) 'notes': notes,
      },
    );
    return response.data;
  }

  // GET app version info (public - for update checks)
  Future<Map<String, dynamic>> getAppVersion() async {
    final response = await _dio.get(ApiConfig.appVersionEndpoint);
    return Map<String, dynamic>.from(response.data as Map);
  }

  // POST login (admin)
  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final response = await _dio.post(
      ApiConfig.authLoginEndpoint,
      data: {
        'email': email,
        'password': password,
      },
    );
    return response.data;
  }
}
