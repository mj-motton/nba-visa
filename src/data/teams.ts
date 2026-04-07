export type Conference = "East" | "West";

export type TeamDefinition = {
  slug: string;
  city: string;
  name: string;
  conference: Conference;
  abbreviation: string;
  primaryColor: string;
  secondaryColor: string;
};

export const TEAMS: TeamDefinition[] = [
  {
    slug: "atlanta-hawks",
    city: "Atlanta",
    name: "Hawks",
    conference: "East",
    abbreviation: "ATL",
    primaryColor: "#c8102e",
    secondaryColor: "#fdb927"
  },
  {
    slug: "boston-celtics",
    city: "Boston",
    name: "Celtics",
    conference: "East",
    abbreviation: "BOS",
    primaryColor: "#007a33",
    secondaryColor: "#ba9653"
  },
  {
    slug: "brooklyn-nets",
    city: "Brooklyn",
    name: "Nets",
    conference: "East",
    abbreviation: "BRK",
    primaryColor: "#111111",
    secondaryColor: "#c4ced4"
  },
  {
    slug: "charlotte-hornets",
    city: "Charlotte",
    name: "Hornets",
    conference: "East",
    abbreviation: "CHO",
    primaryColor: "#1d1160",
    secondaryColor: "#00788c"
  },
  {
    slug: "chicago-bulls",
    city: "Chicago",
    name: "Bulls",
    conference: "East",
    abbreviation: "CHI",
    primaryColor: "#ce1141",
    secondaryColor: "#000000"
  },
  {
    slug: "cleveland-cavaliers",
    city: "Cleveland",
    name: "Cavaliers",
    conference: "East",
    abbreviation: "CLE",
    primaryColor: "#6f263d",
    secondaryColor: "#ffb81c"
  },
  {
    slug: "detroit-pistons",
    city: "Detroit",
    name: "Pistons",
    conference: "East",
    abbreviation: "DET",
    primaryColor: "#c8102e",
    secondaryColor: "#1d42ba"
  },
  {
    slug: "indiana-pacers",
    city: "Indiana",
    name: "Pacers",
    conference: "East",
    abbreviation: "IND",
    primaryColor: "#002d62",
    secondaryColor: "#fdbb30"
  },
  {
    slug: "miami-heat",
    city: "Miami",
    name: "Heat",
    conference: "East",
    abbreviation: "MIA",
    primaryColor: "#98002e",
    secondaryColor: "#f9a01b"
  },
  {
    slug: "milwaukee-bucks",
    city: "Milwaukee",
    name: "Bucks",
    conference: "East",
    abbreviation: "MIL",
    primaryColor: "#00471b",
    secondaryColor: "#eee1c6"
  },
  {
    slug: "new-york-knicks",
    city: "New York",
    name: "Knicks",
    conference: "East",
    abbreviation: "NYK",
    primaryColor: "#006bb6",
    secondaryColor: "#f58426"
  },
  {
    slug: "orlando-magic",
    city: "Orlando",
    name: "Magic",
    conference: "East",
    abbreviation: "ORL",
    primaryColor: "#0077c0",
    secondaryColor: "#c4ced4"
  },
  {
    slug: "philadelphia-76ers",
    city: "Philadelphia",
    name: "76ers",
    conference: "East",
    abbreviation: "PHI",
    primaryColor: "#006bb6",
    secondaryColor: "#ed174c"
  },
  {
    slug: "toronto-raptors",
    city: "Toronto",
    name: "Raptors",
    conference: "East",
    abbreviation: "TOR",
    primaryColor: "#ce1141",
    secondaryColor: "#000000"
  },
  {
    slug: "washington-wizards",
    city: "Washington",
    name: "Wizards",
    conference: "East",
    abbreviation: "WAS",
    primaryColor: "#002b5c",
    secondaryColor: "#e31837"
  },
  {
    slug: "dallas-mavericks",
    city: "Dallas",
    name: "Mavericks",
    conference: "West",
    abbreviation: "DAL",
    primaryColor: "#00538c",
    secondaryColor: "#b8c4ca"
  },
  {
    slug: "denver-nuggets",
    city: "Denver",
    name: "Nuggets",
    conference: "West",
    abbreviation: "DEN",
    primaryColor: "#0e2240",
    secondaryColor: "#fec524"
  },
  {
    slug: "golden-state-warriors",
    city: "Golden State",
    name: "Warriors",
    conference: "West",
    abbreviation: "GSW",
    primaryColor: "#1d428a",
    secondaryColor: "#ffc72c"
  },
  {
    slug: "houston-rockets",
    city: "Houston",
    name: "Rockets",
    conference: "West",
    abbreviation: "HOU",
    primaryColor: "#ce1141",
    secondaryColor: "#000000"
  },
  {
    slug: "la-clippers",
    city: "LA",
    name: "Clippers",
    conference: "West",
    abbreviation: "LAC",
    primaryColor: "#c8102e",
    secondaryColor: "#1d428a"
  },
  {
    slug: "los-angeles-lakers",
    city: "Los Angeles",
    name: "Lakers",
    conference: "West",
    abbreviation: "LAL",
    primaryColor: "#552583",
    secondaryColor: "#fdb927"
  },
  {
    slug: "memphis-grizzlies",
    city: "Memphis",
    name: "Grizzlies",
    conference: "West",
    abbreviation: "MEM",
    primaryColor: "#5d76a9",
    secondaryColor: "#12173f"
  },
  {
    slug: "minnesota-timberwolves",
    city: "Minnesota",
    name: "Timberwolves",
    conference: "West",
    abbreviation: "MIN",
    primaryColor: "#0c2340",
    secondaryColor: "#236192"
  },
  {
    slug: "new-orleans-pelicans",
    city: "New Orleans",
    name: "Pelicans",
    conference: "West",
    abbreviation: "NOP",
    primaryColor: "#0c2340",
    secondaryColor: "#c8102e"
  },
  {
    slug: "oklahoma-city-thunder",
    city: "Oklahoma City",
    name: "Thunder",
    conference: "West",
    abbreviation: "OKC",
    primaryColor: "#007ac1",
    secondaryColor: "#ef3b24"
  },
  {
    slug: "phoenix-suns",
    city: "Phoenix",
    name: "Suns",
    conference: "West",
    abbreviation: "PHO",
    primaryColor: "#1d1160",
    secondaryColor: "#e56020"
  },
  {
    slug: "portland-trail-blazers",
    city: "Portland",
    name: "Trail Blazers",
    conference: "West",
    abbreviation: "POR",
    primaryColor: "#e03a3e",
    secondaryColor: "#000000"
  },
  {
    slug: "sacramento-kings",
    city: "Sacramento",
    name: "Kings",
    conference: "West",
    abbreviation: "SAC",
    primaryColor: "#5a2d81",
    secondaryColor: "#63727a"
  },
  {
    slug: "san-antonio-spurs",
    city: "San Antonio",
    name: "Spurs",
    conference: "West",
    abbreviation: "SAS",
    primaryColor: "#c4ced4",
    secondaryColor: "#000000"
  },
  {
    slug: "utah-jazz",
    city: "Utah",
    name: "Jazz",
    conference: "West",
    abbreviation: "UTA",
    primaryColor: "#002b5c",
    secondaryColor: "#f9a01b"
  }
];

export const TEAM_ORDER = TEAMS.map((team) => team.slug);

export const TEAM_BY_SLUG = Object.fromEntries(
  TEAMS.map((team) => [team.slug, team])
) satisfies Record<string, TeamDefinition>;
