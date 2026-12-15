import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("read a padded Explore actor tier and org type as the values they name", () => {
  const data = decodeExplore({ search: { actors: [{ username: "alice", tier: " S " }], organizations: [{ id: "o1", orgType: " dao " }] } });
  expect(data.actors[0]?.tier).toBe("S");
  expect(data.organizations[0]?.orgType).toBe("dao");
});
