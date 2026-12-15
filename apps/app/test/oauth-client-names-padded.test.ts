import { expect, it } from "vitest";
import { decodeOAuthConsent } from "../src/web/types.ts";

it("read a padded OAuth consent client name and prior grant name as the names they name", () => {
  const consent = decodeOAuthConsent({ clientId: "c1", clientName: " Claude ", priorGrantClientName: " Cursor " });
  expect(consent?.clientName).toBe("Claude");
  expect(consent?.priorGrantClientName).toBe("Cursor");
});
