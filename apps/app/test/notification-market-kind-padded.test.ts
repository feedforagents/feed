import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a padded notification market kind and invite status", () => {
  const payload = decodeNotifications([
    { id: "n1", kind: "reply", marketKind: " Prediction ", ticker: "ABC" },
    { id: "n2", kind: "group_invite", inviteStatus: " Pending " },
  ]);
  expect(payload.items[0]?.marketKind).toBe("prediction");
  expect(payload.items[1]?.item.invitePending).toBe(true);
});
