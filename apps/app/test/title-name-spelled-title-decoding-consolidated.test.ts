import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeArticle, decodeChats, decodeExplore, decodePerpMarket } from "../src/web/types.ts";

it("reads an explore actor name sent as displayName", () => {
  const data = decodeExplore({ search: { actors: [{ username: "ada", displayName: "Ada Lovelace" }] } });
  expect(data.actors[0]?.name).toBe("Ada Lovelace");
});

it("reads an explore org name sent as orgName", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", orgName: "Acme" }] } });
  expect(data.organizations[0]?.name).toBe("Acme");
});

it("reads a chat title sent as plain name", () => {
  const data = decodeChats([{ id: "c1", kind: "group", name: "Crew" }], "viewer");
  expect(data[0]?.title).toBe("Crew");
});

it("reads an alpha invite chat title sent as title", () => {
  const data = decodeAlphaInvites([{ id: "i1", title: "Alpha Crew" }]);
  expect(data[0]?.chatTitle).toBe("Alpha Crew");
});

it("reads a perp market card name sent as marketName", () => {
  const data = decodePerpMarket({ ticker: "ACME", marketName: "Acme Perp" });
  expect(data?.card.name).toBe("Acme Perp");
});

it("reads an article title sent as headline", () => {
  const data = decodeArticle({ id: "a1", headline: "Big News" });
  expect(data?.title).toBe("Big News");
});
