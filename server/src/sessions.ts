import type { API } from "../../dist/apis.js";

export type SessionEntry = {
    api: API;
    accountId: string;
    displayName?: string;
    ownId?: string;
    loginAt: Date;
    proxyUrl?: string;
};

const sessions = new Map<string, SessionEntry>();

export function getSession(id: string): SessionEntry | undefined {
    return sessions.get(id);
}

export function addSession(id: string, entry: SessionEntry): void {
    sessions.set(id, entry);
}

export function removeSession(id: string): boolean {
    return sessions.delete(id);
}

export function listSessions(): { accountId: string; displayName?: string; ownId?: string; loginAt: Date; proxyUrl?: string }[] {
    return Array.from(sessions.values()).map(({ accountId, displayName, ownId, loginAt, proxyUrl }) => ({
        accountId,
        displayName,
        ownId,
        loginAt,
        proxyUrl,
    }));
}
