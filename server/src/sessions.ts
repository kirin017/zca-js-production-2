import type { API } from "../../dist/apis.js";
import type { ImageMetadataGetter } from "../../dist/context.js";
import { saveSession as storeSave, removeStoredSession, loadSessions, type StoredSession } from "./store.ts";
import fs from "node:fs/promises";
import sharp from "sharp";

const imageMetadataGetter: ImageMetadataGetter = async (filePath) => {
    const data = await fs.readFile(filePath);
    const metadata = await sharp(data).metadata();
    return {
        height: metadata.height!,
        width: metadata.width!,
        size: metadata.size ?? data.length,
    };
};

export async function buildZaloOptions(proxyUrl?: string) {
    if (!proxyUrl) {
        return { imageMetadataGetter };
    }
    const nodeFetch = await import("node-fetch");
    // Always use HttpsProxyAgent regardless of the proxy URL's own protocol.
    // Zalo endpoints are all HTTPS, so we need CONNECT tunneling — which only
    // HttpsProxyAgent provides. HttpProxyAgent only works for plain HTTP targets.
    const { HttpsProxyAgent } = await import("https-proxy-agent");
    return {
        agent: new HttpsProxyAgent(proxyUrl),
        polyfill: nodeFetch.default as typeof fetch,
        imageMetadataGetter,
    };
}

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
    const removed = sessions.delete(id);
    if (removed) removeStoredSession(id);
    return removed;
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

export function persistLogin(entry: {
    accountId: string;
    imei: string;
    userAgent: string;
    cookie: unknown;
    language?: string;
    proxyUrl?: string;
    displayName?: string;
    ownId?: string;
    loginAt: Date;
}): void {
    storeSave({
        accountId: entry.accountId,
        imei: entry.imei,
        userAgent: entry.userAgent,
        cookie: entry.cookie,
        language: entry.language,
        proxyUrl: entry.proxyUrl,
        displayName: entry.displayName,
        ownId: entry.ownId,
        loginAt: entry.loginAt.toISOString(),
    });
}

export function getStoredLogins(): StoredSession[] {
    return loadSessions();
}