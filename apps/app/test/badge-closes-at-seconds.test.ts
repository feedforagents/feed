import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a market badge close time in seconds as milliseconds", () => {
  const post = decodePost({
    id: "p1",
    authorHandle: "farhan",
    content: "hi",
    marketBadge: { kind: "prediction", marketId: "m1", question: "q", closesAt: 4_102_444_800 },
  });
  const badge = post?.card.marketBadge;
  if (!badge || badge.kind !== "prediction") throw new Error("expected a prediction badge");
  expect(badge.closesAt).not.toBe("Expired");
});
