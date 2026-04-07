import type { Options } from "postgres";

export type DatabaseMode = "sqlite" | "postgres";

export function getDatabaseMode(databaseUrl = process.env.DATABASE_URL): DatabaseMode {
  if (!databaseUrl || databaseUrl.startsWith("file:")) {
    return "sqlite";
  }

  return "postgres";
}

export function getRequiredDatabaseUrl(
  mode: DatabaseMode,
  databaseUrl = process.env.DATABASE_URL
): string {
  if (mode === "postgres" && !databaseUrl) {
    throw new Error("DATABASE_URL is required for postgres mode.");
  }

  return databaseUrl ?? "";
}

export function createPostgresOptions(): Options<Record<string, never>> {
  return {
    prepare: false,
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10
  };
}
