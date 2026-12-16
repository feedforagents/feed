import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore organization does not carry a description", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", description: "hello" }] } });
  expect(data.organizations[0]?.description).toBe("");
});
