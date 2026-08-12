import { Controller, Get, Param } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { notImplemented } from "../common/not-implemented";

@ApiTags("matches")
@Controller("matches")
export class MatchesController {
  @Get()
  listMatches(): void {
    notImplemented();
  }

  @Get(":matchId")
  getMatch(@Param("matchId") _matchId: string): void {
    notImplemented();
  }
}
