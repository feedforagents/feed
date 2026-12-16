import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore organization does not carry a name", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", name: "Orggy" }] } });
  expect(data.organizations[0]?.name).toBe("o1");
});
