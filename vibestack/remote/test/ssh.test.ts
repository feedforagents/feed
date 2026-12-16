import { describe, expect, it } from "vitest";
import { repoUrl, type SshTarget } from "../ssh.ts";

const target = (host: string): SshTarget => ({ host, port: 22, user: "git", identityFile: null, hostKeyAlias: null, knownHostsFile: null });

describe("repoUrl", () => {
  it("brackets a bare IPv6 host once", () => {
    expect(repoUrl(target("2a01::1"), "repo")).toBe("ssh://git@[2a01::1]:22/~/.vibestack/repos/repo.git");
  });

  it("does not bracket an IPv6 host that is already bracketed again", () => {
    expect(repoUrl(target("[2a01::1]"), "repo")).toBe("ssh://git@[2a01::1]:22/~/.vibestack/repos/repo.git");
  });

  it("leaves a hostname as it is", () => {
    expect(repoUrl(target("box.example"), "repo")).toBe("ssh://git@box.example:22/~/.vibestack/repos/repo.git");
  });
});
