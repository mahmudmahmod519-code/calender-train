class ApiConfig {
  // Change this to your deployed backend URL for production
  static const String baseUrl = 'https://slides-familiar-saturday-raising.trycloudflare.com'; // Cloudflare Tunnel URL
  // static const String baseUrl = 'http://localhost:3000'; // iOS simulator
  // static const String baseUrl = 'https://your-backend.com'; // Production

  static const String scheduleEndpoint = '/schedule';
  static const String subscriptionsEndpoint = '/subscriptions';
  static const String authLoginEndpoint = '/auth/login';
  static const String appVersionEndpoint = '/app/version';
}
