import "./load-env";

import { readFileSync } from "node:fs";
import path from "node:path";

import { executeScript, getDatabaseModeFromEnv, initializeDatabase } from "../src/lib/db";

async function main() {
  if (getDatabaseModeFromEnv() === "postgres") {
    const schemaPath = path.join(process.cwd(), "scripts", "schema.sql");
    await executeScript(readFileSync(schemaPath, "utf8"));
  } else {
    initializeDatabase();
  }

  console.log("Database initialized.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
