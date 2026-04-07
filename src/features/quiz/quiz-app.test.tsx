import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { QuizApp } from "./quiz-app";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn()
  })
}));

const teams = [
  {
    slug: "atlanta-hawks",
    city: "Atlanta",
    name: "Hawks",
    conference: "East",
    abbreviation: "ATL",
    primaryColor: "#c8102e",
    secondaryColor: "#fdb927",
    order: 0
  },
  {
    slug: "boston-celtics",
    city: "Boston",
    name: "Celtics",
    conference: "East",
    abbreviation: "BOS",
    primaryColor: "#007a33",
    secondaryColor: "#ba9653",
    order: 1
  }
] as const;

describe("QuizApp focus behavior", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);

        if (url === "/api/quiz/submission") {
          return Promise.resolve({
            json: async () => ({ submissionId: "submission-1" })
          });
        }

        if (url.includes("/api/teams/atlanta-hawks/players")) {
          return Promise.resolve({
            json: async () => ({
              players: [
                {
                  id: "player-1",
                  name: "Dominique Wilkins",
                  positions: "SF",
                  years: "1982-1994",
                  stats: { ppg: 26.4, rpg: 6.9, apg: 2.5 }
                }
              ]
            })
          });
        }

        if (url.includes("/api/quiz/submission/submission-1/answer")) {
          return Promise.resolve({
            json: async () => ({ answerCount: 1, totalTeams: 2 })
          });
        }

        return Promise.resolve({
          json: async () => ({ players: [] })
        });
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("focuses the player input when the quiz starts and after moving to the next team", async () => {
    const user = userEvent.setup();

    render(<QuizApp teams={[...teams]} />);

    await user.type(screen.getByLabelText(/ika/i), "30");
    await user.click(screen.getByRole("button", { name: /aloita visa/i }));

    const playerInput = await screen.findByLabelText(/kirjoita nimi/i);
    await waitFor(() => expect(playerInput).toHaveFocus());

    await user.type(playerInput, "dom");

    const suggestion = await screen.findByRole("button", {
      name: /dominique wilkins/i
    });
    await user.click(suggestion);

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: /boston celtics/i })).toBeInTheDocument()
    );
    await waitFor(() => expect(screen.getByLabelText(/kirjoita nimi/i)).toHaveFocus());
  });
});
