import { Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { notImplemented } from "../common/not-implemented";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  @Post("signup")
  signup(): void {
    notImplemented();
  }

  @Post("login")
  login(): void {
    notImplemented();
  }

  @Post("refresh")
  refresh(): void {
    notImplemented();
  }
}
