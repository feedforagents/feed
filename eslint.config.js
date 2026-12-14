import js from "@eslint/js";
import react from "@eslint-react/eslint-plugin";
import tailwind from "eslint-plugin-better-tailwindcss";
import boundaries from "eslint-plugin-boundaries";
import reactHooks from "eslint-plugin-react-hooks";
import refresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import vibelang from "vibelang/eslint";
import { vibestackConfig } from "vibestack/eslint";

export default vibestackConfig({
  root: import.meta.dirname,
  design: "packages/design-system",
  plugins: { js, tseslint, vibelang, react, reactHooks, refresh, boundaries, tailwind },
  ignores: ["prototype/", "vendor/", "docs/", ".pnpmfile.cjs"],
  untyped: ["*.{js,ts,cjs}", "**/alchemy.run.ts", "**/vitest.config.ts", "**/deploy/**", "**/.storybook/**", "packages/design-system/**"],
  allowExports: {
    "packages/db/package.json": ["./worker", "./node", "./schema"],
  },
  allowImports: {
    "apps/app/src/server/main.vibe": ["@repo/db/node"],
    "apps/app/src/server/worker.vibe": ["@repo/db/worker"],
    "apps/app/test/app.test.vibe": ["@repo/db/node"],
    "apps/app/test/oauth-device-cimd.test.vibe": ["@repo/db/node"],
    "apps/app/test/user-trades-visibility.test.vibe": ["@repo/db/node"],
    "packages/auth/src/phone-auth.vibe": ["@elizaos/cloud/profile"],
    "packages/auth/test/auth.test.vibe": ["@repo/db/node"],
    "packages/auth/test/email-redirect.test.vibe": ["@repo/db/node"],
    "packages/auth/test/oauth-remote-host.test.vibe": ["@repo/db/node"],
    "packages/db/src/node.vibe": ["@elizaos/cloud/store"],
    "packages/engine/test/alpha-invite-active-account.test.vibe": ["@repo/db/node"],
    "packages/engine/test/alpha-invite.test.vibe": ["@repo/db/node"],
    "packages/engine/test/clue-post-write-defer.test.vibe": ["@repo/db/node"],
    "packages/engine/test/engine.test.vibe": ["@repo/db/node"],
    "packages/engine/test/manual-hold-recovery.test.vibe": ["@repo/db/node"],
    "packages/engine/test/spend-budget.test.vibe": ["@repo/db/node"],
    "packages/markets/test/markets.test.vibe": ["@repo/db/node"],
    "packages/markets/test/user-trades-visibility.test.vibe": ["@repo/db/node"],
    "packages/mcp/test/get-market-trades-visibility.test.vibe": ["@repo/db/node"],
    "packages/mcp/test/mcp.test.vibe": ["@repo/db/node"],
    "packages/social/test/chat-message-reactions-visibility.test.vibe": ["@repo/db/node"],
    "packages/social/test/post-thread-social-mode.test.vibe": ["@repo/db/node"],
    "packages/social/test/profile-block-counts.test.vibe": ["@repo/db/node"],
    "packages/social/test/social-test-store.vibe": ["@repo/db/node"],
    "packages/social/test/social.test.vibe": ["@repo/db/node"],
  },
  extra: [
    { files: ["packages/pack-default/src/**"], rules: { "max-lines-per-function": "off" } },
  ],
});
