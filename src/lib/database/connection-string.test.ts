import { describe, expect, it } from "vitest";

import { parsePostgresConnectionString } from "./connection-string";

describe("parsePostgresConnectionString", () => {
  it("keeps the full Supabase pooler username", () => {
    expect(
      parsePostgresConnectionString(
        "postgresql://postgres.projectref:Password123@aws-0-eu-west-1.pooler.supabase.com:6543/postgres"
      )
    ).toMatchObject({
      user: "postgres.projectref",
      pass: "Password123",
      host: "aws-0-eu-west-1.pooler.supabase.com",
      port: 6543,
      database: "postgres",
      ssl: "require"
    });
  });
});
