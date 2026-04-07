import crypto from "node:crypto";

import { TEAM_ORDER } from "@/src/data/teams";
import { getAgeBand, type AgeBandKey } from "@/src/lib/age-bands";
import { initializeDatabase, execute, queryOne, queryRows } from "@/src/lib/db";
import { normalizeSearchTerm } from "@/src/lib/database/search";

type TeamRow = {
  id: string;
  slug: string;
  city: string;
  name: string;
  conference: string;
  abbreviation: string;
  display_order: number | string;
  primary_color: string;
  secondary_color: string;
};

type SearchRow = {
  playerId: string;
  name: string;
  positions: string | null;
  fromYear: number | string | null;
  toYear: number | string | null;
  games: number | string | null;
  pointsPerGame: number | string | null;
  reboundsPerGame: number | string | null;
  assistsPerGame: number | string | null;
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

type TeamLookupRow = {
  id: string;
  display_order: number | string;
};

type CountRow = {
  count: number | string;
};

type SubmissionRow = {
  id: string;
  age: number | string;
  age_band: string;
  created_at: string;
};

type PublicResultRow = {
  name: string;
  picks: number | string;
};

function toNumber(value: number | string | null | undefined) {
  if (value == null) {
    return 0;
  }

  return Number(value);
}

function toYearsLabel(fromYear: number | string | null, toYear: number | string | null) {
  if (fromYear && toYear) {
    return `${fromYear}-${toYear}`;
  }

  return "Unknown era";
}

function mapTeam(team: TeamRow): TeamOption {
  return {
    slug: team.slug,
    city: team.city,
    name: team.name,
    conference: team.conference,
    abbreviation: team.abbreviation,
    primaryColor: team.primary_color,
    secondaryColor: team.secondary_color,
    order: toNumber(team.display_order)
  };
}

function mapSuggestion(row: SearchRow): PlayerSuggestion {
  return {
    id: row.playerId,
    name: row.name,
    positions: row.positions,
    years: toYearsLabel(row.fromYear, row.toYear),
    stats: {
      ppg: Number(toNumber(row.pointsPerGame).toFixed(1)),
      rpg: Number(toNumber(row.reboundsPerGame).toFixed(1)),
      apg: Number(toNumber(row.assistsPerGame).toFixed(1))
    }
  };
}

export async function getOrderedTeams() {
  initializeDatabase();
  const teams = await queryRows<TeamRow>(
    "SELECT id, slug, city, name, conference, abbreviation, display_order, primary_color, secondary_color FROM teams ORDER BY display_order ASC"
  );

  return teams.map(mapTeam);
}

export async function searchPlayersForTeam(teamSlug: string, query: string) {
  initializeDatabase();
  const normalized = normalizeSearchTerm(query);
  const rawContains = `%${query.trim().toLowerCase()}%`;

  if (!normalized) {
    return [];
  }

  const rows = await queryRows<SearchRow>(
    `
      SELECT
        players.id AS "playerId",
        players.name AS name,
        players.positions AS positions,
        franchise_player_stats.from_year AS "fromYear",
        franchise_player_stats.to_year AS "toYear",
        franchise_player_stats.games AS games,
        franchise_player_stats.points_per_game AS "pointsPerGame",
        franchise_player_stats.rebounds_per_game AS "reboundsPerGame",
        franchise_player_stats.assists_per_game AS "assistsPerGame"
      FROM franchise_player_stats
      JOIN players ON players.id = franchise_player_stats.player_id
      JOIN teams ON teams.id = franchise_player_stats.team_id
      WHERE teams.slug = ?
        AND (
          players.normalized_name LIKE ?
          OR LOWER(players.name) LIKE ?
        )
      ORDER BY franchise_player_stats.games DESC, franchise_player_stats.points DESC
      LIMIT 8
    `,
    [teamSlug, normalized, rawContains]
  );

  return rows.map(mapSuggestion);
}

export async function createSubmission(age: number) {
  initializeDatabase();
  const id = crypto.randomUUID();

  await execute(
    "INSERT INTO quiz_submissions (id, age, age_band) VALUES (?, ?, ?)",
    [id, age, getAgeBand(age)]
  );

  return id;
}

export async function saveAnswer(params: {
  submissionId: string;
  teamSlug: string;
  playerId: string;
}) {
  initializeDatabase();
  const team = await queryOne<TeamLookupRow>(
    "SELECT id, display_order FROM teams WHERE slug = ?",
    [params.teamSlug]
  );

  if (!team) {
    throw new Error("Unknown team.");
  }

  const exists = await queryOne<{ value: number }>(
    `
      SELECT 1 AS value
      FROM franchise_player_stats
      WHERE team_id = ? AND player_id = ?
    `,
    [team.id, params.playerId]
  );

  if (!exists) {
    throw new Error("Player does not belong to this franchise.");
  }

  await execute(
    `
      INSERT INTO quiz_answers (id, submission_id, team_id, player_id, team_order)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(submission_id, team_id) DO UPDATE SET
        player_id = excluded.player_id,
        team_order = excluded.team_order
    `,
    [
      crypto.randomUUID(),
      params.submissionId,
      team.id,
      params.playerId,
      toNumber(team.display_order)
    ]
  );

  const answerCount = await queryOne<CountRow>(
    "SELECT COUNT(*) as count FROM quiz_answers WHERE submission_id = ?",
    [params.submissionId]
  );
  const count = toNumber(answerCount?.count);

  if (count === TEAM_ORDER.length) {
    await execute(
      "UPDATE quiz_submissions SET completed_at = CURRENT_TIMESTAMP WHERE id = ?",
      [params.submissionId]
    );
  }

  return {
    answerCount: count,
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
  playerFromYear: number | string | null;
  playerToYear: number | string | null;
  playerPPG: number | string | null;
  playerRPG: number | string | null;
  playerAPG: number | string | null;
  legendName: string | null;
  legendPositions: string | null;
  legendFromYear: number | string | null;
  legendToYear: number | string | null;
  legendPPG: number | string | null;
  legendRPG: number | string | null;
  legendAPG: number | string | null;
  rationale: string | null;
};

export async function getSubmissionResults(submissionId: string) {
  initializeDatabase();
  const submission = await queryOne<SubmissionRow>(
    "SELECT id, age, age_band, created_at FROM quiz_submissions WHERE id = ?",
    [submissionId]
  );

  if (!submission) {
    return null;
  }

  const rows = await queryRows<SubmissionResultRow>(
    `
      SELECT
        teams.slug AS "teamSlug",
        teams.city AS "teamCity",
        teams.name AS "teamName",
        teams.abbreviation AS abbreviation,
        teams.primary_color AS "primaryColor",
        teams.secondary_color AS "secondaryColor",
        player.name AS "playerName",
        player.positions AS "playerPositions",
        fps.from_year AS "playerFromYear",
        fps.to_year AS "playerToYear",
        fps.points_per_game AS "playerPPG",
        fps.rebounds_per_game AS "playerRPG",
        fps.assists_per_game AS "playerAPG",
        legend_player.name AS "legendName",
        legend_player.positions AS "legendPositions",
        legend_stats.from_year AS "legendFromYear",
        legend_stats.to_year AS "legendToYear",
        legend_stats.points_per_game AS "legendPPG",
        legend_stats.rebounds_per_game AS "legendRPG",
        legend_stats.assists_per_game AS "legendAPG",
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
    `,
    [submissionId]
  );

  return {
    submission: {
      ...submission,
      age: toNumber(submission.age)
    },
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
        years: toYearsLabel(row.playerFromYear, row.playerToYear),
        stats: {
          ppg: Number(toNumber(row.playerPPG).toFixed(1)),
          rpg: Number(toNumber(row.playerRPG).toFixed(1)),
          apg: Number(toNumber(row.playerAPG).toFixed(1))
        }
      },
      legend: row.legendName
        ? {
            name: row.legendName,
            positions: row.legendPositions,
            years: toYearsLabel(row.legendFromYear, row.legendToYear),
            stats: {
              ppg: Number(toNumber(row.legendPPG).toFixed(1)),
              rpg: Number(toNumber(row.legendRPG).toFixed(1)),
              apg: Number(toNumber(row.legendAPG).toFixed(1))
            },
            rationale: row.rationale
          }
        : null
    }))
  };
}

export async function getPublicResults(filters?: {
  teamSlug?: string;
  ageBand?: AgeBandKey | "all";
}) {
  initializeDatabase();
  const teams = await getOrderedTeams();
  const ageBand = filters?.ageBand ?? "all";

  const filteredTeams = teams.filter(
    (team) =>
      !filters?.teamSlug || filters.teamSlug === "all" || team.slug === filters.teamSlug
  );

  const results = await Promise.all(
    filteredTeams.map(async (team) => {
      const rows = await queryRows<PublicResultRow>(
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
        `,
        [team.slug, ageBand, ageBand]
      );

      return {
        team,
        topFive: rows.map((row) => ({
          name: row.name,
          picks: toNumber(row.picks)
        }))
      };
    })
  );

  return results;
}

export function getInitialTeamSlug() {
  return TEAM_ORDER[0];
}
