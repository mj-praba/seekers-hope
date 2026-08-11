export const API_V1_PREFIX = "/api/v1";

export const NOTIFICATION_FREQUENCIES = ["instant", "hourly_digest", "daily_digest"] as const;
export type NotificationFrequency = (typeof NOTIFICATION_FREQUENCIES)[number];

export const APPLICATION_STATUSES = [
  "saved",
  "applied",
  "interviewing",
  "offer",
  "rejected",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

// Generated OpenAPI client lands in ./generated (run `pnpm generate-client`
// from the repo root with the backend running) — re-export it once it exists:
// export * from "./generated";
