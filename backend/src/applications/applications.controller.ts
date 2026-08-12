import { Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { notImplemented } from "../common/not-implemented";

@ApiTags("applications")
@Controller("applications")
export class ApplicationsController {
  @Get()
  listApplications(): void {
    notImplemented();
  }

  @Post()
  createApplication(): void {
    notImplemented();
  }

  @Patch(":applicationId")
  updateApplication(@Param("applicationId") _applicationId: string): void {
    notImplemented();
  }

  @Delete(":applicationId")
  deleteApplication(@Param("applicationId") _applicationId: string): void {
    notImplemented();
  }
}
