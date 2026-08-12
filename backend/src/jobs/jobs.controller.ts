import { Controller, Get, Param } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { notImplemented } from "../common/not-implemented";

@ApiTags("jobs")
@Controller("jobs")
export class JobsController {
  @Get()
  listJobs(): void {
    notImplemented();
  }

  @Get(":jobId")
  getJob(@Param("jobId") _jobId: string): void {
    notImplemented();
  }
}
