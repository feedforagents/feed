import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a badge sparkline time sent as an ISO timestamp", () => {
  const post = decodePost({
    id: "p1", authorHandle: "farhan", content: "hi",
    marketBadge: {
      kind: "prediction", marketId: "m1", question: "q", yesPct: 60,
      sparkline: [{ time: "2023-11-14T22:13:20.000Z", yesProbability: 0.6 }],
    },
  });
  const badge = post?.card.marketBadge;
  expect(badge?.kind).toBe("prediction");
  if (badge?.kind === "prediction") {
    expect(badge.sparkline?.[0]?.time).toBe(1_700_000_000_000);
  }
});
