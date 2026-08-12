import { Controller, Get, Put } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { notImplemented } from "../common/not-implemented";

@ApiTags("notification-preferences")
@Controller("notification-preferences")
export class NotificationPreferencesController {
  @Get()
  getNotificationPreferences(): void {
    notImplemented();
  }

  @Put()
  updateNotificationPreferences(): void {
    notImplemented();
  }
}
