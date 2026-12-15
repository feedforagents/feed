import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a market badge kind case-insensitively", () => {
  const prediction = decodePost({
    id: "p1",
    marketBadge: { kind: "Prediction", question: "Will it rain?", yesPct: 60 },
  });
  expect(prediction?.card.marketBadge).toMatchObject({ kind: "prediction", oddsPct: 60 });
  const perp = decodePost({
    id: "p2",
    marketBadge: { kind: "PERP", ticker: "ACME" },
  });
  expect(perp?.card.marketBadge).toMatchObject({ kind: "perp", ticker: "ACME" });
});
