import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
    base: "/ui-next/",
    plugins: [react()],
    server: {
        proxy: {
            "/accounts": "http://localhost:3324",
            "/messages": "http://localhost:3324",
            "/phase1": "http://localhost:3324",
            "/content-review": "http://localhost:3324",
            "/payos": "http://localhost:3324",
            "/api": "http://localhost:3324",
            "/openapi.json": "http://localhost:3324",
            "/ui/chat": "http://localhost:3324",
            "/ui/llm": "http://localhost:3324",
            "/ui/mcp": "http://localhost:3324",
            "/ui/tools": "http://localhost:3324",
            "/method-status": "http://localhost:3324",
        },
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: "./src/test/setup.ts",
    },
});
