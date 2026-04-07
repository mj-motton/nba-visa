export type PlayerTotalsRow = {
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

function toInt(value: string | undefined) {
  const parsed = Number.parseInt((value ?? "").trim(), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function toPlayerTotalsRows(csv: string): PlayerTotalsRow[] {
  return csv
    .split("\n")
    .slice(1)
    .filter(Boolean)
    .map(parseCsvLine)
    .filter((columns) => columns.length >= 33)
    .map<PlayerTotalsRow>((columns) => ({
      season: toInt(columns[0]),
      player: columns[2] ?? "",
      playerId: columns[3] ?? "",
      team: columns[5] ?? "",
      pos: columns[6] ?? "",
      games: toInt(columns[7]),
      rebounds: toInt(columns[25]),
      assists: toInt(columns[26]),
      points: toInt(columns[31])
    }))
    .filter((row) => row.player && row.playerId && row.team && !row.team.endsWith("TM"));
}
