class ApiConfig {
  // Change this to your deployed backend URL for production
  static const String baseUrl = 'http://10.0.2.2:3000'; // Android emulator
  // static const String baseUrl = 'http://localhost:3000'; // iOS simulator
  // static const String baseUrl = 'https://your-backend.com'; // Production

  static const String scheduleEndpoint = '/schedule';
  static const String subscriptionsEndpoint = '/subscriptions';
  static const String authLoginEndpoint = '/auth/login';
}
