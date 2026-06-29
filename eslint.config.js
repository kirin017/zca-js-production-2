import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
    {
        files: ["**/*.{js,ts,jsx,tsx}"],
        plugins: { js },
        extends: ["js/recommended"],
        languageOptions: { globals: globals.node },
    },
    tseslint.configs.recommended,
    {
        files: ["ui-next/**/*.{ts,tsx}"],
        languageOptions: { globals: { ...globals.browser, ...globals.es2022 } },
    },
    {
        rules: {
            "@typescript-eslint/consistent-type-imports": "error",
            "no-extra-boolean-cast": "off",
        },
    },
    globalIgnores([
        "dist/*",
        "ui/server.js",
        ".venv/*",
        "mcp/dist/*",
        "tmp-work/**",
        "external/**",
        ".worktrees/**",
        ".vercel/**",
        "server/build/**",
        "ui-next/dist/**",
        "ui-next/coverage/**",
    ]),
]);
