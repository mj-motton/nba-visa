import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataDir = path.join(process.cwd(), "data");
const databasePath = path.join(dataDir, "nba-memory-quiz.db");

mkdirSync(dataDir, { recursive: true });

let database: DatabaseSync | null = null;

export function getDb() {
  if (!database) {
    database = new DatabaseSync(databasePath);
    database.exec("PRAGMA foreign_keys = ON;");
    database.exec("PRAGMA journal_mode = WAL;");
  }

  return database;
}

export function initializeDatabase() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS teams (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      city TEXT NOT NULL,
      name TEXT NOT NULL,
      conference TEXT NOT NULL,
      abbreviation TEXT NOT NULL UNIQUE,
      display_order INTEGER NOT NULL UNIQUE,
      primary_color TEXT NOT NULL,
      secondary_color TEXT NOT NULL,
      franchise_code TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS players (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      normalized_name TEXT NOT NULL UNIQUE,
      source_slug TEXT,
      positions TEXT,
      from_year INTEGER,
      to_year INTEGER
    );

    CREATE TABLE IF NOT EXISTS franchise_player_stats (
      id TEXT PRIMARY KEY,
      team_id TEXT NOT NULL,
      player_id TEXT NOT NULL,
      from_year INTEGER,
      to_year INTEGER,
      years INTEGER,
      games INTEGER,
      points INTEGER,
      rebounds INTEGER,
      assists INTEGER,
      points_per_game REAL,
      rebounds_per_game REAL,
      assists_per_game REAL,
      UNIQUE(team_id, player_id),
      FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE CASCADE,
      FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS franchise_legends (
      id TEXT PRIMARY KEY,
      team_id TEXT NOT NULL UNIQUE,
      player_id TEXT NOT NULL,
      rationale TEXT NOT NULL,
      FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE CASCADE,
      FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quiz_submissions (
      id TEXT PRIMARY KEY,
      age INTEGER NOT NULL,
      age_band TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS quiz_answers (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL,
      team_id TEXT NOT NULL,
      player_id TEXT NOT NULL,
      team_order INTEGER NOT NULL,
      UNIQUE(submission_id, team_id),
      FOREIGN KEY(submission_id) REFERENCES quiz_submissions(id) ON DELETE CASCADE,
      FOREIGN KEY(team_id) REFERENCES teams(id) ON DELETE CASCADE,
      FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_players_normalized_name ON players(normalized_name);
    CREATE INDEX IF NOT EXISTS idx_player_stats_team_id ON franchise_player_stats(team_id);
    CREATE INDEX IF NOT EXISTS idx_quiz_answers_team_id ON quiz_answers(team_id);
  `);
}
