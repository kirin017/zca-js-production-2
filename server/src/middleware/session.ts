import { createMiddleware } from "hono/factory";
import type { API } from "../../../dist/apis.js";
import { getSession } from "../sessions.ts";

type SessionEnv = { Variables: { api: API } };

export const sessionMiddleware = createMiddleware<SessionEnv>(async (c, next) => {
    const accountId = c.req.param("accountId");
    const session = getSession(accountId);
    if (!session) {
        return c.json({ ok: false, error: `Account "${accountId}" not found. Login first via POST /accounts/login` }, 404);
    }
    c.set("api", session.api);
    await next();
});
