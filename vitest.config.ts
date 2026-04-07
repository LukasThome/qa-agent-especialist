import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "path"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/tests/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["node_modules", ".next", "cypress"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html"],
      include: [
        "src/lib/**",
        "src/utils/**",
        "src/services/**",
        "src/stores/**",
        // New components added in this codebase — pre-existing ones are covered by Cypress CT
        "src/components/checklist-render-utils.tsx",
        "src/components/run-viewer.tsx",
        "src/components/start-run-button.tsx",
        "src/components/sign-out-button.tsx",
        "src/components/user-template-card.tsx",
        "src/components/user-template-editor.tsx",
        "src/components/fork-template-button.tsx",
        "src/components/fork-template-modal.tsx",
      ],
      exclude: [
        "src/**/*.test.ts",
        "src/**/*.spec.ts",
        "src/**/*.test.tsx",
        // Infrastructure/integration — not unit-testable (depend on DB and OAuth)
        "src/lib/auth.ts",
        "src/lib/prisma.ts",
        // Auth config — depends on NextAuth internals and OAuth providers
        "src/lib/auth.config.ts",
        // Pure data modules — no executable logic to test
        "src/lib/dev-fixtures.ts",
        // Low-level stubs/patches — not application logic
        "src/lib/prisma-mongodb-wasm-stub.mjs",
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
})
