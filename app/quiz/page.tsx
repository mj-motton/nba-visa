import { QuizApp } from "@/src/features/quiz/quiz-app";
import { getOrderedTeams } from "@/src/lib/quiz-data";

export default function QuizPage() {
  const teams = getOrderedTeams();

  return (
    <main className="page-shell">
      <section className="page-container">
        <QuizApp teams={teams} />
      </section>
    </main>
  );
}
