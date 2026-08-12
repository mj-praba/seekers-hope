import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import configuration from "./config/configuration";
import { DatabaseModule } from "./database/database.module";
import { HealthModule } from "./health/health.module";
import { AuthModule } from "./auth/auth.module";
import { ProfileModule } from "./profile/profile.module";
import { JobsModule } from "./jobs/jobs.module";
import { MatchesModule } from "./matches/matches.module";
import { ApplicationsModule } from "./applications/applications.module";
import { NotificationPreferencesModule } from "./notification-preferences/notification-preferences.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    DatabaseModule,
    HealthModule,
    AuthModule,
    ProfileModule,
    JobsModule,
    MatchesModule,
    ApplicationsModule,
    NotificationPreferencesModule,
  ],
})
export class AppModule {}
