import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a market badge with a resolved outcome reads as resolved", () => {
  const post = decodePost({ id: "p1", marketBadge: { kind: "prediction", question: "q", status: "active", resolvedOutcome: "yes" } });
  expect((post?.card.marketBadge as { status?: string } | undefined)?.status).toBe("resolved");
});
