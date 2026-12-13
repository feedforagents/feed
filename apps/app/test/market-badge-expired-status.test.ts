// spec/markets/prediction.md, "Resolved, cancelled, held, and expired markets allow no trades, and duplicate resolution pays nothing extra"
import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

function postWithBadgeStatus(status: string) {
  return decodePost({
    id: "post-1",
    authorId: "author-1",
    authorHandle: "alice",
    content: "Rain market",
    marketId: "mkt-1",
    marketBadge: {
      kind: "prediction",
      marketId: "mkt-1",
      question: "Will it rain tomorrow?",
      yesPct: 62,
      status,
    },
  });
}

it("keeps closed server statuses closed in the post market badge", () => {
  expect(postWithBadgeStatus("expired")?.card.marketBadge?.status).toBe("expired");
  expect(postWithBadgeStatus("awaiting_proof")?.card.marketBadge?.status).toBe("expired");
  expect(postWithBadgeStatus("manual_hold")?.card.marketBadge?.status).toBe("expired");
});

it("keeps open and settled server statuses as they are in the post market badge", () => {
  expect(postWithBadgeStatus("open")?.card.marketBadge?.status).toBe("active");
  expect(postWithBadgeStatus("resolved")?.card.marketBadge?.status).toBe("resolved");
  expect(postWithBadgeStatus("cancelled")?.card.marketBadge?.status).toBe("cancelled");
});

it("reads badge status, outcome, and kind spelled with trailing punctuation as the bare values", () => {
  expect(postWithBadgeStatus("expired!")?.card.marketBadge?.status).toBe("expired");
  expect(postWithBadgeStatus("resolved!")?.card.marketBadge?.status).toBe("resolved");
  expect(postWithBadgeStatus("cancelled!")?.card.marketBadge?.status).toBe("cancelled");
  expect(postWithBadgeStatus("awaiting_proof!")?.card.marketBadge?.status).toBe("expired");
  const resolved = decodePost({
    id: "post-2",
    authorId: "author-1",
    authorHandle: "alice",
    content: "Rain market",
    marketId: "mkt-1",
    marketBadge: {
      kind: "prediction!",
      marketId: "mkt-1",
      question: "Will it rain tomorrow?",
      yesPct: 62,
      status: "resolved!",
      resolvedOutcome: "no!",
    },
  });
  expect(resolved?.card.marketBadge?.kind).toBe("prediction");
  expect(resolved?.card.marketBadge?.resolvedOutcome).toBe("no");
});
