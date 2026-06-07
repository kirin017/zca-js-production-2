export type RuntimeMode = "local" | "serverless";

export type StatefulRouteMatch = {
    reason: string;
};

const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function getRuntimeMode(): RuntimeMode {
    if (process.env.ZCA_RUNTIME_MODE === "serverless" || process.env.VERCEL === "1") {
        return "serverless";
    }

    return "local";
}

export function getSupabaseConfigStatus() {
    const required = ["SUPABASE_URL", "SUPABASE_ANON_KEY"] as const;
    const missing = required.filter((key) => !process.env[key]);
    const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
    const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

    return {
        ok: missing.length === 0,
        missing,
        hasDatabaseUrl,
        hasServiceRoleKey,
    };
}

export function matchStatefulRoute(method: string, path: string): StatefulRouteMatch | null {
    const normalizedMethod = method.toUpperCase();
    const normalizedPath = path.replace(/\/+$/, "") || "/";

    if (normalizedMethod === "GET" && /^\/accounts(?:\/[^/]+)?\/login\/qr$/.test(normalizedPath)) {
        return { reason: "QR login requires a long-lived worker process." };
    }

    if (normalizedMethod === "GET" && /^\/api\/[^/]+\/listen$/.test(normalizedPath)) {
        return { reason: "Zalo event listening requires a long-lived worker process." };
    }

    if (normalizedPath === "/ui/chat" || normalizedPath.startsWith("/ui/mcp/")) {
        return { reason: "AI chat and MCP tool bridges require stateful local processes." };
    }

    if (
        MUTATION_METHODS.has(normalizedMethod)
        && (
            normalizedPath.startsWith("/api/")
            || normalizedPath.startsWith("/accounts/")
            || normalizedPath.startsWith("/phase1/")
            || normalizedPath.startsWith("/messages/")
        )
    ) {
        return { reason: "Zalo mutations must run through the durable worker API." };
    }

    return null;
}
