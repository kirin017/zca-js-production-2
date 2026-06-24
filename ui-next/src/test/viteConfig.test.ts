import { describe, expect, it } from "vitest";
import config from "../../vite.config";

describe("vite config", () => {
    it("proxies the shared tools dataset routes to the main server in dev", () => {
        const proxy = config.server?.proxy as Record<string, string> | undefined;

        expect(proxy?.["/ui/tools"]).toBe("http://localhost:3324");
    });
});
