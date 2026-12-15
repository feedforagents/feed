import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore organization sent twice reads once", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1" }, { id: "o1" }] } });
  expect(data.organizations).toHaveLength(1);
});
