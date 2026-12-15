import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a padded profile connected client and display name as the values they name", () => {
  const b = decodeProfileBundle({ profile: { id: "u1", handle: "ada", displayName: " Ada ", activeAgentClientName: " Claude " } }, null);
  expect(b?.summary.displayName).toBe("Ada");
  expect(b?.summary.connectedClient).toBe("Claude");
});
