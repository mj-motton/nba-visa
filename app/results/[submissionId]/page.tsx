import Link from "next/link";
import { notFound } from "next/navigation";

import { TeamBadge } from "@/src/features/teams/team-badge";
import { getSubmissionResults } from "@/src/lib/quiz-data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    submissionId: string;
  }>;
};

export default async function SubmissionResultsPage({ params }: PageProps) {
  const { submissionId } = await params;
  const result = await getSubmissionResults(submissionId);

  if (!result) {
    notFound();
  }

  return (
    <main className="page-shell">
      <section className="page-container" style={{ display: "grid", gap: 18 }}>
        <div>
          <p className="eyebrow">Omat tulokset</p>
          <h1 className="section-title" style={{ marginTop: 12 }}>
            Valintasi verrattuna franchise-legendoihin
          </h1>
          <p className="muted-copy">
            Ika {result.submission.age} · ika-ryhma {result.submission.age_band}
          </p>
          <div className="button-row" style={{ marginTop: 18 }}>
            <Link href="/" className="button-secondary">
              Etusivulle
            </Link>
            <Link href="/results" className="button-primary">
              Kaikkien tuloksiin
            </Link>
          </div>
        </div>

        {result.answers.map((answer) => (
          <article
            key={answer.team.slug}
            className="result-card"
            style={{ borderRadius: 28, padding: 28, display: "grid", gap: 18 }}
          >
            <div className="team-header">
              <TeamBadge
                abbreviation={answer.team.abbreviation}
                primaryColor={answer.team.primaryColor}
                secondaryColor={answer.team.secondaryColor}
              />
              <div className="team-meta">
                <h2 className="card-title">
                  {answer.team.city} {answer.team.name}
                </h2>
              </div>
            </div>

            <div
              className="team-accent-bar"
              style={{
                background: `linear-gradient(90deg, ${answer.team.primaryColor}, ${answer.team.secondaryColor})`
              }}
            />

            <div className="split-comparison">
              <section className="comparison-card">
                <p className="eyebrow">Valintasi</p>
                <h3 className="card-title" style={{ marginTop: 10, marginBottom: 8 }}>
                  {answer.selected.name}
                </h3>
                <p className="muted-copy">
                  {answer.selected.positions || "Position unknown"} · {answer.selected.years}
                </p>
                <p style={statsStyle}>
                  {answer.selected.stats.ppg} PPG · {answer.selected.stats.rpg} RPG ·{" "}
                  {answer.selected.stats.apg} APG
                </p>
              </section>

              {answer.legend ? (
                <section className="comparison-card">
                  <p className="eyebrow">Franchise-legenda</p>
                  <h3 className="card-title" style={{ marginTop: 10, marginBottom: 8 }}>
                    {answer.legend.name}
                  </h3>
                  <p className="muted-copy">
                    {answer.legend.positions || "Position unknown"} · {answer.legend.years}
                  </p>
                  <p style={statsStyle}>
                    {answer.legend.stats.ppg} PPG · {answer.legend.stats.rpg} RPG ·{" "}
                    {answer.legend.stats.apg} APG
                  </p>
                  <p className="muted-copy">{answer.legend.rationale}</p>
                </section>
              ) : null}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

const statsStyle = {
  margin: "10px 0 0",
  fontWeight: 700
};
