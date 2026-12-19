import { Controller, Get } from '@nestjs/common';

@Controller('app')
export class AppVersionController {
  @Get('version')
  getVersion() {
    return {
      version: process.env.APP_VERSION ?? '1.0.0',
      buildNumber: Number(process.env.APP_BUILD_NUMBER ?? 1),
      forceUpdate: process.env.APP_FORCE_UPDATE === 'true',
      downloadUrl: process.env.APP_DOWNLOAD_URL ?? '',
      message:
        process.env.APP_UPDATE_MESSAGE ?? 'يتوفر تحديث جديد للتطبيق',
    };
  }
}
