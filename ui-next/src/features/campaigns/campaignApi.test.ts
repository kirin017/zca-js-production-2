import { afterEach, describe, expect, it, vi } from "vitest";
import { campaignApi } from "./campaignApi";

function ok(data: unknown) {
    return new Response(JSON.stringify({ ok: true, data }));
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("campaignApi", () => {
    it("loads dashboard data", async () => {
        const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, data: { accounts: [] } })));
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.dashboard()).resolves.toEqual({ accounts: [] });
        expect(fetchMock).toHaveBeenCalledWith("/phase1/dashboard", expect.objectContaining({ method: "GET" }));
    });

    it("loads CRM config and notifications and syncs a conversation event explicitly", async () => {
        const notification = {
            notification_id: "noti_1",
            type: "new_inbox",
            account_id: "bot_1",
            thread_id: "thread_1",
            message: "Tin nhắn mới",
            status: "sent",
            created_at: "2026-06-25T07:00:00.000Z",
            metadata: { event_id: "evt_1" },
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/zalo-crm/config") {
                expect(init).toMatchObject({ method: "GET" });
                return ok({
                    base_url_configured: false,
                    sync_path: "/api/zca-js/conversations/sync",
                    mock_allowed: true,
                    has_secret: false,
                    has_org_id: false,
                    has_api_key: false,
                    timeout_ms: 15000,
                });
            }
            if (url === "/phase1/notifications") {
                expect(init).toMatchObject({ method: "GET" });
                return ok([notification]);
            }
            if (url === "/phase1/zalo-crm/sync-conversation" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ event_id: "evt_1", account_id: "bot_1" });
                return ok({ mode: "mock", payload: { event_id: "evt_1", account_id: "bot_1" } });
            }
            throw new Error(`Unexpected CRM API call: ${url}`);
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.zaloCrmConfig()).resolves.toMatchObject({
            sync_path: "/api/zca-js/conversations/sync",
            mock_allowed: true,
        });
        await expect(campaignApi.notifications()).resolves.toEqual([notification]);
        await expect(
            campaignApi.syncZaloCrmConversation({ event_id: "evt_1", account_id: "bot_1" }),
        ).resolves.toEqual({ mode: "mock", payload: { event_id: "evt_1", account_id: "bot_1" } });
    });

    it("saves Zalo webhook events and creates explicit test notifications", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/webhooks/zalo-event" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    account_id: "bot_1",
                    thread_id: "thread_1",
                    thread_type: "user",
                    direction: "inbound",
                    message_text: "Xin chao",
                });
                return ok({
                    event: {
                        event_id: "evt_saved",
                        account_id: "bot_1",
                        thread_id: "thread_1",
                        thread_type: "user",
                        direction: "inbound",
                    },
                    notification: { notification_id: "noti_saved", status: "sent" },
                });
            }
            if (url === "/phase1/notifications/test" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    type: "new_inbox",
                    account_id: "bot_1",
                    thread_id: "thread_1",
                    message: "Thông báo thử từ giao diện chiến dịch",
                });
                return ok({
                    notification_id: "noti_test",
                    type: "new_inbox",
                    account_id: "bot_1",
                    thread_id: "thread_1",
                    message: "Thông báo thử từ giao diện chiến dịch",
                    status: "sent",
                    created_at: "2026-06-25T07:05:00.000Z",
                });
            }
            throw new Error(`Unexpected CRM write call: ${url}`);
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            campaignApi.saveZaloWebhookEvent({
                account_id: "bot_1",
                thread_id: "thread_1",
                thread_type: "user",
                direction: "inbound",
                message_text: "Xin chao",
            }),
        ).resolves.toMatchObject({ event: { event_id: "evt_saved", account_id: "bot_1" } });

        await expect(
            campaignApi.createTestNotification({
                type: "new_inbox",
                account_id: "bot_1",
                thread_id: "thread_1",
                message: "Thông báo thử từ giao diện chiến dịch",
            }),
        ).resolves.toMatchObject({ notification_id: "noti_test", status: "sent" });
    });

    it("manages Phase 1 agent jobs through explicit lifecycle endpoints", async () => {
        const queuedJob = {
            job_id: "job_generate_1",
            type: "generate_content",
            status: "queued",
            priority: 80,
            campaign_id: "camp_content",
            assigned_agent: "agent_mkt",
            input: { brief: "group post" },
            depends_on: ["job_source_1"],
            action_ids: [],
            created_at: "2026-06-24T08:00:00.000Z",
            updated_at: "2026-06-24T08:00:00.000Z",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (
                url ===
                "/phase1/agent-jobs?status=queued&type=generate_content&campaign_id=camp_content&assigned_agent=agent_mkt&limit=50"
            ) {
                expect(init).toMatchObject({ method: "GET" });
                return new Response(JSON.stringify({ ok: true, data: [queuedJob] }));
            }
            if (url === "/phase1/agent-jobs" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    type: "generate_content",
                    priority: 80,
                    campaign_id: "camp_content",
                    account_id: "bot_1",
                    assigned_agent: "agent_mkt",
                    requested_by: "operator",
                    input: { brief: "group post" },
                    depends_on: ["job_source_1"],
                    action_ids: [],
                });
                return new Response(JSON.stringify({ ok: true, data: queuedJob }));
            }
            if (url === "/phase1/agent-jobs/claim" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    job_id: "job_generate_1",
                    agent_id: "agent_mkt",
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: { ...queuedJob, status: "running", claimed_by: "agent_mkt", attempt_count: 1 },
                    }),
                );
            }
            if (url === "/phase1/agent-jobs/job_generate_1/complete" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    output: { saved: 3 },
                    action_ids: ["act_post_1"],
                });
                return new Response(JSON.stringify({ ok: true, data: { ...queuedJob, status: "success" } }));
            }
            if (url === "/phase1/agent-jobs/job_generate_1/fail" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ error: "LLM timeout" });
                return new Response(JSON.stringify({ ok: true, data: { ...queuedJob, status: "failed" } }));
            }
            if (url === "/phase1/agent-jobs/job_generate_1/block" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ reason: "Missing source sheet" });
                return new Response(JSON.stringify({ ok: true, data: { ...queuedJob, status: "blocked" } }));
            }
            if (url === "/phase1/agent-jobs/job_generate_1/cancel" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ reason: "Duplicate request" });
                return new Response(JSON.stringify({ ok: true, data: { ...queuedJob, status: "cancelled" } }));
            }
            if (url === "/phase1/agent-jobs/job_generate_1/requeue" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    priority: 60,
                    assigned_agent: "agent_ops",
                    reason: "Retry after sheet fixed",
                });
                return new Response(JSON.stringify({ ok: true, data: { ...queuedJob, status: "queued" } }));
            }
            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            campaignApi.agentJobs({
                status: "queued",
                type: "generate_content",
                campaignId: "camp_content",
                assignedAgent: "agent_mkt",
                limit: 50,
            }),
        ).resolves.toEqual([queuedJob]);
        await expect(
            campaignApi.createAgentJob({
                type: "generate_content",
                priority: 80,
                campaign_id: "camp_content",
                account_id: "bot_1",
                assigned_agent: "agent_mkt",
                requested_by: "operator",
                input: { brief: "group post" },
                depends_on: ["job_source_1"],
                action_ids: [],
            }),
        ).resolves.toMatchObject({ job_id: "job_generate_1" });
        await expect(campaignApi.claimAgentJob({ job_id: "job_generate_1", agent_id: "agent_mkt" })).resolves.toMatchObject({
            status: "running",
        });
        await expect(
            campaignApi.completeAgentJob("job_generate_1", { output: { saved: 3 }, action_ids: ["act_post_1"] }),
        ).resolves.toMatchObject({ status: "success" });
        await expect(campaignApi.failAgentJob("job_generate_1", { error: "LLM timeout" })).resolves.toMatchObject({
            status: "failed",
        });
        await expect(campaignApi.blockAgentJob("job_generate_1", { reason: "Missing source sheet" })).resolves.toMatchObject({
            status: "blocked",
        });
        await expect(campaignApi.cancelAgentJob("job_generate_1", { reason: "Duplicate request" })).resolves.toMatchObject({
            status: "cancelled",
        });
        await expect(
            campaignApi.requeueAgentJob("job_generate_1", {
                priority: 60,
                assigned_agent: "agent_ops",
                reason: "Retry after sheet fixed",
            }),
        ).resolves.toMatchObject({ status: "queued" });
    });

    it("loads a single agent job through the existing detail route", async () => {
        const detailJob = {
            job_id: "job/1",
            type: "generate_content",
            status: "running",
            priority: 70,
            campaign_id: "camp_content",
            input: { brief: "detail route" },
            output: { saved: 2 },
            action_ids: ["act_post_1"],
            created_at: "2026-06-24T08:00:00.000Z",
            updated_at: "2026-06-24T09:00:00.000Z",
        };
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            expect(String(input)).toBe("/phase1/agent-jobs/job%2F1");
            expect(init).toMatchObject({ method: "GET" });
            return new Response(JSON.stringify({ ok: true, data: detailJob }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.agentJob("job/1")).resolves.toEqual(detailJob);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("creates a source group through existing route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { group: { source_group_id: "src1" }, groups: [] },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.createSourceGroup({
            source_group_id: "src1",
            source_group_link: "https://zalo.me/g/abc",
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-source-groups",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ source_group_id: "src1", source_group_link: "https://zalo.me/g/abc" }),
            }),
        );
    });

    it("updates and deletes a source group through existing routes", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.includes("src%2F1")) {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: { deleted: true, source_group_id: "src/1", groups: [] },
                    }),
                );
            }

            return new Response(
                JSON.stringify({
                    ok: true,
                    data: { group: { source_group_id: "src/1", priority: "High" }, groups: [] },
                }),
            );
        });
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.updateSourceGroup("src/1", { priority: "High", matched_target_group_id: "tg2" });
        await campaignApi.deleteSourceGroup("src/1");

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-source-groups/src%2F1",
            expect.objectContaining({
                method: "PATCH",
                body: JSON.stringify({ priority: "High", matched_target_group_id: "tg2" }),
            }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-source-groups/src%2F1",
            expect.objectContaining({ method: "DELETE" }),
        );
    });

    it("imports target groups through the existing bulk route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            imported: 1,
                            ready: 1,
                            not_ready: 0,
                            groups: [{ target_group_id: "tg_new", target_group_name: "Nhom Moi" }],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.importTargetGroups({
            rows: [
                {
                    target_group_id: "tg_new",
                    target_group_name: "Nhom Moi",
                    canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
                    target_link: "https://zalo.me/g/new-target",
                    is_link_enabled: true,
                },
            ],
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-target-groups/import",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    rows: [
                        {
                            target_group_id: "tg_new",
                            target_group_name: "Nhom Moi",
                            canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
                            target_link: "https://zalo.me/g/new-target",
                            is_link_enabled: true,
                        },
                    ],
                }),
            }),
        );
    });

    it("imports source groups through the existing bulk route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            imported: 2,
                            matched: 1,
                            needs_review: 1,
                            groups: [
                                {
                                    source_group_id: "src_food",
                                    source_group_name: "Nguon F&B",
                                    canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
                                },
                            ],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.importSourceGroups({
            rows: [
                {
                    source_group_id: "src_food",
                    source_group_name: "Nguon F&B",
                    canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
                    matched_target_group_id: "tg_trade",
                    status: "needs_review",
                },
            ],
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-source-groups/import",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    rows: [
                        {
                            source_group_id: "src_food",
                            source_group_name: "Nguon F&B",
                            canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
                            matched_target_group_id: "tg_trade",
                            status: "needs_review",
                        },
                    ],
                }),
            }),
        );
    });

    it("generates content review rows through the new review route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            rows: [],
                            counts: { generated: 1, saved: 0, skipped: 0, errors: 0 },
                            updates: [],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.generateContentReview({
            rows: [{ rowNumber: 2, values: { target_group_name: "Nhom A" } }],
            writeBack: false,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/content-review/rows/generate",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    rows: [{ rowNumber: 2, values: { target_group_name: "Nhom A" } }],
                    writeBack: false,
                }),
            }),
        );
    });

    it("finalizes content review rows and loads saved library items", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/content-review/library") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: [{ content_id: "content_review_1", target_group_name: "Nhom A" }],
                    }),
                );
            }

            return new Response(
                JSON.stringify({
                    ok: true,
                    data: {
                        rows: [],
                        counts: { generated: 0, saved: 1, skipped: 0, errors: 0 },
                        updates: [],
                    },
                }),
            );
        });
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.finalizeContentReview({ rows: [{ rowNumber: 2, values: { mkt_ok: true } }] });
        const library = await campaignApi.contentReviewLibrary();

        expect(fetchMock).toHaveBeenCalledWith(
            "/content-review/rows/finalize",
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).toHaveBeenCalledWith("/content-review/library", expect.objectContaining({ method: "GET" }));
        expect(library[0]?.content_id).toBe("content_review_1");
    });

    it("updates a saved content review library item", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/content-review/library/content_review_1") {
                expect(init).toMatchObject({ method: "PATCH" });
                expect(JSON.parse(String(init?.body))).toEqual({
                    post_date: "2026-06-25",
                    post_time: "15:30",
                    generated_content: "Ban MKT da sua.",
                    review_note: "Da check lan 2",
                    review_status: "approved",
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            content_id: "content_review_1",
                            post_date: "2026-06-25",
                            post_time: "15:30",
                            target_group_name: "Nhom A",
                            generated_content: "Ban MKT da sua.",
                            review_note: "Da check lan 2",
                            review_status: "approved",
                            saved_at: "2026-06-23T07:00:00.000Z",
                            updated_at: "2026-06-24T08:00:00.000Z",
                        },
                    }),
                );
            }

            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        const saved = await campaignApi.updateContentReviewItem("content_review_1", {
            post_date: "2026-06-25",
            post_time: "15:30",
            generated_content: "Ban MKT da sua.",
            review_note: "Da check lan 2",
            review_status: "approved",
        });

        expect(saved.updated_at).toBe("2026-06-24T08:00:00.000Z");
        expect(saved.generated_content).toBe("Ban MKT da sua.");
        expect(saved.review_status).toBe("approved");
    });

    it("dry-runs a message campaign without enqueueing actions", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { mode: "dry_run", campaign_id: "mkt_june", selected: 1 },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.dryRunMessageCampaign({
            campaign_id: "mkt_june",
            message: "Xin chao",
            uids: ["123"],
            account_ids: ["bot1"],
            limit: 1,
            per_account_limit: 1,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/message-campaigns",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    campaign_id: "mkt_june",
                    message: "Xin chao",
                    uids: ["123"],
                    account_ids: ["bot1"],
                    limit: 1,
                    per_account_limit: 1,
                    dry_run: true,
                }),
            }),
        );
    });

    it("creates a message campaign queue without auto-approving actions", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            campaign_id: "mkt_june",
                            enqueued: 1,
                            actions: [{ action_id: "act_1", status: "queued" }],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.createMessageCampaign({
            campaign_id: "mkt_june",
            message: "Xin chao",
            uids: ["123"],
            account_ids: ["bot1"],
            limit: 1,
            per_account_limit: 1,
            attachment_paths: ["D:/assets/post.png"],
            template_rows: [{ zalo_uid: "123", "Tên nhóm": "STARLAKE" }],
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/message-campaigns",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    campaign_id: "mkt_june",
                    message: "Xin chao",
                    uids: ["123"],
                    account_ids: ["bot1"],
                    limit: 1,
                    per_account_limit: 1,
                    attachment_paths: ["D:/assets/post.png"],
                    template_rows: [{ zalo_uid: "123", "Tên nhóm": "STARLAKE" }],
                    dry_run: false,
                    auto_approve: false,
                }),
            }),
        );
    });

    it("previews and queues quick direct message batches through the legacy route without running", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            requested: 3,
                            enqueued: 2,
                            source: "uids",
                            actions: [{ action_id: "act_quick_msg", type: "send_message", status: "approved" }],
                            executed: [],
                            rate_limit: {
                                daily_limit: 50,
                                remaining_today: 48,
                                delay_ms: 15000,
                                jitter_ms: 5000,
                                max_same_content_per_day: 5,
                            },
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.messageBatch({
            account_id: "bot_1",
            group_id: "group_source",
            uids: ["uid_1", "uid_2", "uid_3"],
            limit: 2,
            delay_ms: 15000,
            jitter_ms: 5000,
            campaign_id: "quick_june",
            template_id: "tmpl_dm",
            message: "Xin chào {{first_name}}",
            attachment_paths: ["D:/assets/dm.png"],
            max_same_content_per_day: 5,
            dry_run: false,
            run: false,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/messages/batch",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "bot_1",
                    group_id: "group_source",
                    uids: ["uid_1", "uid_2", "uid_3"],
                    limit: 2,
                    delay_ms: 15000,
                    jitter_ms: 5000,
                    campaign_id: "quick_june",
                    template_id: "tmpl_dm",
                    message: "Xin chào {{first_name}}",
                    attachment_paths: ["D:/assets/dm.png"],
                    max_same_content_per_day: 5,
                    dry_run: false,
                    run: false,
                }),
            }),
        );
    });

    it("loads message campaign stats for a selected campaign", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/phase1/message-campaigns/mkt_queue") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            campaign_id: "mkt_queue",
                            total: 6,
                            unique_targets: 5,
                            pending: 3,
                            sent: 2,
                            failed: 1,
                            skipped: 0,
                            by_status: { queued: 2, approved: 1, success: 2, failed: 1 },
                            by_account: [{ account_id: "bot1", total: 4, pending: 2, sent: 2, failed: 0 }],
                        },
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.messageCampaignStats("mkt_queue")).resolves.toEqual(
            expect.objectContaining({ campaign_id: "mkt_queue", total: 6, pending: 3 }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/message-campaigns/mkt_queue",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("approves queued message campaign actions without running them", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            if (String(input) === "/phase1/message-campaigns/mkt_queue/approve") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            campaign_id: "mkt_queue",
                            approved: 2,
                            actions: [{ action_id: "act_1", status: "approved" }],
                            stats: { campaign_id: "mkt_queue", pending: 2, total: 3 },
                        },
                    }),
                );
            }
            if (String(input).includes("/run-next")) {
                throw new Error("approve must not run campaign actions");
            }
            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.approveMessageCampaign("mkt_queue")).resolves.toEqual(
            expect.objectContaining({ campaign_id: "mkt_queue", approved: 2 }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/message-campaigns/mkt_queue/approve",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({}),
            }),
        );
        expect(fetchMock).not.toHaveBeenCalledWith(
            expect.stringContaining("/phase1/message-campaigns/mkt_queue/run-next"),
            expect.anything(),
        );
    });

    it("runs next approved message campaign actions through the campaign run route", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/phase1/message-campaigns/mkt_queue/run-next") {
                expect(init?.method).toBe("POST");
                expect(JSON.parse(String(init?.body))).toEqual({
                    account_id: "bot1",
                    count: 2,
                    delay_ms: 15000,
                    jitter_ms: 5000,
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            campaign_id: "mkt_queue",
                            requested: 2,
                            executed: [
                                { action_id: "act_1", status: "success" },
                                { action_id: "act_2", status: "failed" },
                            ],
                            stats: { campaign_id: "mkt_queue", total: 3, sent: 1, failed: 1 },
                            rate_limit: { delay_ms: 15000, jitter_ms: 5000, min_delay_ms: 10000 },
                        },
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            campaignApi.runMessageCampaign("mkt_queue", {
                account_id: "bot1",
                count: 2,
                delay_ms: 15000,
                jitter_ms: 5000,
            }),
        ).resolves.toEqual(
            expect.objectContaining({
                campaign_id: "mkt_queue",
                requested: 2,
                executed: expect.arrayContaining([expect.objectContaining({ action_id: "act_1", status: "success" })]),
            }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/message-campaigns/mkt_queue/run-next",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("updates an invite candidate message before queueing", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { candidate_id: "inv_1", message_text: "Tin moi" },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.updateInviteCandidateMessage("inv_1", "Tin moi");

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-candidates/inv_1/message",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ message: "Tin moi" }),
            }),
        );
    });

    it("loads, imports, and queues phone leads through existing routes", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/phone-leads") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: [{ phone: "84901000001", stage: "new_lead", source_id: "phone_june" }],
                    }),
                );
            }
            if (url === "/phase1/phone-leads/%2B84%20901%20000001") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            phone: "84901000001",
                            zalo_uid: "uid_1",
                            profile_name: "Detail Lead",
                            stage: "engaged",
                        },
                    }),
                );
            }
            if (url === "/phase1/phone-leads/import") {
                expect(JSON.parse(String(init?.body))).toEqual({
                    text: "0901000001\n0912000002",
                    source_id: "source_phone",
                    campaign_id: "phone_june",
                    segment: "mẹ bỉm",
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: { imported: 2, phone_leads: [{ phone: "84901000001" }, { phone: "84912000002" }] },
                    }),
                );
            }
            if (url === "/phase1/phone-leads/resolve") {
                expect(JSON.parse(String(init?.body))).toEqual({
                    account_id: "bot_1",
                    phones: ["0901000001", "0912000002"],
                    campaign_id: "phone_june",
                    limit: 2,
                    run: false,
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            enqueued: 2,
                            actions: [{ action_id: "act_phone", type: "resolve_phone", status: "queued" }],
                            executed: [],
                        },
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.phoneLeads()).resolves.toEqual([
            expect.objectContaining({ phone: "84901000001", source_id: "phone_june" }),
        ]);
        await expect(
            campaignApi.importPhoneLeads({
                text: "0901000001\n0912000002",
                source_id: "source_phone",
                campaign_id: "phone_june",
                segment: "mẹ bỉm",
            }),
        ).resolves.toEqual(expect.objectContaining({ imported: 2 }));
        await expect(
            campaignApi.resolvePhoneLeads({
                account_id: "bot_1",
                phones: ["0901000001", "0912000002"],
                campaign_id: "phone_june",
                limit: 2,
                run: false,
            }),
        ).resolves.toEqual(expect.objectContaining({ enqueued: 2 }));

        expect(fetchMock).toHaveBeenCalledWith("/phase1/phone-leads", expect.objectContaining({ method: "GET" }));
        await expect(campaignApi.phoneLead("+84 901 000001")).resolves.toMatchObject({
            phone: "84901000001",
            profile_name: "Detail Lead",
        });
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/phone-leads/%2B84%20901%20000001",
            expect.objectContaining({ method: "GET" }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/phone-leads/import",
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/phone-leads/resolve",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("converts phone leads through the live legacy route when explicitly requested", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/phase1/phone-leads/convert") {
                expect(JSON.parse(String(init?.body))).toEqual({
                    account_id: "bot_1",
                    text: "0901000001\n0912000002",
                    source_id: "source_phone",
                    campaign_id: "phone_june",
                    segment: "mẹ bỉm",
                    limit: 2,
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            imported: 2,
                            enqueued: 2,
                            executed: [{ action_id: "act_phone", status: "success" }],
                            phone_leads: [{ phone: "84901000001", zalo_uid: "uid_1" }],
                        },
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(
            campaignApi.convertPhoneLeads({
                account_id: "bot_1",
                text: "0901000001\n0912000002",
                source_id: "source_phone",
                campaign_id: "phone_june",
                segment: "mẹ bỉm",
                limit: 2,
            }),
        ).resolves.toEqual(expect.objectContaining({ imported: 2, enqueued: 2 }));

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/phone-leads/convert",
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("loads invite candidate stats and workflow events through existing routes", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url === "/phase1/invite-candidates/stats") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            total: 42,
                            by_status: { pending: 5, approved: 7, queued: 11 },
                            generated_today: 8,
                            queued_today: 4,
                            sent_today: 3,
                            by_cluster: { food: 20 },
                        },
                    }),
                );
            }
            if (url === "/phase1/invite-events?limit=25") {
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: [
                            {
                                event_id: "evt_1",
                                candidate_id: "inv_1",
                                event_type: "approved",
                                operator: "ops",
                                created_at: "2026-06-24T05:00:00.000Z",
                            },
                        ],
                    }),
                );
            }
            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.inviteCandidateStats()).resolves.toEqual(
            expect.objectContaining({ total: 42, generated_today: 8 }),
        );
        await expect(campaignApi.inviteEvents(25)).resolves.toEqual([
            expect.objectContaining({ event_id: "evt_1", event_type: "approved" }),
        ]);

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-candidates/stats",
            expect.objectContaining({ method: "GET" }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/invite-events?limit=25",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("approves and runs queue actions through the existing action queue routes", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { action_id: "act_1", status: "approved" },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.approveAction("act_1");
        await campaignApi.runAction("act_1");
        await campaignApi.runNextAction("acc_1");

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/action-queue/act_1/approve",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({}),
            }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/action-queue/run-next",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ action_id: "act_1" }),
            }),
        );
        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/action-queue/run-next",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ account_id: "acc_1" }),
            }),
        );
    });

    it("loads backend action queue stats from the dedicated stats route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            total: 5,
                            by_status: { queued: 2, approved: 1, failed: 1, success: 1 },
                            by_type: { send_message: 3, post_group: 2 },
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.actionQueueStats()).resolves.toEqual({
            total: 5,
            by_status: { queued: 2, approved: 1, failed: 1, success: 1 },
            by_type: { send_message: 3, post_group: 2 },
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/action-queue/stats",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("updates queued action queue items before approval or run", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input) === "/phase1/action-queue/act_1") {
                expect(init).toMatchObject({ method: "PATCH" });
                expect(JSON.parse(String(init?.body))).toEqual({
                    account_id: "bot_2",
                    campaign_id: "post_june_reviewed",
                    payload: { message: "Noi dung da sua", attachments: [] },
                });
                return new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            action_id: "act_1",
                            type: "post_group",
                            status: "queued",
                            account_id: "bot_2",
                            campaign_id: "post_june_reviewed",
                            target_type: "group",
                            target_id: "src_1",
                            payload: { message: "Noi dung da sua", attachments: [] },
                        },
                    }),
                );
            }

            return new Response(JSON.stringify({ ok: true, data: {} }));
        });
        vi.stubGlobal("fetch", fetchMock);

        const action = await campaignApi.updateAction("act_1", {
            account_id: "bot_2",
            campaign_id: "post_june_reviewed",
            payload: { message: "Noi dung da sua", attachments: [] },
        });

        expect(action.account_id).toBe("bot_2");
        expect(action.payload?.message).toBe("Noi dung da sua");
    });

    it("loads, creates, and applies Phase 1 profile sets through queued update_profile actions", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts" && (!init || init.method === "GET")) {
                return ok([{ account_id: "acc_1", display_name: "Mai Linh", role: "group_care", status: "active" }]);
            }
            if (url === "/phase1/profile-sets" && (!init || init.method === "GET")) {
                return ok([{ profile_set_id: "profile_old", campaign_id: "camp_old", display_name: "Old Profile" }]);
            }
            if (url === "/phase1/profile-sets" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({
                    profile_set_id: "profile_mkt",
                    campaign_id: "camp_mkt",
                    display_name: "MKT Bot",
                    avatar_path: "D:/assets/avatar.png",
                    bio: "Tu van deal tot",
                    target_segment: "me bim",
                    opening_script_id: "script_welcome",
                });
                return ok({
                    profile_set_id: "profile_mkt",
                    campaign_id: "camp_mkt",
                    display_name: "MKT Bot",
                    avatar_path: "D:/assets/avatar.png",
                    bio: "Tu van deal tot",
                    target_segment: "me bim",
                    opening_script_id: "script_welcome",
                    created_at: "2026-06-25T09:00:00.000Z",
                    updated_at: "2026-06-25T09:00:00.000Z",
                });
            }
            if (url === "/phase1/accounts/acc_1/apply-profile-set" && init?.method === "POST") {
                expect(JSON.parse(String(init.body))).toEqual({ profile_set_id: "profile_mkt" });
                return ok({
                    account: { account_id: "acc_1", display_name: "Mai Linh", profile_set_id: "profile_mkt" },
                    action: {
                        action_id: "act_profile_1",
                        type: "update_profile",
                        status: "queued",
                        account_id: "acc_1",
                        target_type: "user",
                        target_id: "acc_1",
                        campaign_id: "camp_mkt",
                    },
                });
            }
            if (url.includes("/run-next") || url.includes("/approve")) {
                throw new Error(`Profile set API must not execute queue actions: ${url}`);
            }
            return ok([]);
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.phase1Accounts()).resolves.toHaveLength(1);
        await expect(campaignApi.profileSets()).resolves.toHaveLength(1);
        await expect(
            campaignApi.createProfileSet({
                profile_set_id: "profile_mkt",
                campaign_id: "camp_mkt",
                display_name: "MKT Bot",
                avatar_path: "D:/assets/avatar.png",
                bio: "Tu van deal tot",
                target_segment: "me bim",
                opening_script_id: "script_welcome",
            }),
        ).resolves.toMatchObject({ profile_set_id: "profile_mkt" });
        await expect(campaignApi.applyProfileSet("acc_1", "profile_mkt")).resolves.toMatchObject({
            action: { action_id: "act_profile_1", type: "update_profile", status: "queued" },
        });
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/run-next"))).toBe(false);
    });

    it("updates Phase 1 account role and status through explicit account routes", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url === "/phase1/accounts/acc%2F1/role" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({ role: "invite" });
                return ok({ account_id: "acc/1", role: "invite" });
            }
            if (url === "/phase1/accounts/acc%2F1/status" && init?.method === "PATCH") {
                expect(JSON.parse(String(init.body))).toEqual({
                    status: "limited",
                    risk_flags: ["manual_review", "daily_limit"],
                });
                return ok({ account_id: "acc/1", status: "limited", risk_flags: ["manual_review", "daily_limit"] });
            }
            return ok({});
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.updateAccountRole("acc/1", "invite")).resolves.toMatchObject({ role: "invite" });
        await expect(
            campaignApi.updateAccountStatus("acc/1", {
                status: "limited",
                risk_flags: ["manual_review", "daily_limit"],
            }),
        ).resolves.toMatchObject({ status: "limited", risk_flags: ["manual_review", "daily_limit"] });
    });

    it("creates queued post group actions through the action queue route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: { action_id: "act_post_1", type: "post_group", status: "queued" },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.createAction({
            type: "post_group",
            account_id: "bot_1",
            target_type: "group",
            target_id: "src_1",
            campaign_id: "post_june",
            payload: {
                message: "Bai dang cho nhom",
                attachments: ["D:/assets/post.png"],
            },
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/action-queue",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    type: "post_group",
                    account_id: "bot_1",
                    target_type: "group",
                    target_id: "src_1",
                    campaign_id: "post_june",
                    payload: {
                        message: "Bai dang cho nhom",
                        attachments: ["D:/assets/post.png"],
                    },
                }),
            }),
        );
    });

    it("runs the next approved action globally through the legacy run-next route", async () => {
        const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            expect(String(input)).toBe("/phase1/action-queue/run-next");
            expect(init).toMatchObject({
                method: "POST",
                body: JSON.stringify({}),
            });
            return ok({ action_id: "act_global", status: "success" });
        });
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.runNextAnyAction()).resolves.toMatchObject({ action_id: "act_global" });
    });

    it("previews and queues group invite batches through the existing legacy route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            requested: 3,
                            enqueued: 2,
                            source: "uids",
                            target_group_id: "tg_group",
                            actions: [{ action_id: "act_group_invite", type: "invite_group", status: "approved" }],
                            executed: [],
                            rate_limit: { daily_limit: 20, remaining_today: 18, delay_ms: 60000, jitter_ms: 15000 },
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.groupInviteBatch({
            account_id: "bot_1",
            target_group_id: "tg_group",
            uids: ["111", "222", "333"],
            limit: 2,
            delay_ms: 60000,
            jitter_ms: 15000,
            campaign_id: "group_invite_june",
            dry_run: false,
            run: false,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-invites/batch",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "bot_1",
                    target_group_id: "tg_group",
                    uids: ["111", "222", "333"],
                    limit: 2,
                    delay_ms: 60000,
                    jitter_ms: 15000,
                    campaign_id: "group_invite_june",
                    dry_run: false,
                    run: false,
                }),
            }),
        );
    });

    it("previews and queues friend request batches through the existing legacy route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            requested: 3,
                            enqueued: 2,
                            source: "uids",
                            group_id: "src_group",
                            actions: [{ action_id: "act_friend", type: "send_friend_request", status: "approved" }],
                            executed: [],
                            rate_limit: { daily_limit: 20, remaining_today: 18, delay_ms: 60000, jitter_ms: 15000 },
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.friendRequestBatch({
            account_id: "bot_1",
            group_id: "src_group",
            uids: ["111", "222", "333"],
            limit: 2,
            delay_ms: 60000,
            jitter_ms: 15000,
            campaign_id: "friend_june",
            message: "Xin chào, mình muốn kết bạn.",
            dry_run: false,
            run: false,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/friend-requests/batch",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "bot_1",
                    group_id: "src_group",
                    uids: ["111", "222", "333"],
                    limit: 2,
                    delay_ms: 60000,
                    jitter_ms: 15000,
                    campaign_id: "friend_june",
                    message: "Xin chào, mình muốn kết bạn.",
                    dry_run: false,
                    run: false,
                }),
            }),
        );
    });

    it("imports group candidate links through the existing legacy route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            imported: 2,
                            group_candidates: [
                                { group_link: "https://zalo.me/g/abc", status: "new" },
                                { group_link: "https://zalo.me/g/def", status: "new" },
                            ],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.importGroupCandidates({
            text: "https://zalo.me/g/abc\nhttps://zalo.me/g/def",
            source_id: "source_june",
            campaign_id: "groups_june",
            keywords: ["healthy", "mẹ bỉm"],
            pain_signals: ["đau họng"],
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-candidates/import",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    text: "https://zalo.me/g/abc\nhttps://zalo.me/g/def",
                    source_id: "source_june",
                    campaign_id: "groups_june",
                    keywords: ["healthy", "mẹ bỉm"],
                    pain_signals: ["đau họng"],
                }),
            }),
        );
    });

    it("queues group inspection actions without running them", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            enqueued: 2,
                            actions: [
                                {
                                    action_id: "act_inspect",
                                    type: "inspect_group",
                                    status: "queued",
                                    target_type: "group_link",
                                    target_id: "https://zalo.me/g/abc",
                                },
                            ],
                            executed: [],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.inspectGroupCandidates({
            account_id: "bot_1",
            links: ["https://zalo.me/g/abc", "https://zalo.me/g/def"],
            campaign_id: "groups_june",
            limit: 2,
            run: false,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-candidates/inspect",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "bot_1",
                    links: ["https://zalo.me/g/abc", "https://zalo.me/g/def"],
                    campaign_id: "groups_june",
                    limit: 2,
                    run: false,
                }),
            }),
        );
    });

    it("queues group member scan actions without running them", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            action: {
                                action_id: "act_scan_members",
                                type: "scan_group_member",
                                status: "queued",
                                target_type: "group",
                                target_id: "group/abc",
                            },
                            joined: [],
                            executed: undefined,
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.scanGroupMembers("group/abc", {
            account_id: "bot_1",
            campaign_id: "groups_june",
            max_members: 300,
            join_before_scan: true,
            run: false,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-candidates/group%2Fabc/scan-members",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "bot_1",
                    campaign_id: "groups_june",
                    max_members: 300,
                    join_before_scan: true,
                    run: false,
                }),
            }),
        );
    });

    it("runs the legacy convert-members workflow through the existing route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            imported: 1,
                            inspected: [{ action_id: "act_inspect", status: "success" }],
                            joined: [],
                            scanned: [{ action_id: "act_scan", status: "success" }],
                            group_members: [{ group_id: "group_abc", zalo_uid: "uid_1" }],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.convertGroupCandidateMembers({
            account_id: "bot_1",
            text: "https://zalo.me/g/abc",
            source_id: "source_june",
            campaign_id: "groups_june",
            keywords: ["healthy", "mẹ bỉm"],
            pain_signals: ["đau họng"],
            max_members: 300,
            join_before_scan: true,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-candidates/convert-members",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "bot_1",
                    text: "https://zalo.me/g/abc",
                    source_id: "source_june",
                    campaign_id: "groups_june",
                    keywords: ["healthy", "mẹ bỉm"],
                    pain_signals: ["đau họng"],
                    max_members: 300,
                    join_before_scan: true,
                }),
            }),
        );
    });

    it("loads scanned group members with an optional group filter", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: [
                            {
                                group_id: "group_abc",
                                zalo_uid: "uid_1",
                                name: "Tran Anh",
                                gender: "female",
                                stage: "new_lead",
                                source_id: "source_june",
                            },
                        ],
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(campaignApi.groupMembers("group/abc")).resolves.toEqual([
            expect.objectContaining({ zalo_uid: "uid_1", group_id: "group_abc" }),
        ]);

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-members?group_id=group%2Fabc",
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("builds the scanned group member CSV export URL without fetching JSON", () => {
        expect(campaignApi.groupMembersCsvUrl()).toBe("/phase1/group-members.csv");
        expect(campaignApi.groupMembersCsvUrl("group/abc")).toBe(
            "/phase1/group-members.csv?group_id=group%2Fabc",
        );
        expect(campaignApi.groupMembersCsvUrl("  group abc  ")).toBe(
            "/phase1/group-members.csv?group_id=group+abc",
        );
    });

    it("updates a group candidate score through the existing score route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            group_link: "https://zalo.me/g/abc",
                            group_id: "group_abc",
                            score: 10,
                            status: "priority",
                            recommended_action: "scan_members",
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.scoreGroupCandidate("group_abc", {
            activity_score: 2,
            leader_score: 2,
            pain_score: 3,
            duplicate_penalty: 1,
            recommended_action: "scan_members",
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-candidates/group_abc/score",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    activity_score: 2,
                    leader_score: 2,
                    pain_score: 3,
                    duplicate_penalty: 1,
                    recommended_action: "scan_members",
                }),
            }),
        );
    });

    it("previews group member gender enrichment through the existing route", async () => {
        const fetchMock = vi.fn(
            async () =>
                new Response(
                    JSON.stringify({
                        ok: true,
                        data: {
                            mode: "dry_run",
                            account_id: "bot_1",
                            group_id: "group_abc",
                            requested: 3,
                            selected: 2,
                            known_gender: 1,
                            uids: ["uid_1", "uid_2"],
                        },
                    }),
                ),
        );
        vi.stubGlobal("fetch", fetchMock);

        await campaignApi.enrichGroupMemberGender({
            account_id: "bot_1",
            group_id: "group_abc",
            limit: 2,
            dry_run: true,
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "/phase1/group-members/enrich-gender",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    account_id: "bot_1",
                    group_id: "group_abc",
                    limit: 2,
                    dry_run: true,
                }),
            }),
        );
    });
});
