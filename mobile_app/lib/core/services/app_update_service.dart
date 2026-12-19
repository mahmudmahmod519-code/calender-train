import 'package:flutter/material.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:training_mobile/core/networking/api_client.dart';
import 'package:url_launcher/url_launcher.dart';

class AppUpdateService {
  AppUpdateService._();

  static bool _checkedThisSession = false;

  static Future<void> checkForUpdate(BuildContext context) async {
    if (_checkedThisSession) return;
    _checkedThisSession = true;

    try {
      final api = ApiClient();
      final info = await PackageInfo.fromPlatform();
      final localBuild = int.tryParse(info.buildNumber) ?? 1;

      final remote = await api.getAppVersion();
      final remoteBuild = (remote['buildNumber'] as num?)?.toInt() ?? localBuild;
      final remoteVersion = remote['version'] as String? ?? info.version;
      final forceUpdate = remote['forceUpdate'] as bool? ?? false;
      final downloadUrl = remote['downloadUrl'] as String? ?? '';
      final message = remote['message'] as String? ?? 'يتوفر تحديث جديد للتطبيق';

      if (remoteBuild <= localBuild || !context.mounted) return;

      await showDialog<void>(
        context: context,
        barrierDismissible: !forceUpdate,
        builder: (dialogContext) => PopScope(
          canPop: !forceUpdate,
          child: AlertDialog(
            title: Text('تحديث جديد متاح ($remoteVersion)'),
            content: Text(message),
            actions: [
              if (!forceUpdate)
                TextButton(
                  onPressed: () => Navigator.of(dialogContext).pop(),
                  child: const Text('لاحقاً'),
                ),
              ElevatedButton(
                onPressed: () async {
                  if (downloadUrl.isEmpty) {
                    Navigator.of(dialogContext).pop();
                    return;
                  }
                  final uri = Uri.tryParse(downloadUrl);
                  if (uri != null) {
                    await launchUrl(uri, mode: LaunchMode.externalApplication);
                  }
                },
                child: const Text('تحديث الآن'),
              ),
            ],
          ),
        ),
      );
    } catch (_) {
      // Ignore update-check errors silently so the app stays usable offline.
    }
  }
}
