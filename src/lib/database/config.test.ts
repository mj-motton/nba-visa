import { describe, expect, it } from "vitest";

import {
  createPostgresOptions,
  getDatabaseMode,
  getRequiredDatabaseUrl
} from "./config";

describe("database config", () => {
  it("uses postgres mode when DATABASE_URL is set", () => {
    expect(getDatabaseMode("postgres://example")).toBe("postgres");
  });

  it("uses sqlite fallback mode when DATABASE_URL is missing", () => {
    expect(getDatabaseMode(undefined)).toBe("sqlite");
  });

  it("uses sqlite mode when DATABASE_URL points to a sqlite file", () => {
    expect(getDatabaseMode("file:/tmp/nba-memory-quiz.db")).toBe("sqlite");
  });

  it("creates serverless-safe postgres client options", () => {
    expect(createPostgresOptions()).toMatchObject({
      prepare: false,
      max: 1
    });
  });

  it("requires a database url when postgres mode is used explicitly", () => {
    expect(() => getRequiredDatabaseUrl("postgres", undefined)).toThrow(
      /database_url/i
    );
  });
});
