import crypto from "node:crypto";

import { getDb, initializeDatabase } from "../src/lib/db";
import { TEAM_ORDER, TEAMS } from "../src/data/teams";

function main() {
  initializeDatabase();
  const db = getDb();

  const statement = db.prepare(`
    INSERT INTO teams (
      id, slug, city, name, conference, abbreviation, display_order,
      primary_color, secondary_color, franchise_code
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      city = excluded.city,
      name = excluded.name,
      conference = excluded.conference,
      abbreviation = excluded.abbreviation,
      display_order = excluded.display_order,
      primary_color = excluded.primary_color,
      secondary_color = excluded.secondary_color,
      franchise_code = excluded.franchise_code
  `);

  for (const team of TEAMS) {
    statement.run(
      crypto.randomUUID(),
      team.slug,
      team.city,
      team.name,
      team.conference,
      team.abbreviation,
      TEAM_ORDER.indexOf(team.slug),
      team.primaryColor,
      team.secondaryColor,
      team.abbreviation
    );
  }

  console.log(`Seeded ${TEAMS.length} teams.`);
}

try {
  main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
