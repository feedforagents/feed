import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore organization does not carry an organization type", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", orgType: "company" }] } });
  expect(data.organizations[0]?.orgType).toBe("org");
});
