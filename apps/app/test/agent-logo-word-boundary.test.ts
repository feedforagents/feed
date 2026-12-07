// spec/app/index.md, "Story: Connect and revoke the account's single AI agent"
import { expect, it } from "vitest";
import { matchAgentLogo } from "../src/web/types.ts";

const STORY = `spec/app/index.md, "Story: Connect and revoke the account's single AI agent"`;

it(`a client name that merely contains a brand substring gets no agent logo (${STORY})`, () => {
  expect(matchAgentLogo("Metaphor Notes")).toBeUndefined();
  expect(matchAgentLogo("Claudette")).toBeUndefined();
  expect(matchAgentLogo("Cursorly")).toBeUndefined();
});

it(`a client name with the brand as a whole word keeps its agent logo (${STORY})`, () => {
  expect(matchAgentLogo("Claude Code")).toBe("Claude");
  expect(matchAgentLogo("Meta AI")).toBe("Meta AI (Muse Spark)");
  expect(matchAgentLogo("OpenAI Codex")).toBe("ChatGPT");
  expect(matchAgentLogo("Hermes Agent")).toBe("Hermes Agent");
});
