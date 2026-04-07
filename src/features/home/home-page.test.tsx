import { render, screen } from "@testing-library/react";

import { HomePage } from "./home-page";

describe("HomePage", () => {
  it("shows the two primary actions for the quiz", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("link", { name: /aloita visa/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /katso tulokset/i })
    ).toBeInTheDocument();
  });

  it("keeps the landing page focused on the main hero only", () => {
    render(<HomePage />);

    expect(screen.queryByText(/mita mukana/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/kokemus/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/data/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/top 5 \+ ika/i)).not.toBeInTheDocument();
  });
});
