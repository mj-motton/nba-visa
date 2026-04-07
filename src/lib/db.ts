import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import postgres, { type Sql } from "postgres";

import { parsePostgresConnectionString } from "@/src/lib/database/connection-string";
import {
  createPostgresOptions,
  getDatabaseMode,
  getRequiredDatabaseUrl,
  type DatabaseMode
} from "@/src/lib/database/config";

type DbPrimitive = string | number | null;
type PostgresParam = string | number | Date | Uint8Array | null;

const dataDir = path.join(process.cwd(), "data");
const databasePath = path.join(dataDir, "nba-memory-quiz.db");
const schemaPath = path.join(process.cwd(), "scripts", "schema.sql");

let sqliteDatabase: DatabaseSync | null = null;
let postgresDatabase: Sql | null = null;

function getSqliteDb() {
  if (!sqliteDatabase) {
    mkdirSync(dataDir, { recursive: true });
    sqliteDatabase = new DatabaseSync(databasePath);
    sqliteDatabase.exec("PRAGMA foreign_keys = ON;");
    sqliteDatabase.exec("PRAGMA journal_mode = WAL;");
  }

  return sqliteDatabase;
}

function getPostgresDb() {
  if (!postgresDatabase) {
    postgresDatabase = postgres({
      ...parsePostgresConnectionString(getRequiredDatabaseUrl("postgres")),
      ...createPostgresOptions()
    });
  }

  return postgresDatabase;
}

export function getDatabaseModeFromEnv(): DatabaseMode {
  return getDatabaseMode();
}

function toPostgresPlaceholders(text: string) {
  let index = 0;

  return text.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}

function splitSqlStatements(sqlText: string) {
  return sqlText
    .split(/;\s*\n/g)
    .map((statement) => statement.trim())
    .filter(Boolean);
}

export async function queryRows<T>(
  text: string,
  params: DbPrimitive[] = []
): Promise<T[]> {
  if (getDatabaseModeFromEnv() === "postgres") {
    const sql = getPostgresDb();
    const rows = await sql.unsafe(
      toPostgresPlaceholders(text),
      params as PostgresParam[]
    );
    return rows as unknown as T[];
  }

  const db = getSqliteDb();
  return db.prepare(text).all(...params) as T[];
}

export async function queryOne<T>(
  text: string,
  params: DbPrimitive[] = []
): Promise<T | undefined> {
  if (getDatabaseModeFromEnv() === "postgres") {
    const sql = getPostgresDb();
    const rows = await sql.unsafe(
      toPostgresPlaceholders(text),
      params as PostgresParam[]
    );
    return rows[0] as T | undefined;
  }

  const db = getSqliteDb();
  return db.prepare(text).get(...params) as T | undefined;
}

export async function execute(text: string, params: DbPrimitive[] = []) {
  if (getDatabaseModeFromEnv() === "postgres") {
    const sql = getPostgresDb();
    await sql.unsafe(toPostgresPlaceholders(text), params as PostgresParam[]);
    return;
  }

  const db = getSqliteDb();
  db.prepare(text).run(...params);
}

export async function executeScript(sqlText: string) {
  const statements = splitSqlStatements(sqlText);

  for (const statement of statements) {
    await execute(statement);
  }
}

export function initializeDatabase() {
  if (getDatabaseModeFromEnv() === "postgres") {
    return;
  }

  const db = getSqliteDb();
  const schema = readFileSync(schemaPath, "utf8");
  db.exec(schema);
}
