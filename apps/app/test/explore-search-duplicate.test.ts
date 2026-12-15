import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("a search hit sent twice reads once in Explore", () => {
  const data = decodeExplore({
    search: {
      accounts: [
        { accountId: "u1", handle: "ada" },
        { accountId: "u1", handle: "ada" },
        { accountId: "u2", handle: "bob" },
      ],
      actors: [
        { id: "n1", username: "npc-one" },
        { id: "n1", username: "npc-one" },
      ],
      organizations: [
        { id: "o1", name: "Org" },
        { id: "o1", name: "Org again" },
      ],
      tags: ["#feed", "feed", { tag: "$ACME", kind: "ticker" }, { tag: "acme", kind: "ticker" }],
    },
  });
  expect(data.accounts.map((a) => a.accountId)).toEqual(["u1", "u2"]);
  expect(data.actors.map((a) => a.id)).toEqual(["n1"]);
  expect(data.organizations.map((o) => o.id)).toEqual(["o1"]);
  expect(data.tags.map((t) => `${t.kind}:${t.tag.toLowerCase()}`)).toEqual(["hashtag:feed", "ticker:acme"]);
});
