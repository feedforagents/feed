import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded market badge ticker and market id as the bare values", () => {
  const perp = decodePost({
    id: "p1",
    authorId: "acct1",
    authorHandle: "farhan",
    content: "hi",
    marketBadge: { kind: "perp", ticker: " ACME " },
  });
  expect(perp?.card.marketBadge?.ticker).toBe("ACME");
  const prediction = decodePost({
    id: "p2",
    authorId: "acct1",
    authorHandle: "farhan",
    content: "hi",
    marketBadge: { kind: "prediction", marketId: " m1 ", ticker: " ACME " },
  });
  expect(prediction?.card.marketBadge?.marketId).toBe("m1");
  expect(prediction?.card.marketBadge?.ticker).toBe("ACME");
});
