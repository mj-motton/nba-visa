import crypto from "node:crypto";

import { TEAM_ORDER } from "@/src/data/teams";
import { getAgeBand, type AgeBandKey } from "@/src/lib/age-bands";
import { getDb, initializeDatabase } from "@/src/lib/db";

type TeamRow = {
  id: string;
  slug: string;
  city: string;
  name: string;
  conference: string;
  abbreviation: string;
  display_order: number;
  primary_color: string;
  secondary_color: string;
};

type SearchRow = {
  playerId: string;
  name: string;
  positions: string | null;
  fromYear: number | null;
  toYear: number | null;
  games: number | null;
  pointsPerGame: number | null;
  reboundsPerGame: number | null;
  assistsPerGame: number | null;
};

export type PlayerSuggestion = {
  id: string;
  name: string;
  positions: string | null;
  years: string;
  stats: {
    ppg: number;
    rpg: number;
    apg: number;
  };
};

export type TeamOption = {
  slug: string;
  city: string;
  name: string;
  conference: string;
  abbreviation: string;
  primaryColor: string;
  secondaryColor: string;
  order: number;
};

function mapTeam(team: TeamRow): TeamOption {
  return {
    slug: team.slug,
    city: team.city,
    name: team.name,
    conference: team.conference,
    abbreviation: team.abbreviation,
    primaryColor: team.primary_color,
    secondaryColor: team.secondary_color,
    order: team.display_order
  };
}

function mapSuggestion(row: SearchRow): PlayerSuggestion {
  return {
    id: row.playerId,
    name: row.name,
    positions: row.positions,
    years:
      row.fromYear && row.toYear ? `${row.fromYear}-${row.toYear}` : "Unknown era",
    stats: {
      ppg: Number((row.pointsPerGame ?? 0).toFixed(1)),
      rpg: Number((row.reboundsPerGame ?? 0).toFixed(1)),
      apg: Number((row.assistsPerGame ?? 0).toFixed(1))
    }
  };
}

export function getOrderedTeams() {
  initializeDatabase();
  const db = getDb();
  const teams = db
    .prepare(
      "SELECT id, slug, city, name, conference, abbreviation, display_order, primary_color, secondary_color FROM teams ORDER BY display_order ASC"
    )
    .all() as TeamRow[];

  return teams.map(mapTeam);
}

export function searchPlayersForTeam(teamSlug: string, query: string) {
  initializeDatabase();
  const db = getDb();
  const normalized = query
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  if (!normalized) {
    return [];
  }

  const rows = db
    .prepare(
      `
        SELECT
          players.id AS playerId,
          players.name AS name,
          players.positions AS positions,
          franchise_player_stats.from_year AS fromYear,
          franchise_player_stats.to_year AS toYear,
          franchise_player_stats.games AS games,
          franchise_player_stats.points_per_game AS pointsPerGame,
          franchise_player_stats.rebounds_per_game AS reboundsPerGame,
          franchise_player_stats.assists_per_game AS assistsPerGame
        FROM franchise_player_stats
        JOIN players ON players.id = franchise_player_stats.player_id
        JOIN teams ON teams.id = franchise_player_stats.team_id
        WHERE teams.slug = ? AND players.normalized_name LIKE ?
        ORDER BY franchise_player_stats.games DESC, franchise_player_stats.points DESC
        LIMIT 8
      `
    )
    .all(teamSlug, `%${normalized}%`) as SearchRow[];

  return rows.map(mapSuggestion);
}

export function createSubmission(age: number) {
  initializeDatabase();
  const db = getDb();
  const id = crypto.randomUUID();

  db.prepare(
    "INSERT INTO quiz_submissions (id, age, age_band) VALUES (?, ?, ?)"
  ).run(id, age, getAgeBand(age));

  return id;
}

export function saveAnswer(params: {
  submissionId: string;
  teamSlug: string;
  playerId: string;
}) {
  initializeDatabase();
  const db = getDb();
  const team = db
    .prepare("SELECT id, display_order FROM teams WHERE slug = ?")
    .get(params.teamSlug) as { id: string; display_order: number } | undefined;

  if (!team) {
    throw new Error("Unknown team.");
  }

  const exists = db
    .prepare(
      `
        SELECT 1
        FROM franchise_player_stats
        WHERE team_id = ? AND player_id = ?
      `
    )
    .get(team.id, params.playerId);

  if (!exists) {
    throw new Error("Player does not belong to this franchise.");
  }

  db.prepare(
    `
      INSERT INTO quiz_answers (id, submission_id, team_id, player_id, team_order)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(submission_id, team_id) DO UPDATE SET
        player_id = excluded.player_id,
        team_order = excluded.team_order
    `
  ).run(
    crypto.randomUUID(),
    params.submissionId,
    team.id,
    params.playerId,
    team.display_order
  );

  const answerCount = db
    .prepare("SELECT COUNT(*) as count FROM quiz_answers WHERE submission_id = ?")
    .get(params.submissionId) as { count: number };

  if (answerCount.count === TEAM_ORDER.length) {
    db.prepare(
      "UPDATE quiz_submissions SET completed_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(params.submissionId);
  }

  return {
    answerCount: answerCount.count,
    totalTeams: TEAM_ORDER.length
  };
}

type SubmissionResultRow = {
  teamSlug: string;
  teamCity: string;
  teamName: string;
  abbreviation: string;
  primaryColor: string;
  secondaryColor: string;
  playerName: string;
  playerPositions: string | null;
  playerFromYear: number | null;
  playerToYear: number | null;
  playerPPG: number | null;
  playerRPG: number | null;
  playerAPG: number | null;
  legendName: string | null;
  legendPositions: string | null;
  legendFromYear: number | null;
  legendToYear: number | null;
  legendPPG: number | null;
  legendRPG: number | null;
  legendAPG: number | null;
  rationale: string | null;
};

export function getSubmissionResults(submissionId: string) {
  initializeDatabase();
  const db = getDb();
  const submission = db
    .prepare("SELECT id, age, age_band, created_at FROM quiz_submissions WHERE id = ?")
    .get(submissionId) as
    | { id: string; age: number; age_band: string; created_at: string }
    | undefined;

  if (!submission) {
    return null;
  }

  const rows = db
    .prepare(
      `
        SELECT
          teams.slug AS teamSlug,
          teams.city AS teamCity,
          teams.name AS teamName,
          teams.abbreviation AS abbreviation,
          teams.primary_color AS primaryColor,
          teams.secondary_color AS secondaryColor,
          player.name AS playerName,
          player.positions AS playerPositions,
          fps.from_year AS playerFromYear,
          fps.to_year AS playerToYear,
          fps.points_per_game AS playerPPG,
          fps.rebounds_per_game AS playerRPG,
          fps.assists_per_game AS playerAPG,
          legend_player.name AS legendName,
          legend_player.positions AS legendPositions,
          legend_stats.from_year AS legendFromYear,
          legend_stats.to_year AS legendToYear,
          legend_stats.points_per_game AS legendPPG,
          legend_stats.rebounds_per_game AS legendRPG,
          legend_stats.assists_per_game AS legendAPG,
          franchise_legends.rationale AS rationale
        FROM quiz_answers
        JOIN teams ON teams.id = quiz_answers.team_id
        JOIN players AS player ON player.id = quiz_answers.player_id
        JOIN franchise_player_stats AS fps
          ON fps.team_id = teams.id AND fps.player_id = player.id
        LEFT JOIN franchise_legends ON franchise_legends.team_id = teams.id
        LEFT JOIN players AS legend_player ON legend_player.id = franchise_legends.player_id
        LEFT JOIN franchise_player_stats AS legend_stats
          ON legend_stats.team_id = teams.id AND legend_stats.player_id = legend_player.id
        WHERE quiz_answers.submission_id = ?
        ORDER BY quiz_answers.team_order ASC
      `
    )
    .all(submissionId) as SubmissionResultRow[];

  return {
    submission,
    answers: rows.map((row) => ({
      team: {
        slug: row.teamSlug,
        city: row.teamCity,
        name: row.teamName,
        abbreviation: row.abbreviation,
        primaryColor: row.primaryColor,
        secondaryColor: row.secondaryColor
      },
      selected: {
        name: row.playerName,
        positions: row.playerPositions,
        years:
          row.playerFromYear && row.playerToYear
            ? `${row.playerFromYear}-${row.playerToYear}`
            : "Unknown era",
        stats: {
          ppg: Number((row.playerPPG ?? 0).toFixed(1)),
          rpg: Number((row.playerRPG ?? 0).toFixed(1)),
          apg: Number((row.playerAPG ?? 0).toFixed(1))
        }
      },
      legend: row.legendName
        ? {
            name: row.legendName,
            positions: row.legendPositions,
            years:
              row.legendFromYear && row.legendToYear
                ? `${row.legendFromYear}-${row.legendToYear}`
                : "Unknown era",
            stats: {
              ppg: Number((row.legendPPG ?? 0).toFixed(1)),
              rpg: Number((row.legendRPG ?? 0).toFixed(1)),
              apg: Number((row.legendAPG ?? 0).toFixed(1))
            },
            rationale: row.rationale
          }
        : null
    }))
  };
}

export function getPublicResults(filters?: {
  teamSlug?: string;
  ageBand?: AgeBandKey | "all";
}) {
  initializeDatabase();
  const db = getDb();
  const teams = getOrderedTeams();

  return teams
    .filter((team) => !filters?.teamSlug || filters.teamSlug === "all" || team.slug === filters.teamSlug)
    .map((team) => {
      const rows = db
        .prepare(
          `
            SELECT
              players.name AS name,
              COUNT(*) AS picks
            FROM quiz_answers
            JOIN quiz_submissions ON quiz_submissions.id = quiz_answers.submission_id
            JOIN players ON players.id = quiz_answers.player_id
            JOIN teams ON teams.id = quiz_answers.team_id
            WHERE teams.slug = ?
              AND (? = 'all' OR quiz_submissions.age_band = ?)
            GROUP BY players.id, players.name
            ORDER BY picks DESC, players.name ASC
            LIMIT 5
          `
        )
        .all(team.slug, filters?.ageBand ?? "all", filters?.ageBand ?? "all") as {
        name: string;
        picks: number;
      }[];

      return {
        team,
        topFive: rows
      };
    });
}

export function getInitialTeamSlug() {
  return TEAM_ORDER[0];
}
