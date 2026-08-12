import { Controller, Get, Put } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { notImplemented } from "../common/not-implemented";

@ApiTags("profile")
@Controller("profile")
export class ProfileController {
  @Get()
  getProfile(): void {
    notImplemented();
  }

  @Put()
  updateProfile(): void {
    notImplemented();
  }
}
