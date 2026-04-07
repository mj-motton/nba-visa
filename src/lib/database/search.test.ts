import { describe, expect, it } from "vitest";

import { normalizeSearchTerm } from "./search";

describe("normalizeSearchTerm", () => {
  it("builds a case-insensitive contains pattern from free text", () => {
    expect(normalizeSearchTerm("  Dominique-Wilkins ")).toBe("%dominique wilkins%");
  });
});
