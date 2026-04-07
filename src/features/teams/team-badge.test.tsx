import { render, screen } from "@testing-library/react";

import { TeamBadge } from "./team-badge";

describe("TeamBadge", () => {
  it("renders an accessible team logo for a known abbreviation", () => {
    const { container } = render(
      <TeamBadge
        abbreviation="BOS"
        primaryColor="#007a33"
        secondaryColor="#ba9653"
      />
    );

    expect(screen.getByLabelText(/bos logo/i)).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
