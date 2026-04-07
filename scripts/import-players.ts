import crypto from "node:crypto";

import { getDb, initializeDatabase } from "../src/lib/db";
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
  const db = getDb();

  const playerTotalsCsv = await fetchCsv(
    "https://raw.githubusercontent.com/sumitrodatta/bball-reference-datasets/master/Data/Player%20Totals.csv"
  );

  const rows = toPlayerTotalsRows(playerTotalsCsv);

  const teamLookup = db.prepare("SELECT id FROM teams WHERE slug = ?");
  const upsertPlayer = db.prepare(`
    INSERT INTO players (id, name, normalized_name, source_slug, positions, from_year, to_year)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(normalized_name) DO UPDATE SET
      name = excluded.name,
      source_slug = excluded.source_slug,
      positions = excluded.positions,
      from_year = MIN(players.from_year, excluded.from_year),
      to_year = MAX(players.to_year, excluded.to_year)
  `);
  const getPlayerId = db.prepare("SELECT id FROM players WHERE normalized_name = ?");
  const upsertStats = db.prepare(`
    INSERT INTO franchise_player_stats (
      id, team_id, player_id, from_year, to_year, years, games, points,
      rebounds, assists, points_per_game, rebounds_per_game, assists_per_game
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(team_id, player_id) DO UPDATE SET
      from_year = excluded.from_year,
      to_year = excluded.to_year,
      years = excluded.years,
      games = excluded.games,
      points = excluded.points,
      rebounds = excluded.rebounds,
      assists = excluded.assists,
      points_per_game = excluded.points_per_game,
      rebounds_per_game = excluded.rebounds_per_game,
      assists_per_game = excluded.assists_per_game
  `);
  const upsertLegend = db.prepare(`
    INSERT INTO franchise_legends (id, team_id, player_id, rationale)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(team_id) DO UPDATE SET
      player_id = excluded.player_id,
      rationale = excluded.rationale
  `);

  for (const team of TEAMS) {
    const teamRecord = teamLookup.get(team.slug) as { id: string } | undefined;

    if (!teamRecord) {
      throw new Error(`Team ${team.slug} must be seeded before import.`);
    }

    const historicalCodes = CURRENT_TO_HISTORICAL_CODES[team.abbreviation] ?? [
      team.abbreviation
    ];
    const franchiseRows = aggregateByTeam(rows, historicalCodes);

    for (const row of franchiseRows) {
      upsertPlayer.run(
        crypto.randomUUID(),
        row.name,
        row.normalizedName,
        row.sourceSlug,
        [...row.positions].sort().join("/"),
        row.fromYear,
        row.toYear
      );

      const player = getPlayerId.get(row.normalizedName) as { id: string };
      const games = row.games || 0;

      upsertStats.run(
        crypto.randomUUID(),
        teamRecord.id,
        player.id,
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
      );
    }

    const legendConfig = FRANCHISE_LEGENDS[team.slug];

    if (legendConfig) {
      const legend = getPlayerId.get(
        normalizePlayerName(legendConfig.playerName)
      ) as { id: string } | undefined;

      if (legend) {
        upsertLegend.run(
          crypto.randomUUID(),
          teamRecord.id,
          legend.id,
          legendConfig.rationale
        );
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
