// spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution"
import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile connected-client name with trailing punctuation as the bare name", () => {
  const client = (activeAgentClientName: string) =>
    decodeProfileBundle({ profile: { id: "user-1", handle: "bob", activeAgentClientName } }, null)?.summary.connectedClient;
  for (const suffix of ["!", "."]) expect(client(`Claude${suffix}`)).toBe("Claude");
  expect(client("Claude (beta)")).toBe("Claude (beta)");
  expect(client("Claude_")).toBe("Claude_");
  expect(client(" Claude! ")).toBe("Claude");
  expect(client("café!")).toBe("café");
  expect(client("cafe\u0301!")).toBe("cafe\u0301");
  expect(client("Claude2")).toBe("Claude2");
  expect(client("!!!")).toBeUndefined();
});
