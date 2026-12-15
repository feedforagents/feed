import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("read a padded Explore bio and description as the text they name", () => {
  const found = decodeExplore({ search: { accounts: [{ handle: "ada", bio: " hello " }], actors: [{ username: "bob", description: " actor " }], organizations: [{ id: "o1", description: " org " }] } });
  expect(found.accounts[0]?.bio).toBe("hello");
  expect(found.actors[0]?.description).toBe("actor");
  expect(found.organizations[0]?.description).toBe("org");
});
