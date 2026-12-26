class ApiConfig {
  // Change this to your deployed backend URL for production
  static const String baseUrl = 'https://train-88f273c7.reverhost.com'; // Production (Reverhost)
  // static const String baseUrl = 'http://localhost:3000'; // iOS simulator
  // static const String baseUrl = 'https://your-backend.com'; // Production

  static const String scheduleEndpoint = '/schedule';
  static const String subscriptionsEndpoint = '/subscriptions';
  static const String authLoginEndpoint = '/auth/login';
  static const String appVersionEndpoint = '/app/version';

  // Must match version in pubspec.yaml (e.g., 1.0.0+1)
  static const String appVersion = '1.0.0';
  static const int appBuildNumber = 1;
}
