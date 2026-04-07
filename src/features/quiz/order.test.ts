import { TEAM_ORDER } from "@/src/data/teams";

describe("TEAM_ORDER", () => {
  it("lists east teams alphabetically followed by west teams alphabetically", () => {
    expect(TEAM_ORDER).toEqual([
      "atlanta-hawks",
      "boston-celtics",
      "brooklyn-nets",
      "charlotte-hornets",
      "chicago-bulls",
      "cleveland-cavaliers",
      "detroit-pistons",
      "indiana-pacers",
      "miami-heat",
      "milwaukee-bucks",
      "new-york-knicks",
      "orlando-magic",
      "philadelphia-76ers",
      "toronto-raptors",
      "washington-wizards",
      "dallas-mavericks",
      "denver-nuggets",
      "golden-state-warriors",
      "houston-rockets",
      "la-clippers",
      "los-angeles-lakers",
      "memphis-grizzlies",
      "minnesota-timberwolves",
      "new-orleans-pelicans",
      "oklahoma-city-thunder",
      "phoenix-suns",
      "portland-trail-blazers",
      "sacramento-kings",
      "san-antonio-spurs",
      "utah-jazz"
    ]);
  });
});
