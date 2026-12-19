import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseService } from './database/database.service';
import { AuthModule } from './modules/auth/auth.module';
import { ScheduleModule } from './modules/schedule/schedule.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { ExportModule } from './modules/export/export.module';
import { AdminViewController } from './modules/admin/admin-view.controller';
import { AppVersionController } from './modules/app-version/app-version.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule,
    ScheduleModule,
    SubscriptionsModule,
    ExportModule,
  ],
  controllers: [AdminViewController, AppVersionController],
  providers: [DatabaseService],
})
export class AppModule {}
