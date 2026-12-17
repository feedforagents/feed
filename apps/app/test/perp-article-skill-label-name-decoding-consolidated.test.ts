import { expect, it } from "vitest";
import { decodeArticle, decodePerpMarket, decodePost, decodeSkillHosts } from "../src/web/types.ts";

it("reads a perp history point label sent as name", () => {
  const data = decodePerpMarket({ ticker: "BTC", history: [{ name: "09:00", value: 100 }] });
  expect(data?.history[0]?.label).toBe("09:00");
});

it("reads a perp badge name sent as title", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "perp", ticker: "BTC", title: "Bitcoin" } });
  expect(data?.card.marketBadge?.label).toBe("Bitcoin");
});

it("reads a fallback perp badge label sent as name", () => {
  const data = decodePost({ id: "p1", marketBadge: { ticker: "BTC", name: "Bitcoin" } });
  expect(data?.card.marketBadge?.label).toBe("Bitcoin");
});

it("reads an article source sent as sourceName", () => {
  const data = decodeArticle({ id: "a1", sourceName: "Example Wire" });
  expect(data?.source).toBe("Example Wire");
});

it("reads an article summary sent as description", () => {
  const data = decodeArticle({ id: "a1", description: "A short summary" });
  expect(data?.summary).toBe("A short summary");
});

it("reads a skill host label sent as name", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", name: "Claude Custom" }] });
  expect(data.hosts[0]?.launcher.label).toBe("Claude Custom");
});
