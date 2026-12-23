import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The generated TypeScript types (API-04) are the typed contract between the
// backend's published OpenAPI specs and this client. They must stay in sync
// with the backend: regenerate with `npm run generate:api-types` after any
// API change. This test pins the key paths so a stale or missing generation
// fails loudly instead of drifting silently.

const here = dirname(fileURLToPath(import.meta.url));

const readType = (service) => readFileSync(join(here, `${service}.ts`), "utf8");

describe("generated API types", () => {
  it("covers the authentication surface", () => {
    const types = readType("security-service");
    expect(types).toContain('"/api/v1/auth/tokens"');
    expect(types).toContain('"/api/v1/auth/registrations"');
    expect(types).toContain('"/api/v1/auth/me"');
  });

  it("covers the user surface without the internal credential surface", () => {
    const types = readType("user-service");
    expect(types).toContain('"/api/v1/users"');
    expect(types).toContain('"/api/v1/users/by-username/{username}"');
    expect(types).not.toContain("/api/v1/internal");
  });

  it("covers every game surface", () => {
    expect(readType("hangman-service")).toContain('"/api/v1/hangman/games"');
    expect(readType("hangman-service")).toContain('"/api/v1/hangman/words"');
    expect(readType("hangman-service")).toContain('"/api/v1/hangman/rankings"');
    expect(readType("tictactoe-service")).toContain('"/api/v1/tictactoe/rooms"');
    expect(readType("dots-and-boxes-service")).toContain(
      '"/api/v1/dots-and-boxes/rooms"',
    );
  });

  it("covers the public statistics surface", () => {
    expect(readType("data-aggregation-service")).toContain(
      '"/api/v1/statistics"',
    );
  });
});
