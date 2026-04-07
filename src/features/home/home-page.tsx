import Link from "next/link";

export function HomePage() {
  return (
    <main className="page-shell">
      <section className="page-container">
        <div className="hero-panel" style={{ maxWidth: 1120 }}>
          <div className="form-stack" style={{ gap: 22 }}>
            <p className="eyebrow">NBA Memory Quiz</p>
            <h1 className="display-title">Kuka pelaaja tulee ensin mieleen?</h1>
            <p className="lede">
              Vastaa joukkue kerrallaan, aloita idasta aakkosjarjestyksessa ja
              vertaa lopuksi valintojasi franchise-legendoihin ja muiden
              vastaajien suosikkeihin.
            </p>
            <div className="button-row">
              <Link href="/quiz" className="button-primary">
                Aloita visa
              </Link>
              <Link href="/results" className="button-secondary">
                Katso tulokset
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
