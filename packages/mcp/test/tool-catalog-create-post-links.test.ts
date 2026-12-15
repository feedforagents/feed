import { describe, expect, test } from "vitest";
import { getToolDefinition, validateToolArguments } from "../src/tool-catalog.ts";

const LINK_FIELDS = ["replyToPostId", "quotePostId", "marketId", "ticker"] as const;

describe("MCP create_post link field validation", () => {
  test("rejects a whitespace-only link field instead of dropping it", () => {
    const definition = getToolDefinition("create_post");
    expect(definition).toBeDefined();
    if (!definition) return;
    for (const field of LINK_FIELDS) {
      for (const blank of ["   ", "\t\n"]) {
        const result = validateToolArguments(definition, { content: "hello", [field]: blank });
        expect(result.ok, `${field} ${JSON.stringify(blank)}`).toBe(false);
        if (!result.ok) expect(result.message).toContain(field);
      }
      expect(validateToolArguments(definition, { content: "hello", [field]: "abc-1" }).ok, field).toBe(true);
    }
    expect(validateToolArguments(definition, { content: "hello" }).ok).toBe(true);
  });
});
