import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore organization does not carry an avatar", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", avatarUrl: "a.png" }] } });
  expect(data.organizations[0]?.avatarUrl).toBeNull();
});
