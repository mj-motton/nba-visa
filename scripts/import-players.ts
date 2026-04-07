import "./load-env";

import crypto from "node:crypto";

import { execute, initializeDatabase, queryOne } from "../src/lib/db";
import { FRANCHISE_LEGENDS } from "../src/data/franchise-legends";
import { TEAMS } from "../src/data/teams";
import { normalizePlayerName } from "../src/lib/import/normalize-player-name";

const CURRENT_TO_HISTORICAL_CODES: Record<string, string[]> = {
  ATL: ["ATL", "MLH", "STL", "TRI"],
  BOS: ["BOS"],
  BRK: ["BRK", "NJA", "NJN", "NYA", "NYN"],
  CHO: ["CHA", "CHH", "CHO"],
  CHI: ["CHI"],
  CLE: ["CLE"],
  DET: ["DET", "FTW"],
  IND: ["INA", "IND"],
  MIA: ["MIA"],
  MIL: ["MIL"],
  NYK: ["NYK"],
  ORL: ["ORL"],
  PHI: ["PHI", "SYR"],
  TOR: ["TOR"],
  WAS: ["BAL", "CAP", "CHP", "CHZ", "WAS", "WSB"],
  DAL: ["DAL"],
  DEN: ["DEN", "DNA", "DNN", "DNR"],
  GSW: ["GSW", "PHW", "SFW"],
  HOU: ["HOU", "SDR"],
  LAC: ["BUF", "LAC", "SDC"],
  LAL: ["LAL", "MNL"],
  MEM: ["MEM", "VAN"],
  MIN: ["MIN"],
  NOP: ["NOH", "NOK", "NOP"],
  OKC: ["OKC", "SEA"],
  PHO: ["PHO"],
  POR: ["POR"],
  SAC: ["CIN", "KCK", "KCO", "ROC", "SAC"],
  SAS: ["DLC", "SAA", "SAS", "TEX"],
  UTA: ["NOJ", "UTA"]
};

type PlayerTotalsRow = {
  season: number;
  player: string;
  playerId: string;
  team: string;
  pos: string;
  games: number;
  points: number;
  rebounds: number;
  assists: number;
};

type AggregatedStat = {
  name: string;
  normalizedName: string;
  sourceSlug: string;
  positions: Set<string>;
  fromYear: number;
  toYear: number;
  seasons: Set<number>;
  games: number;
  points: number;
  rebounds: number;
  assists: number;
};

function parseCsvLine(line: string) {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === "\"") {
      if (inQuotes && line[index + 1] === "\"") {
        current += "\"";
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      values.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current);
  return values;
}

async function fetchCsv(url: string) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 Codex NBA Memory Quiz Importer"
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.text();
}

function toPlayerTotalsRows(csv: string) {
  return csv
    .split("\n")
    .slice(1)
    .filter(Boolean)
    .map(parseCsvLine)
    .filter((columns) => columns.length >= 33)
    .map<PlayerTotalsRow>((columns) => ({
      season: Number.parseInt(columns[0] ?? "0", 10),
      player: columns[2] ?? "",
      playerId: columns[3] ?? "",
      team: columns[5] ?? "",
      pos: columns[6] ?? "",
      games: Number.parseInt(columns[7] ?? "0", 10),
      rebounds: Number.parseInt(columns[25] ?? "0", 10),
      assists: Number.parseInt(columns[26] ?? "0", 10),
      points: Number.parseInt(columns[31] ?? "0", 10)
    }))
    .filter((row) => row.player && row.playerId && row.team && !row.team.endsWith("TM"));
}

function aggregateByTeam(rows: PlayerTotalsRow[], historicalCodes: string[]) {
  const lookup = new Map<string, AggregatedStat>();

  for (const row of rows) {
    if (!historicalCodes.includes(row.team)) {
      continue;
    }

    const key = normalizePlayerName(row.player);
    const existing = lookup.get(key);

    if (!existing) {
      lookup.set(key, {
        name: row.player,
        normalizedName: key,
        sourceSlug: row.playerId,
        positions: row.pos && row.pos !== "NA" ? new Set([row.pos]) : new Set(),
        fromYear: row.season,
        toYear: row.season,
        seasons: new Set([row.season]),
        games: row.games,
        points: row.points,
        rebounds: row.rebounds,
        assists: row.assists
      });
      continue;
    }

    existing.fromYear = Math.min(existing.fromYear, row.season);
    existing.toYear = Math.max(existing.toYear, row.season);
    existing.seasons.add(row.season);
    existing.games += row.games;
    existing.points += row.points;
    existing.rebounds += row.rebounds;
    existing.assists += row.assists;

    if (row.pos && row.pos !== "NA") {
      existing.positions.add(row.pos);
    }
  }

  return [...lookup.values()];
}

async function main() {
  initializeDatabase();

  const playerTotalsCsv = await fetchCsv(
    "https://raw.githubusercontent.com/sumitrodatta/bball-reference-datasets/master/Data/Player%20Totals.csv"
  );

  const rows = toPlayerTotalsRows(playerTotalsCsv);

  for (const team of TEAMS) {
    const teamRecord = await queryOne<{ id: string }>(
      "SELECT id FROM teams WHERE slug = ?",
      [team.slug]
    );

    if (!teamRecord) {
      throw new Error(`Team ${team.slug} must be seeded before import.`);
    }

    const historicalCodes = CURRENT_TO_HISTORICAL_CODES[team.abbreviation] ?? [
      team.abbreviation
    ];
    const franchiseRows = aggregateByTeam(rows, historicalCodes);

    for (const row of franchiseRows) {
      const positions = [...row.positions].sort().join("/");
      const existingPlayer = await queryOne<{
        id: string;
        from_year: number | null;
        to_year: number | null;
      }>(
        "SELECT id, from_year, to_year FROM players WHERE normalized_name = ?",
        [row.normalizedName]
      );

      if (existingPlayer) {
        await execute(
          `
            UPDATE players
            SET name = ?, source_slug = ?, positions = ?, from_year = ?, to_year = ?
            WHERE id = ?
          `,
          [
            row.name,
            row.sourceSlug,
            positions,
            existingPlayer.from_year == null
              ? row.fromYear
              : Math.min(existingPlayer.from_year, row.fromYear),
            existingPlayer.to_year == null
              ? row.toYear
              : Math.max(existingPlayer.to_year, row.toYear),
            existingPlayer.id
          ]
        );
      } else {
        await execute(
          `
            INSERT INTO players (id, name, normalized_name, source_slug, positions, from_year, to_year)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `,
          [
            crypto.randomUUID(),
            row.name,
            row.normalizedName,
            row.sourceSlug,
            positions,
            row.fromYear,
            row.toYear
          ]
        );
      }

      const player = await queryOne<{ id: string }>(
        "SELECT id FROM players WHERE normalized_name = ?",
        [row.normalizedName]
      );

      if (!player) {
        throw new Error(`Player ${row.name} was not created correctly.`);
      }

      const games = row.games || 0;
      const statsParams = [
        row.fromYear,
        row.toYear,
        row.seasons.size,
        games,
        row.points,
        row.rebounds,
        row.assists,
        games > 0 ? row.points / games : 0,
        games > 0 ? row.rebounds / games : 0,
        games > 0 ? row.assists / games : 0
      ];
      const existingStats = await queryOne<{ id: string }>(
        "SELECT id FROM franchise_player_stats WHERE team_id = ? AND player_id = ?",
        [teamRecord.id, player.id]
      );

      if (existingStats) {
        await execute(
          `
            UPDATE franchise_player_stats
            SET from_year = ?, to_year = ?, years = ?, games = ?, points = ?, rebounds = ?,
                assists = ?, points_per_game = ?, rebounds_per_game = ?, assists_per_game = ?
            WHERE id = ?
          `,
          [...statsParams, existingStats.id]
        );
      } else {
        await execute(
          `
            INSERT INTO franchise_player_stats (
              id, team_id, player_id, from_year, to_year, years, games, points,
              rebounds, assists, points_per_game, rebounds_per_game, assists_per_game
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
          [crypto.randomUUID(), teamRecord.id, player.id, ...statsParams]
        );
      }
    }

    const legendConfig = FRANCHISE_LEGENDS[team.slug];

    if (legendConfig) {
      const legend = await queryOne<{ id: string }>(
        "SELECT id FROM players WHERE normalized_name = ?",
        [normalizePlayerName(legendConfig.playerName)]
      );

      if (legend) {
        const existingLegend = await queryOne<{ id: string }>(
          "SELECT id FROM franchise_legends WHERE team_id = ?",
          [teamRecord.id]
        );

        if (existingLegend) {
          await execute(
            `
              UPDATE franchise_legends
              SET player_id = ?, rationale = ?
              WHERE id = ?
            `,
            [legend.id, legendConfig.rationale, existingLegend.id]
          );
        } else {
          await execute(
            `
              INSERT INTO franchise_legends (id, team_id, player_id, rationale)
              VALUES (?, ?, ?, ?)
            `,
            [crypto.randomUUID(), teamRecord.id, legend.id, legendConfig.rationale]
          );
        }
      }
    }

    console.log(
      `Imported ${franchiseRows.length} players for ${team.city} ${team.name}`
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
