import { NotImplementedException } from "@nestjs/common";

/**
 * Raised by every placeholder route in this scaffold milestone.
 * Real handlers land in Phase 1+ (see docs/hld-lld.md §5.3-5.4); this keeps
 * the full planned API surface visible in Swagger ahead of that work.
 */
export function notImplemented(): never {
  throw new NotImplementedException("Not implemented yet — scaffold milestone only.");
}
