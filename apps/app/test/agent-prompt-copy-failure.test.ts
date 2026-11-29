// spec/app/index.md, "Story: Connect and revoke the account's single AI agent"
import { afterEach, expect, it, vi } from "vitest";
import { copySkillPrompt, launchAgentHost } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";

const STORY = `spec/app/index.md, "Story: Connect and revoke the account's single AI agent"`;

const initialSkills = getStoreSnapshot().skills;

function stubClipboard(writeText: ((text: string) => Promise<void>) | null): void {
  vi.stubGlobal("navigator", writeText ? { clipboard: { writeText } } : {});
}

function resetCopyState(): void {
  setStoreState({ hostActionNote: null, toasts: [], skills: initialSkills });
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetCopyState();
});

it(`copying the agent prompt without a clipboard API does not claim the prompt was copied (${STORY})`, async () => {
  resetCopyState();
  stubClipboard(null);

  await expect(copySkillPrompt("setup prompt")).rejects.toThrow();

  const s = getStoreSnapshot();
  expect(s.hostActionNote).toBeNull();
  expect(s.toasts).toEqual([]);
});

it(`copying the agent prompt reports success only after the clipboard write succeeds (${STORY})`, async () => {
  resetCopyState();
  const written: string[] = [];
  stubClipboard((text) => {
    written.push(text);
    return Promise.resolve();
  });

  await copySkillPrompt("setup prompt");

  const s = getStoreSnapshot();
  expect(written).toEqual(["setup prompt"]);
  expect(s.hostActionNote).toBe("Copied Feed agent prompt to clipboard.");
});

it(`launching an agent host whose clipboard write fails does not claim the prompt was copied (${STORY})`, async () => {
  resetCopyState();
  stubClipboard(() => Promise.reject(new Error("clipboard denied")));
  const hostId = getStoreSnapshot().skills.hosts[0].launcher.id;

  launchAgentHost(hostId);

  await vi.waitFor(() => {
    expect(getStoreSnapshot().hostActionNote).toContain("Could not copy");
  });
});

it(`launching a CLI agent host whose clipboard write fails still shows the exact command (${STORY})`, async () => {
  resetCopyState();
  stubClipboard(() => Promise.reject(new Error("clipboard denied")));
  const cliCommand = "openclaw mcp add feed --url https://feed.fun/mcp --auth oauth";
  const skills = getStoreSnapshot().skills;
  setStoreState({ skills: { ...skills, hosts: skills.hosts.map((h, i) => (i === 0 ? { ...h, cliCommand } : h)) } });

  launchAgentHost(skills.hosts[0].launcher.id);

  await vi.waitFor(() => {
    expect(getStoreSnapshot().hostActionNote).toContain(cliCommand);
  });
  expect(getStoreSnapshot().hostActionNote).not.toContain("prompt box");
});

it(`launching an agent host whose clipboard write succeeds still reports the copy (${STORY})`, async () => {
  resetCopyState();
  stubClipboard(() => Promise.resolve());
  const hostId = getStoreSnapshot().skills.hosts[0].launcher.id;

  launchAgentHost(hostId);

  await vi.waitFor(() => {
    expect(getStoreSnapshot().hostActionNote).toContain("Copied");
  });
});
