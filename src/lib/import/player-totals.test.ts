import { describe, expect, it } from "vitest";

import { toPlayerTotalsRows } from "./player-totals";

describe("toPlayerTotalsRows", () => {
  it("coerces blank numeric fields to zero instead of NaN", () => {
    const columns = Array.from({ length: 33 }, () => "");
    columns[0] = "1980";
    columns[2] = "Larry Bird";
    columns[3] = "birdla01";
    columns[4] = "23";
    columns[5] = "BOS";
    columns[6] = "SF";
    columns[7] = "82";

    const csv = [
      "Season,League,Player,PlayerID,Age,Tm,Pos,G,GS,MP,FG,FGA,FG%,3P,3PA,3P%,2P,2PA,2P%,eFG%,FT,FTA,FT%,ORB,DRB,TRB,AST,STL,BLK,TOV,PF,PTS",
      columns.join(",")
    ].join("\n");

    expect(toPlayerTotalsRows(csv)).toEqual([
      expect.objectContaining({
        season: 1980,
        team: "BOS",
        games: 82,
        rebounds: 0,
        assists: 0,
        points: 0
      })
    ]);
  });
});
