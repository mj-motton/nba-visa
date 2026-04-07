import "./load-env";

import crypto from "node:crypto";

import { execute, initializeDatabase, queryOne } from "../src/lib/db";
import { TEAM_ORDER, TEAMS } from "../src/data/teams";

async function main() {
  initializeDatabase();

  for (const team of TEAMS) {
    const existing = await queryOne<{ id: string }>(
      "SELECT id FROM teams WHERE slug = ?",
      [team.slug]
    );

    const params = [
      team.city,
      team.name,
      team.conference,
      team.abbreviation,
      TEAM_ORDER.indexOf(team.slug),
      team.primaryColor,
      team.secondaryColor,
      team.abbreviation
    ];

    if (existing) {
      await execute(
        `
          UPDATE teams
          SET city = ?, name = ?, conference = ?, abbreviation = ?, display_order = ?,
              primary_color = ?, secondary_color = ?, franchise_code = ?
          WHERE slug = ?
        `,
        [...params, team.slug]
      );
      continue;
    }

    await execute(
      `
        INSERT INTO teams (
          id, slug, city, name, conference, abbreviation, display_order,
          primary_color, secondary_color, franchise_code
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [crypto.randomUUID(), team.slug, ...params]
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
