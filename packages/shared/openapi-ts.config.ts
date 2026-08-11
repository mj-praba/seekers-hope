import { defineConfig } from "@hey-api/openapi-ts";

// Requires the backend to be running locally (`pnpm dev:backend`).
// Regenerate with `pnpm generate-client` from the repo root.
export default defineConfig({
  input: "http://localhost:8000/api/v1/openapi.json",
  output: "src/generated",
  client: "fetch",
});
