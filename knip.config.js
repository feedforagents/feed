import vibelang from "vibelang/knip"

export default {
  compilers: { vibe: vibelang, vibex: vibelang },
  "ignore": [
    "**/test/fixtures/**",
    "vendor/**",
    "**/.alchemy/**",
    "**/.wrangler/**"
  ],
  "ignoreExportsUsedInFile": true,
  "workspaces": {
    ".": {
      "entry": [
        "alchemy.run.ts"
      ],
      "project": [
        "alchemy.run.ts"
      ],
      "ignoreDependencies": [
        "@alchemy.run/test",
        "@cloudflare/workers-types",
        "@informalsystems/quint",
        "@repo/design-system",
        "@vitest/browser",
        "miniflare",
        "vibelang-runtime",
        "wrangler"
      ]
    },
    "packages/cli": {
      "entry": [
        "src/index.ts",
        "src/main.ts",
        "test/**/*.test.ts"
      ],
      "project": [
        "src/**/*.ts",
        "test/**/*.ts"
      ]
    },
    "packages/ui": {
      "entry": [
        "src/**/*.{meta,stories}.tsx"
      ],
      "project": [
        "**/*.{ts,tsx,vibe,vibex,css}"
      ],
      "ignoreDependencies": [
        "tailwindcss"
      ]
    },
    "packages/design-system": {
      "ignoreDependencies": [
        "eslint",
        "eslint-plugin-better-tailwindcss",
        "tailwindcss",
        "typescript-eslint"
      ]
    },
    "packages/*": {
      "entry": [
        "src/index.{ts,vibe}",
        "test/**/*.test.{ts,tsx,vibe}",
        "test/drivers/*.ts",
        "src/**/*.{schema,contract}.{ts,vibe}"
      ],
      "project": [
        "src/**/*.{ts,tsx,vibe,vibex}",
        "test/**/*.{ts,tsx,vibe,vibex}"
      ]
    },
    "apps/*": {
      "entry": [
        "src/web/main.tsx",
        "src/server/main.vibe",
        "src/server/worker.vibe",
        "deploy/**/*.test.ts",
        "deploy/vitest.config.ts",
        "test/bombadil.ts",
        "test/**/*.test.{ts,tsx,vibe}",
        "test/drivers/*.ts",
        "src/**/*.{schema,contract}.{ts,vibe}"
      ],
      "project": [
        "src/**/*.{ts,tsx,vibe,vibex,css}",
        "deploy/**/*.{ts,tsx}",
        "test/**/*.{ts,tsx,vibe,vibex}"
      ],
      "ignoreDependencies": [
        "tailwindcss"
      ]
    }
  }
}
