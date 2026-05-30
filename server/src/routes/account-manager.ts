import { Hono } from "hono";
import { z } from "zod";
import type { API } from "../../../dist/apis.js";
import { Zalo } from "../../../dist/index.js";
import { ZaloApiError } from "../../../dist/Errors/index.js";
import { getBotStatus, startBot, stopBot } from "../bot.ts";
import { callMcpTool, connectPayosMcp, getMcpStatus, getPayosMcpStatus } from "../chat.ts";
import { sessionMiddleware } from "../middleware/session.ts";
import {
    addSession,
    buildZaloOptions,
    getSession,
    getStoredLogins,
    listSessions,
    persistLogin,
    resolvePublicIp,
    resolveSessionIdentity,
} from "../sessions.ts";
import {
    clearBotLogs,
    getBotLogs,
    getAccountSnapshot,
    loadProxies,
    saveAccountSnapshot,
    type StoredAccountSnapshot,
    type StoredAccountProfile,
    type StoredFriendSummary,
    type StoredGroupSummary,
    type StoredSyncList,
} from "../store.ts";

type ManageEnv = { Variables: { api: API } };
type SyncSource = "api" | "mcp";

const SyncBodySchema = z.object({
    source: z.enum(["api", "mcp"]).default("api"),
    targets: z.array(z.enum(["status", "friends", "groups"])).default(["status", "friends", "groups"]),
});
const RemoveFriendBodySchema = z.object({
    friendId: z.string().min(1),
});
const ExportQuerySchema = z.object({
    target: z.enum(["friends", "groups"]),
    format: z.enum(["csv", "json"]).default("csv"),
});
const UpdateProxyBodySchema = z.object({
    proxyUrl: z.string().optional(),
});

const app = new Hono<ManageEnv>();

function mapProfile(raw: unknown, source: SyncSource): StoredAccountProfile {
    const profile = raw as {
        userId?: string;
        displayName?: string;
        zaloName?: string;
        status?: string;
        avatar?: string;
    };
    return {
        userId: String(profile.userId ?? ""),
        displayName: profile.displayName,
        zaloName: profile.zaloName,
        status: profile.status,
        avatar: profile.avatar,
        syncedAt: new Date().toISOString(),
        source,
    };
}

function mapFriends(raw: unknown, source: SyncSource): StoredSyncList<StoredFriendSummary> {
    const items = Array.isArray(raw) ? raw : [];
    const mapped = items.map((item) => {
        const friend = item as {
            userId?: string;
            displayName?: string;
            zaloName?: string;
            username?: string;
            avatar?: string;
            status?: string;
        };
        return {
            userId: String(friend.userId ?? ""),
            displayName: friend.displayName,
            zaloName: friend.zaloName,
            username: friend.username,
            avatar: friend.avatar,
            status: friend.status,
        };
    }).sort((a, b) => (a.displayName || a.zaloName || a.userId).localeCompare(b.displayName || b.zaloName || b.userId, "vi"));

    return {
        total: mapped.length,
        syncedAt: new Date().toISOString(),
        source,
        items: mapped,
    };
}

function mapGroups(raw: unknown, source: SyncSource): StoredSyncList<StoredGroupSummary> {
    const items = Array.isArray(raw) ? raw : [];
    const mapped = items.map((item) => {
        const group = item as {
            groupId?: string;
            name?: string;
            totalMember?: number;
            avt?: string;
            type?: number;
        };
        return {
            groupId: String(group.groupId ?? ""),
            name: group.name || String(group.groupId ?? ""),
            totalMember: group.totalMember,
            avatar: group.avt,
            type: group.type,
        };
    }).sort((a, b) => a.name.localeCompare(b.name, "vi"));

    return {
        total: mapped.length,
        syncedAt: new Date().toISOString(),
        source,
        items: mapped,
    };
}

async function fetchProfile(api: API, accountId: string, source: SyncSource): Promise<StoredAccountProfile> {
    if (source === "mcp") {
        const res = await callMcpTool(accountId, "account_fetch_info");
        const profile = (res as { profile?: unknown })?.profile ?? {};
        return mapProfile(profile, source);
    }

    const res = await api.fetchAccountInfo();
    return mapProfile(res.profile, source);
}

async function fetchFriends(api: API, accountId: string, source: SyncSource): Promise<StoredSyncList<StoredFriendSummary>> {
    if (source === "mcp") {
        const res = await callMcpTool(accountId, "friend_get_all");
        return mapFriends(res, source);
    }

    return mapFriends(await api.getAllFriends(), source);
}

async function fetchGroups(api: API, accountId: string, source: SyncSource): Promise<StoredSyncList<StoredGroupSummary>> {
    async function getGroupIdsViaMcp() {
        const res = await callMcpTool(accountId, "group_get_all");
        const gridVerMap = (res as { gridVerMap?: Record<string, string> })?.gridVerMap ?? {};
        return Object.keys(gridVerMap);
    }

    async function getGroupIdsViaApi() {
        const res = await api.getAllGroups();
        return Object.keys(res.gridVerMap ?? {});
    }

    async function getGroupInfoViaMcp(groupId: string) {
        const info = await callMcpTool(accountId, "group_get_info", { group_id: groupId });
        return (info as { gridInfoMap?: Record<string, unknown> })?.gridInfoMap ?? {};
    }

    async function getGroupInfoViaApi(groupId: string) {
        const info = await api.getGroupInfo(groupId);
        return info.gridInfoMap ?? {};
    }

    let groupIds: string[] = [];
    let effectiveSource: SyncSource = source;

    if (source === "mcp") {
        try {
            groupIds = await getGroupIdsViaMcp();
        } catch {
            groupIds = await getGroupIdsViaApi();
            effectiveSource = "api";
        }
    } else {
        groupIds = await getGroupIdsViaApi();
    }

    const validGroupIds = groupIds.map((id) => String(id).trim()).filter(Boolean);
    const groupInfoMap: Record<string, unknown> = {};
    const failedGroupIds: string[] = [];

    for (const groupId of validGroupIds) {
        try {
            const partial = effectiveSource === "mcp"
                ? await getGroupInfoViaMcp(groupId)
                : await getGroupInfoViaApi(groupId);
            Object.assign(groupInfoMap, partial);
        } catch {
            if (effectiveSource === "mcp") {
                try {
                    const partial = await getGroupInfoViaApi(groupId);
                    Object.assign(groupInfoMap, partial);
                    effectiveSource = "api";
                    continue;
                } catch {
                    // fall through to mark this group as failed
                }
            }

            failedGroupIds.push(groupId);
        }
    }

    if (!Object.keys(groupInfoMap).length && failedGroupIds.length) {
        throw new Error(`Không lấy được thông tin nhóm. Group ID lỗi: ${failedGroupIds.join(", ")}`);
    }

    return mapGroups(Object.values(groupInfoMap), effectiveSource);
}

function buildBaseSnapshot(accountId: string): StoredAccountSnapshot {
    const session = getSession(accountId);
    const stored = getStoredLogins().find((item) => item.accountId === accountId);
    const existing = getAccountSnapshot(accountId);
    return {
        accountId,
        ownId: session?.ownId || existing?.ownId || stored?.ownId,
        displayName: session?.displayName || existing?.displayName || stored?.displayName,
        proxyUrl: session?.proxyUrl || existing?.proxyUrl || stored?.proxyUrl,
        loginAt: session?.loginAt?.toISOString() || existing?.loginAt || stored?.loginAt,
        lastStatus: existing?.lastStatus,
        profile: existing?.profile,
        friends: existing?.friends,
        groups: existing?.groups,
    };
}

function buildOfflineStatus(loginAt?: string) {
    return {
        ok: false,
        message: "Chưa đăng nhập. Bấm Quét QR lại để khôi phục bằng IMEI/client đã lưu.",
        checkedAt: loginAt || new Date().toISOString(),
        source: "api" as const,
    };
}

function getAccountNick(snapshot: StoredAccountSnapshot): string {
    return snapshot.profile?.displayName
        || snapshot.profile?.zaloName
        || snapshot.displayName
        || snapshot.ownId
        || snapshot.accountId;
}

function makeSafeFilePart(value: string): string {
    return value
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase() || "account";
}

function escapeCsv(value: unknown): string {
    const text = String(value ?? "");
    if (text.includes("\"") || text.includes(",") || text.includes("\n")) {
        return `"${text.replace(/"/g, "\"\"")}"`;
    }
    return text;
}

function buildFriendsCsv(snapshot: StoredAccountSnapshot): string {
    const friends = snapshot.friends?.items ?? [];
    const rows = [
        ["account_nick", "account_id", "user_id", "display_name", "zalo_name", "username", "status", "avatar"],
        ...friends.map((item) => [
            getAccountNick(snapshot),
            snapshot.accountId,
            item.userId,
            item.displayName ?? "",
            item.zaloName ?? "",
            item.username ?? "",
            item.status ?? "",
            item.avatar ?? "",
        ]),
    ];

    return rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
}

function buildGroupsCsv(snapshot: StoredAccountSnapshot): string {
    const groups = snapshot.groups?.items ?? [];
    const rows = [
        ["account_nick", "account_id", "group_id", "name", "total_member", "type", "avatar"],
        ...groups.map((item) => [
            getAccountNick(snapshot),
            snapshot.accountId,
            item.groupId,
            item.name,
            item.totalMember ?? "",
            item.type ?? "",
            item.avatar ?? "",
        ]),
    ];

    return rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
}

function buildExportFilename(snapshot: StoredAccountSnapshot, target: "friends" | "groups", format: "csv" | "json"): string {
    return `${makeSafeFilePart(getAccountNick(snapshot))}-${target}.${format}`;
}

app.get("/", async (c) => {
    try {
        await connectPayosMcp();
    } catch {
        // ignore payOS MCP bootstrap errors in overview
    }

    const sessions = listSessions();
    const storedLogins = getStoredLogins();
    const sessionsByAccount = new Map(sessions.map((session) => [session.accountId, session]));
    const storedByAccount = new Map(storedLogins.map((stored) => [stored.accountId, stored]));
    const accountIds = Array.from(new Set([
        ...sessions.map((session) => session.accountId),
        ...storedLogins.map((stored) => stored.accountId),
    ]));
    const mcpStatus = getMcpStatus();
    const payosStatus = getPayosMcpStatus();
    const snapshots = accountIds.map((accountId) => {
        const session = sessionsByAccount.get(accountId);
        const stored = storedByAccount.get(accountId);
        const snapshot = buildBaseSnapshot(accountId);
        const bot = session ? getBotStatus(accountId) : undefined;
        const active = !!session;
        const loginAt = session?.loginAt.toISOString() || snapshot.loginAt || stored?.loginAt || new Date().toISOString();
        return {
            accountId,
            active,
            hasStoredCredentials: !!stored,
            ownId: session?.ownId || snapshot.ownId || stored?.ownId,
            displayName: session?.displayName || snapshot.displayName || snapshot.profile?.displayName || snapshot.profile?.zaloName || stored?.displayName,
            ip: session?.ip || stored?.ip,
            proxyUrl: session?.proxyUrl || snapshot.proxyUrl || stored?.proxyUrl,
            loginAt,
            friendsTotal: snapshot.friends?.total ?? 0,
            groupsTotal: snapshot.groups?.total ?? 0,
            connectionStatus: {
                zalo: active,
                mcp: active && (!!mcpStatus[accountId] || payosStatus.connected),
                mcpToolCount: active ? (mcpStatus[accountId]?.toolCount ?? 0) + payosStatus.toolCount : 0,
                zaloToolCount: active ? mcpStatus[accountId]?.toolCount ?? 0 : 0,
                payos: active && payosStatus.connected,
                payosToolCount: active ? payosStatus.toolCount : 0,
            },
            bot: {
                running: !!bot,
                processedMessages: bot?.processedMessages ?? 0,
                lastReplyAt: bot?.lastReplyAt,
                lastError: bot?.lastError,
            },
            accountCondition: active ? snapshot.lastStatus ?? {
                ok: false,
                message: "Chưa kiểm tra",
                checkedAt: snapshot.loginAt || loginAt,
                source: "api" as const,
            } : buildOfflineStatus(loginAt),
        };
    });

    return c.json({ ok: true, data: { accounts: snapshots, proxies: loadProxies() } });
});

app.get("/:accountId", async (c) => {
    const accountId = c.req.param("accountId");
    const session = getSession(accountId);
    const stored = getStoredLogins().find((item) => item.accountId === accountId);
    if (!session && !stored) return c.json({ ok: false, error: `Account "${accountId}" not found` }, 404);

    try {
        await connectPayosMcp();
    } catch {
        // ignore payOS MCP bootstrap errors in detail view
    }

    const snapshot = buildBaseSnapshot(accountId);
    const mcpStatus = getMcpStatus()[accountId];
    const payosStatus = getPayosMcpStatus();
    const botStatus = getBotStatus(accountId);
    const active = !!session;
    const loginAt = session?.loginAt.toISOString() || snapshot.loginAt || stored?.loginAt;
    const effectiveSnapshot = active ? snapshot : { ...snapshot, lastStatus: buildOfflineStatus(loginAt) };

    return c.json({
        ok: true,
        data: {
            session: {
                accountId,
                active,
                hasStoredCredentials: !!stored,
                ownId: session?.ownId || snapshot.ownId || stored?.ownId,
                displayName: session?.displayName || snapshot.displayName || stored?.displayName,
                ip: session?.ip || stored?.ip,
                proxyUrl: session?.proxyUrl || snapshot.proxyUrl || stored?.proxyUrl,
                loginAt,
            },
            snapshot: effectiveSnapshot,
            credentials: stored
                ? {
                      imei: stored.imei,
                      userAgent: stored.userAgent,
                      cookie: stored.cookie,
                      ip: stored.ip || session?.ip,
                      proxyUrl: stored.proxyUrl ?? session?.proxyUrl,
                  }
                : null,
            mcp: {
                connected: active && (!!mcpStatus || payosStatus.connected),
                toolCount: active ? (mcpStatus?.toolCount ?? 0) + payosStatus.toolCount : 0,
                zaloToolCount: active ? mcpStatus?.toolCount ?? 0 : 0,
                payosConnected: active && payosStatus.connected,
                payosToolCount: active ? payosStatus.toolCount : 0,
            },
            bot: active ? botStatus : null,
            botLogs: getBotLogs(accountId),
        },
    });
});

app.use("/:accountId/*", sessionMiddleware);

app.post("/:accountId/sync", async (c) => {
    const accountId = c.req.param("accountId");
    const api = c.get("api");

    let body: unknown;
    try { body = await c.req.json(); } catch { body = {}; }
    const parsed = SyncBodySchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const { source, targets } = parsed.data;
    const uniqueTargets = Array.from(new Set(targets));
    const snapshot = buildBaseSnapshot(accountId);
    const errors: string[] = [];

    if (uniqueTargets.includes("status")) {
        try {
            const profile = await fetchProfile(api, accountId, source);
            snapshot.profile = profile;
            snapshot.displayName = profile.displayName || profile.zaloName || snapshot.displayName;
            snapshot.ownId = profile.userId || snapshot.ownId;
            const session = getSession(accountId);
            if (session) {
                session.displayName = snapshot.displayName;
                session.ownId = snapshot.ownId;
            }
            snapshot.lastStatus = {
                ok: true,
                message: "Tài khoản hoạt động bình thường",
                checkedAt: new Date().toISOString(),
                source,
            };
        } catch (err) {
            snapshot.lastStatus = {
                ok: false,
                message: err instanceof Error ? err.message : String(err),
                checkedAt: new Date().toISOString(),
                source,
            };
            errors.push(`status: ${snapshot.lastStatus.message}`);
        }
    }

    if (uniqueTargets.includes("friends")) {
        try {
            snapshot.friends = await fetchFriends(api, accountId, source);
        } catch (err) {
            errors.push(`friends: ${err instanceof Error ? err.message : String(err)}`);
        }
    }

    if (uniqueTargets.includes("groups")) {
        try {
            snapshot.groups = await fetchGroups(api, accountId, source);
        } catch (err) {
            errors.push(`groups: ${err instanceof Error ? err.message : String(err)}`);
        }
    }

    saveAccountSnapshot(snapshot);

    if (errors.length) {
        return c.json({ ok: false, error: errors.join(" | "), data: snapshot }, 500);
    }

    return c.json({ ok: true, data: snapshot });
});

app.post("/:accountId/friends/remove", async (c) => {
    const accountId = c.req.param("accountId");
    const api = c.get("api");

    let body: unknown;
    try { body = await c.req.json(); } catch { return c.json({ ok: false, error: "Invalid JSON body" }, 400); }
    const parsed = RemoveFriendBodySchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const { friendId } = parsed.data;
    const snapshot = buildBaseSnapshot(accountId);

    try {
        await api.removeFriend(friendId);

        if (snapshot.friends) {
            const items = snapshot.friends.items.filter((item) => item.userId !== friendId);
            snapshot.friends = {
                ...snapshot.friends,
                items,
                total: items.length,
                syncedAt: new Date().toISOString(),
                source: "api",
            };
        }

        saveAccountSnapshot(snapshot);
        return c.json({ ok: true, data: snapshot });
    } catch (err) {
        return c.json({ ok: false, error: err instanceof Error ? err.message : String(err), data: snapshot }, 400);
    }
});

app.post("/:accountId/proxy", async (c) => {
    const accountId = c.req.param("accountId");
    const session = getSession(accountId);
    const stored = getStoredLogins().find((item) => item.accountId === accountId);
    if (!session || !stored) {
        return c.json({ ok: false, error: `Account "${accountId}" not found` }, 404);
    }

    let body: unknown;
    try { body = await c.req.json(); } catch { body = {}; }
    const parsed = UpdateProxyBodySchema.safeParse(body);
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const proxyUrl = parsed.data.proxyUrl || undefined;

    try {
        const zaloOptions = await buildZaloOptions(proxyUrl);
        const zalo = new Zalo(zaloOptions);
        const api = await zalo.login({
            imei: stored.imei,
            userAgent: stored.userAgent,
            cookie: stored.cookie,
            language: stored.language,
        });
        const identity = await resolveSessionIdentity(api);
        const ip = await resolvePublicIp(proxyUrl);
        const expectedOwnId = session.ownId || stored.ownId;

        if (expectedOwnId && identity.ownId !== expectedOwnId) {
            return c.json({ ok: false, error: `Proxy mới đăng nhập ra UID ${identity.ownId}, không khớp UID hiện tại ${expectedOwnId}` }, 400);
        }

        await stopBot(accountId);
        addSession(accountId, {
            api,
            accountId,
            displayName: identity.displayName || session.displayName,
            ownId: identity.ownId,
            ip,
            loginAt: new Date(),
            proxyUrl,
        });
        persistLogin({
            accountId,
            imei: stored.imei,
            userAgent: stored.userAgent,
            cookie: stored.cookie,
            ip,
            language: stored.language,
            proxyUrl,
            displayName: identity.displayName || session.displayName,
            ownId: identity.ownId,
            loginAt: new Date(),
        });

        const snapshot = buildBaseSnapshot(accountId);
        snapshot.proxyUrl = proxyUrl;
        snapshot.displayName = identity.displayName || snapshot.displayName;
        snapshot.ownId = identity.ownId;
        saveAccountSnapshot(snapshot);

        return c.json({
            ok: true,
            data: {
                accountId,
                ownId: identity.ownId,
                displayName: identity.displayName || session.displayName,
                proxyUrl: proxyUrl ?? null,
            },
        });
    } catch (err) {
        const message = err instanceof ZaloApiError ? err.message : String(err);
        if (err instanceof ZaloApiError) {
            return c.json(
                {
                    ok: false,
                    error: `${message}. Stored cookie/session can no longer create a new login. Use "Quet QR lai" with the proxy selected instead of "Ap dung proxy".`,
                },
                400,
            );
        }
        return c.json({ ok: false, error: message }, 500);
    }
});

app.post("/:accountId/bot/start", async (c) => {
    const accountId = c.req.param("accountId");
    try {
        const data = await startBot(accountId);
        return c.json({ ok: true, data });
    } catch (err) {
        return c.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, 500);
    }
});

app.post("/:accountId/bot/stop", async (c) => {
    const accountId = c.req.param("accountId");
    await stopBot(accountId);
    return c.json({ ok: true, data: null });
});

app.get("/:accountId/bot/logs", (c) => {
    const accountId = c.req.param("accountId");
    return c.json({
        ok: true,
        data: {
            bot: getBotStatus(accountId),
            botLogs: getBotLogs(accountId),
        },
    });
});

app.delete("/:accountId/bot/logs", (c) => {
    const accountId = c.req.param("accountId");
    clearBotLogs(accountId);
    return c.json({ ok: true, data: [] });
});

app.get("/:accountId/export", (c) => {
    const accountId = c.req.param("accountId");
    const parsed = ExportQuerySchema.safeParse({
        target: c.req.query("target"),
        format: c.req.query("format") || "csv",
    });
    if (!parsed.success) return c.json({ ok: false, error: parsed.error.flatten() }, 400);

    const snapshot = buildBaseSnapshot(accountId);
    const { target, format } = parsed.data;
    const nick = getAccountNick(snapshot);
    const fileName = buildExportFilename(snapshot, target, format);

    if (target === "friends" && !snapshot.friends) {
        return c.json({ ok: false, error: `Chưa có dữ liệu bạn bè cho nick "${nick}". Hãy bấm "Cập nhật bạn bè" trước.` }, 400);
    }

    if (target === "groups" && !snapshot.groups) {
        return c.json({ ok: false, error: `Chưa có dữ liệu nhóm cho nick "${nick}". Hãy bấm "Cập nhật nhóm" trước.` }, 400);
    }

    if (format === "json") {
        const payload = target === "friends"
            ? { accountNick: nick, accountId: snapshot.accountId, exportedAt: new Date().toISOString(), friends: snapshot.friends }
            : { accountNick: nick, accountId: snapshot.accountId, exportedAt: new Date().toISOString(), groups: snapshot.groups };
        c.header("Content-Type", "application/json; charset=utf-8");
        c.header("Content-Disposition", `attachment; filename="${fileName}"`);
        return c.body(JSON.stringify(payload, null, 2));
    }

    const csv = target === "friends" ? buildFriendsCsv(snapshot) : buildGroupsCsv(snapshot);
    c.header("Content-Type", "text/csv; charset=utf-8");
    c.header("Content-Disposition", `attachment; filename="${fileName}"`);
    return c.body(csv);
});

export default app;
