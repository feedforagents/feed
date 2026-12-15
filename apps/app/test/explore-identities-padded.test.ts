import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("read padded Explore account, actor, and org identities as the bare values", () => {
  const explore = decodeExplore({
    search: {
      accounts: [{ accountId: " acct1 ", handle: " farhan " }],
      actors: [{ id: " actor1 ", username: " npc1 " }],
      organizations: [{ id: " org1 ", name: "Acme", ticker: " ACME " }],
    },
  });
  expect(explore.accounts[0]?.accountId).toBe("acct1");
  expect(explore.accounts[0]?.handle).toBe("farhan");
  expect(explore.actors[0]?.id).toBe("actor1");
  expect(explore.actors[0]?.username).toBe("npc1");
  expect(explore.organizations[0]?.id).toBe("org1");
  expect(explore.organizations[0]?.ticker).toBe("ACME");
});
