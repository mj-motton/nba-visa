import { QuizApp } from "@/src/features/quiz/quiz-app";
import { getOrderedTeams } from "@/src/lib/quiz-data";

export const dynamic = "force-dynamic";

export default async function QuizPage() {
  const teams = await getOrderedTeams();

  return (
    <main className="page-shell">
      <section className="page-container">
        <QuizApp teams={teams} />
      </section>
    </main>
  );
}
