import { serve } from "@hono/node-server";
import app, { restoreRuntimeState } from "./app.ts";

const port = parseInt(process.env.PORT ?? "3324", 10);

serve({ fetch: app.fetch, port }, async () => {
    console.log(`ZCA-JS server running at http://localhost:${port}`);
    console.log(`  UI:      http://localhost:${port}/ui`);
    console.log(`  Swagger: http://localhost:${port}/docs`);

    const skipRestore = process.env.ZCA_DISABLE_SESSION_RESTORE === "1" || process.env.ZCA_RUNTIME_MODE === "serverless";
    if (skipRestore) {
        console.log("  Runtime state restore skipped.");
        console.log("  Startup complete.");
        return;
    }

    await restoreRuntimeState();
});
