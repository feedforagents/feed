// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { expect, it } from "vitest";
import { decodeAdminReports, decodeAdminWorldFacts } from "../src/web/types.ts";

it("reads admin report and world-fact labels with trailing punctuation as the bare values", () => {
  const reports = decodeAdminReports([{ id: "r1", targetKind: "post!", targetId: "p1", status: "open!" }]);
  expect(reports[0]?.targetKind).toBe("post");
  expect(reports[0]?.status).toBe("open");
  const facts = decodeAdminWorldFacts([{ id: "f1", factText: "x", category: "markets!" }]);
  expect(facts[0]?.category).toBe("markets");
  const fallback = decodeAdminReports([{ id: "r1", targetKind: "post2", targetId: "p1", status: "open2" }]);
  expect(fallback[0]?.targetKind).toBe("post2");
  expect(fallback[0]?.status).toBe("open2");
});

it("reads admin report and world-fact labels with trailing punctuation as the bare values (trailing underscore)", () => {
  const reports = decodeAdminReports([{ id: "r1", targetKind: "post_", targetId: "p1", status: "open_" }]);
  expect(reports[0]?.targetKind).toBe("post");
  expect(reports[0]?.status).toBe("open");
  const facts = decodeAdminWorldFacts([{ id: "f1", factText: "x", category: "markets_" }]);
  expect(facts[0]?.category).toBe("markets");
  const fallback = decodeAdminReports([{ id: "r1", targetKind: "post2", targetId: "p1", status: "open2" }]);
  expect(fallback[0]?.targetKind).toBe("post2");
  expect(fallback[0]?.status).toBe("open2");
});
