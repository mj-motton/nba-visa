import Link from "next/link";

import { AGE_BANDS } from "@/src/lib/age-bands";
import { getOrderedTeams, getPublicResults } from "@/src/lib/quiz-data";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams?: Promise<{
    team?: string;
    ageBand?: string;
  }>;
};

export default async function ResultsPage({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  const selectedTeam = params.team ?? "all";
  const selectedAgeBand = params.ageBand ?? "all";
  const teams = await getOrderedTeams();
  const results = await getPublicResults({
    teamSlug: selectedTeam,
    ageBand: selectedAgeBand as typeof AGE_BANDS[number]["key"] | "all"
  });

  return (
    <main className="page-shell">
      <section className="page-container" style={{ display: "grid", gap: 18 }}>
        <div>
          <p className="eyebrow">Kaikkien tulokset</p>
          <h1 className="section-title" style={{ marginTop: 12 }}>
            Top 5 valinnat joukkueittain
          </h1>
        </div>

        <form className="filter-card results-grid" style={{ alignItems: "end" }}>
          <label style={filterLabelStyle}>
            Joukkue
            <select name="team" defaultValue={selectedTeam} className="select-shell">
              <option value="all">Kaikki joukkueet</option>
              {teams.map((team) => (
                <option key={team.slug} value={team.slug}>
                  {team.city} {team.name}
                </option>
              ))}
            </select>
          </label>

          <label style={filterLabelStyle}>
            Ika-ryhma
            <select
              name="ageBand"
              defaultValue={selectedAgeBand}
              className="select-shell"
            >
              <option value="all">Kaikki iat</option>
              {AGE_BANDS.map((band) => (
                <option key={band.key} value={band.key}>
                  {band.label}
                </option>
              ))}
            </select>
          </label>

          <button type="submit" className="button-primary">
            Paivita tulokset
          </button>
          <Link href="/" className="button-secondary" style={{ textAlign: "center" }}>
            Takaisin etusivulle
          </Link>
        </form>

        <div className="results-wall">
          {results.map(({ team, topFive }) => (
            <article key={team.slug} className="team-result-card">
              <div
                className="team-accent-bar"
                style={{
                  marginBottom: 18,
                  background: `linear-gradient(90deg, ${team.primaryColor}, ${team.secondaryColor})`
                }}
              />
              <h2 className="card-title" style={{ marginBottom: 16 }}>
                {team.city} {team.name}
              </h2>
              {topFive.length ? (
                <ol className="rank-list">
                  {topFive.map((entry) => (
                    <li key={entry.name}>
                      {entry.name} <span className="muted-copy">({entry.picks})</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="muted-copy">
                  Tallettettuja vastauksia ei loytynyt talla suodatuksella.
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

const filterLabelStyle = {
  display: "grid",
  gap: 8,
  fontWeight: 700
} as const;
