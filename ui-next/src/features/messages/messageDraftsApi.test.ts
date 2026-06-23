import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteMessageDraft, getMessageDraft, saveMessageDraft } from "./messageDraftsApi";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("messageDraftsApi", () => {
    it("gets a draft with encoded path segments", async () => {
        const draft = {
            accountId: "acc/1",
            threadType: "user",
            threadId: "thread 1/2",
            content: "hello",
            warnings: [],
            updatedAt: "2026-06-23T00:00:00.000Z",
        };
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: draft })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(getMessageDraft({ accountId: "acc/1", threadType: "user", threadId: "thread 1/2" }))
            .resolves.toEqual(draft);

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/drafts/acc%2F1/user/thread%201%2F2",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("saves a draft body", async () => {
        const saved = {
            accountId: "acc1",
            threadType: "group",
            threadId: "g1",
            content: "Xin chao",
            warnings: [],
            updatedAt: "2026-06-23T00:00:00.000Z",
        };
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: saved })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            saveMessageDraft(
                { accountId: "acc1", threadType: "group", threadId: "g1" },
                { content: "Xin chao", warnings: [] },
            ),
        ).resolves.toEqual(saved);

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/drafts/acc1/group/g1",
            expect.objectContaining({
                method: "PUT",
                body: JSON.stringify({ content: "Xin chao", warnings: [] }),
            }),
        );
    });

    it("deletes a draft", async () => {
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { deleted: true } })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(deleteMessageDraft({ accountId: "acc1", threadType: "user", threadId: "u1" }))
            .resolves.toEqual({ deleted: true });

        expect(fetchMock).toHaveBeenCalledWith(
            "/messages/drafts/acc1/user/u1",
            expect.objectContaining({ method: "DELETE" }),
        );
    });
});
