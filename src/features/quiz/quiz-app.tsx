"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import { TeamBadge } from "@/src/features/teams/team-badge";
import type { PlayerSuggestion, TeamOption } from "@/src/lib/quiz-data";

type QuizAppProps = {
  teams: TeamOption[];
};

export function QuizApp({ teams }: QuizAppProps) {
  const router = useRouter();
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [age, setAge] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<PlayerSuggestion[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const playerInputRef = useRef<HTMLInputElement | null>(null);

  const currentTeam = teams[currentIndex];
  const progressLabel = useMemo(
    () => `${currentIndex + 1} / ${teams.length}`,
    [currentIndex, teams.length]
  );

  useEffect(() => {
    if (!submissionId || !currentTeam || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      const response = await fetch(
        `/api/teams/${currentTeam.slug}/players?q=${encodeURIComponent(query)}`
      );
      const data = (await response.json()) as { players: PlayerSuggestion[] };
      setSuggestions(data.players);
    }, 180);

    return () => window.clearTimeout(timeout);
  }, [currentTeam, query, submissionId]);

  useEffect(() => {
    if (!submissionId || !currentTeam) {
      return;
    }

    playerInputRef.current?.focus();
  }, [currentIndex, currentTeam, submissionId]);

  async function startQuiz() {
    const numericAge = Number.parseInt(age, 10);

    if (!Number.isFinite(numericAge) || numericAge <= 0) {
      setStatus("Anna kelvollinen ika ennen visan aloitusta.");
      return;
    }

    setStatus("Luodaan vastaussessio...");

    const response = await fetch("/api/quiz/submission", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ age: numericAge })
    });
    const data = (await response.json()) as { submissionId: string };

    setSubmissionId(data.submissionId);
    setStatus(null);
  }

  function handlePick(player: PlayerSuggestion) {
    if (!submissionId) {
      return;
    }

    startTransition(async () => {
      setStatus(`Tallennetaan valinta: ${player.name}`);

      await fetch(`/api/quiz/submission/${submissionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamSlug: currentTeam.slug,
          playerId: player.id
        })
      });

      if (currentIndex === teams.length - 1) {
        router.push(`/results/${submissionId}`);
        return;
      }

      setCurrentIndex((index) => index + 1);
      setQuery("");
      setSuggestions([]);
      setStatus(null);
    });
  }

  if (!submissionId) {
    return (
      <section className="glass-panel">
        <p className="eyebrow">Aloita visa</p>
        <h2 className="section-title">Ensin ika, sitten 30 joukkuetta</h2>
        <p className="lede">
          Vastaat joka joukkueesta yhdella nimella. Ehdotukset tulevat kyseisen
          franchisen koko historiasta.
        </p>
        <div className="stats-grid">
          <div className="stat-card">
            <p className="eyebrow">Jarjestys</p>
            <span className="stat-value">East then West</span>
          </div>
          <div className="stat-card">
            <p className="eyebrow">Valinta</p>
            <span className="stat-value">1 pelaaja</span>
          </div>
          <div className="stat-card">
            <p className="eyebrow">Lopuksi</p>
            <span className="stat-value">Vertailu</span>
          </div>
        </div>
        <div className="form-stack">
          <label htmlFor="age" style={labelStyle}>
            Ika
          </label>
          <input
            id="age"
            type="number"
            min={1}
            max={120}
            value={age}
            onChange={(event) => setAge(event.target.value)}
            className="input-shell"
          />
          <button type="button" onClick={startQuiz} className="button-primary">
            Aloita visa
          </button>
        </div>
        {status ? <p className="muted-copy">{status}</p> : null}
      </section>
    );
  }

  return (
    <section className="glass-panel">
      <div className="quiz-topline">
        <p className="eyebrow">{currentTeam.conference}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <Link href="/" className="button-secondary">
            Keskeyta ja palaa etusivulle
          </Link>
          <div className="progress-pill">{progressLabel}</div>
        </div>
      </div>

      <div className="team-header">
        <TeamBadge
          abbreviation={currentTeam.abbreviation}
          primaryColor={currentTeam.primaryColor}
          secondaryColor={currentTeam.secondaryColor}
        />
        <div className="team-meta">
          <h2 className="team-title">
            {currentTeam.city} {currentTeam.name}
          </h2>
          <p className="lede">
            Kuka pelaaja tulee ensimmaisena mieleen taman joukkueen historiasta?
          </p>
        </div>
      </div>

      <div
        className="team-accent-bar"
        style={{
          background: `linear-gradient(90deg, ${currentTeam.primaryColor}, ${currentTeam.secondaryColor})`
        }}
      />

      <div className="form-stack">
        <label htmlFor="player" style={labelStyle}>
          Kirjoita nimi
        </label>
        <input
          id="player"
          ref={playerInputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ala kirjoittaa pelaajan nimea"
          className="input-shell"
        />
      </div>

      <div className="list-stack">
        {suggestions.map((player) => (
          <button
            key={player.id}
            type="button"
            onClick={() => handlePick(player)}
            className="suggestion-card"
            disabled={isPending}
          >
            <span style={{ fontWeight: 700, fontSize: "1.03rem" }}>{player.name}</span>
            <span className="muted-copy">
              {player.years} · {player.stats.ppg} PPG · {player.stats.rpg} RPG ·{" "}
              {player.stats.apg} APG
            </span>
          </button>
        ))}
      </div>

      {!suggestions.length && query.trim().length >= 2 ? (
        <p className="muted-copy">
          Ei osumia viela. Jatka kirjoittamista tai tarkista kirjoitusasu.
        </p>
      ) : null}

      {status ? <p className="muted-copy">{status}</p> : null}
    </section>
  );
}

const labelStyle = {
  fontWeight: 700
};
