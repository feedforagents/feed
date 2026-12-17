import { expect, test } from "vitest";
import { LATEST_MCP_PROTOCOL_VERSION, parseProtocolVersion } from "../src/tool-catalog.ts";

test("a padded supported protocol version negotiates that version, not the latest", () => {
  expect(parseProtocolVersion(" 2025-06-18 ")).toBe("2025-06-18");
  expect(parseProtocolVersion("\t2024-11-05\n")).toBe("2024-11-05");
});

test("an unknown or non-string protocol version still falls back to the latest", () => {
  expect(parseProtocolVersion(" 1999-01-01 ")).toBe(LATEST_MCP_PROTOCOL_VERSION);
  expect(parseProtocolVersion(undefined)).toBe(LATEST_MCP_PROTOCOL_VERSION);
  expect(parseProtocolVersion(20250618)).toBe(LATEST_MCP_PROTOCOL_VERSION);
});
