#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Zalo, ThreadType, type API, type UpdateLangAvailableLanguages } from "zca-js";

function tt(type?: unknown): ThreadType {
    return type === "group" ? ThreadType.Group : ThreadType.User;
}

async function main() {
    const cookieStr = process.env.ZALO_COOKIE;
    const imei = process.env.ZALO_IMEI;
    const userAgent = process.env.ZALO_USER_AGENT;
    let authenticatedApi: API | undefined;

    if (cookieStr && imei && userAgent) {
        let cookie: unknown;
        try {
            cookie = JSON.parse(cookieStr);
        } catch {
            process.stderr.write("ZALO_COOKIE must be a valid JSON string\n");
            process.exit(1);
        }

        const zalo = new Zalo({ selfListen: false, checkUpdate: false, logging: false });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        authenticatedApi = await zalo.login({ cookie: cookie as any, imei, userAgent });
    } else {
        process.stderr.write("Zalo credentials not configured; starting MCP in Phase1 server-backed mode only.\n");
    }

    function requireApi(): API {
        if (!authenticatedApi) {
            throw new Error("Zalo credentials are required for direct Zalo MCP tools. Configure ZALO_COOKIE, ZALO_IMEI, and ZALO_USER_AGENT.");
        }
        return authenticatedApi;
    }

    const api = new Proxy({} as API, {
        get(_target, prop) {
            const value = requireApi()[prop as keyof API];
            return typeof value === "function" ? value.bind(requireApi()) : value;
        },
    });

    const server = new Server(
        { name: "zca-js-mcp", version: "1.0.0" },
        { capabilities: { tools: {} } },
    );

    // ─── Shared schema fragments ───────────────────────────────────────────────
    const threadId = { thread_id: { type: "string", description: "User ID or Group ID" } };
    const typeEnum = { type: { type: "string", enum: ["user", "group"], description: "Thread type (default: user)" } };
    const groupId = { group_id: { type: "string", description: "Group ID" } };
    const userId = { user_id: { type: "string", description: "Zalo user ID" } };
    const memberId = {
        member_id: {
            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
            description: "Member ID or array of member IDs",
        },
    };
    const phase1BaseUrl = process.env.ZCA_PHASE1_BASE_URL ?? "http://localhost:3324";

    async function phase1Request(path: string, init: RequestInit = {}) {
        const response = await fetch(new URL(path, phase1BaseUrl), {
            ...init,
            headers: {
                "Content-Type": "application/json",
                ...(init.headers ?? {}),
            },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(JSON.stringify(data));
        return data;
    }

    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: [
            // ═══════════════════════════════════════════════════════════════════
            // 📈 ZALO PHASE 1 (server-backed, action_queue enforced)
            // ═══════════════════════════════════════════════════════════════════
            {
                name: "phase1_import_phone_leads",
                description: "[Phase1] Import, normalize, and dedupe phone leads into the server store",
                inputSchema: {
                    type: "object",
                    properties: {
                        phones: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        source_id: { type: "string" },
                        source_type: { type: "string" },
                        campaign_id: { type: "string" },
                        segment: { type: "string" },
                    },
                    required: ["phones"],
                },
            },
            {
                name: "phase1_resolve_phone_leads",
                description: "[Phase1] Enqueue phone resolve actions; set run=true to execute queued read actions",
                inputSchema: {
                    type: "object",
                    properties: {
                        account_id: { type: "string" },
                        phones: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        limit: { type: "number" },
                        run: { type: "boolean" },
                    },
                    required: ["account_id"],
                },
            },
            {
                name: "phase1_import_group_links",
                description: "[Phase1] Import and dedupe Zalo group links into group_candidates",
                inputSchema: {
                    type: "object",
                    properties: {
                        links: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        source_id: { type: "string" },
                        campaign_id: { type: "string" },
                        keywords: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                    },
                    required: ["links"],
                },
            },
            {
                name: "phase1_inspect_group_links",
                description: "[Phase1] Enqueue group link inspect actions; set run=true to execute queued read actions",
                inputSchema: {
                    type: "object",
                    properties: {
                        account_id: { type: "string" },
                        links: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        limit: { type: "number" },
                        run: { type: "boolean" },
                    },
                    required: ["account_id"],
                },
            },
            {
                name: "phase1_scan_group_members",
                description: "[Phase1] Enqueue a group member scan action for an inspected/joined group",
                inputSchema: {
                    type: "object",
                    properties: {
                        account_id: { type: "string" },
                        group_id: { type: "string" },
                        max_members: { type: "number" },
                        run: { type: "boolean" },
                    },
                    required: ["account_id", "group_id"],
                },
            },
            {
                name: "phase1_enqueue_action",
                description: "[Phase1] Enqueue a Zalo action. Mutating outbound actions still require approval before run-next",
                inputSchema: {
                    type: "object",
                    properties: {
                        type: { type: "string" },
                        account_id: { type: "string" },
                        target_type: { type: "string" },
                        target_id: { type: "string" },
                        campaign_id: { type: "string" },
                        template_id: { type: "string" },
                        payload: { type: "object" },
                        authorization_status: {
                            type: "string",
                            enum: [
                                "draft",
                                "queued",
                                "auto_approved_by_policy",
                                "human_approval_required",
                                "human_approved",
                                "rejected",
                                "blocked",
                            ],
                        },
                        authorization_policy_id: { type: "string" },
                        authorization_reason: { type: "string" },
                        risk_level: { type: "string", enum: ["low", "medium", "high", "asset_critical"] },
                        requires_human_approval: { type: "boolean" },
                        approved_by: { type: "string" },
                    },
                    required: ["type", "account_id", "target_type", "target_id"],
                },
            },
            {
                name: "phase1_approve_action",
                description: "[Phase1] Grant human Run Authorization for a queued action",
                inputSchema: {
                    type: "object",
                    properties: {
                        action_id: { type: "string" },
                        approved_by: { type: "string" },
                        authorization_reason: { type: "string" },
                    },
                    required: ["action_id"],
                },
            },
            {
                name: "phase1_block_action",
                description: "[Phase1] Block an action by Run Authorization with a reason",
                inputSchema: {
                    type: "object",
                    properties: {
                        action_id: { type: "string" },
                        operator: { type: "string" },
                        reason: { type: "string" },
                        authorization_reason: { type: "string" },
                    },
                    required: ["action_id"],
                },
            },
            {
                name: "phase1_run_next_action",
                description: "[Phase1] Run the next queued/approved action through server guardrails",
                inputSchema: {
                    type: "object",
                    properties: {
                        account_id: { type: "string" },
                        action_id: { type: "string" },
                    },
                },
            },
            {
                name: "phase1_get_dashboard",
                description: "[Phase1] Get the account, queue, phone, group, inbox, notification, and funnel dashboard",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "phase1_list_operating_registry",
                description: "[Phase1] List/search Zalo Operating Registry records",
                inputSchema: {
                    type: "object",
                    properties: {
                        library: { type: "string", enum: ["account", "group", "customer", "data", "business_inventory"] },
                        status: { type: "string" },
                        q: { type: "string" },
                        related_account_id: { type: "string" },
                        related_group_id: { type: "string" },
                        related_customer_id: { type: "string" },
                        limit: { type: "number" },
                    },
                },
            },
            {
                name: "phase1_upsert_operating_registry",
                description: "[Phase1] Create or update a Zalo Operating Registry record",
                inputSchema: {
                    type: "object",
                    properties: {
                        record_id: { type: "string" },
                        library: { type: "string", enum: ["account", "group", "customer", "data", "business_inventory"] },
                        name: { type: "string" },
                        status: { type: "string" },
                        owner: { type: "string" },
                        source_ref: { type: "string" },
                        version: { type: "string" },
                        related_account_ids: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        related_group_ids: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        related_customer_ids: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        tags: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        payload: { type: "object" },
                    },
                    required: ["library"],
                },
            },
            {
                name: "phase1_get_operating_context",
                description: "[Phase1] Get compact operating context for agents",
                inputSchema: {
                    type: "object",
                    properties: {
                        limit: { type: "number" },
                    },
                },
            },
            {
                name: "phase1_create_agent_job",
                description: "[Phase1] Create an agent job for discovery, scoring, content, queue building, running, or audit",
                inputSchema: {
                    type: "object",
                    properties: {
                        type: { type: "string" },
                        priority: { type: "number" },
                        campaign_id: { type: "string" },
                        account_id: { type: "string" },
                        source_id: { type: "string" },
                        assigned_agent: { type: "string" },
                        requested_by: { type: "string" },
                        input: { type: "object" },
                        depends_on: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                    },
                    required: ["type"],
                },
            },
            {
                name: "phase1_list_agent_jobs",
                description: "[Phase1] List agent jobs by status, type, campaign, or assigned agent",
                inputSchema: {
                    type: "object",
                    properties: {
                        status: { type: "string" },
                        type: { type: "string" },
                        campaign_id: { type: "string" },
                        assigned_agent: { type: "string" },
                        limit: { type: "number" },
                    },
                },
            },
            {
                name: "phase1_claim_agent_job",
                description: "[Phase1] Claim the next queued agent job or a specific job for an agent",
                inputSchema: {
                    type: "object",
                    properties: {
                        agent_id: { type: "string" },
                        job_id: { type: "string" },
                        type: { type: "string" },
                        types: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        campaign_id: { type: "string" },
                        limit: { type: "number" },
                    },
                    required: ["agent_id"],
                },
            },
            {
                name: "phase1_complete_agent_job",
                description: "[Phase1] Mark an agent job successful and store output/action IDs",
                inputSchema: {
                    type: "object",
                    properties: {
                        job_id: { type: "string" },
                        output: { type: "object" },
                        action_ids: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        reason: { type: "string" },
                    },
                    required: ["job_id"],
                },
            },
            {
                name: "phase1_fail_agent_job",
                description: "[Phase1] Mark an agent job failed, blocked, cancelled, or requeue it",
                inputSchema: {
                    type: "object",
                    properties: {
                        job_id: { type: "string" },
                        status: { type: "string" },
                        error: { type: "string" },
                        reason: { type: "string" },
                        output: { type: "object" },
                    },
                    required: ["job_id"],
                },
            },
            {
                name: "phase1_update_customer_stage",
                description: "[Phase1] Update customer stage and append customer_stage_history",
                inputSchema: {
                    type: "object",
                    properties: {
                        customer_id: { type: "string" },
                        stage: { type: "string" },
                        reason: { type: "string" },
                        operator: { type: "string" },
                    },
                    required: ["customer_id", "stage"],
                },
            },
            {
                name: "phase1_send_test_notification",
                description: "[Phase1] Create a test notification in the server store",
                inputSchema: {
                    type: "object",
                    properties: {
                        type: { type: "string" },
                        owner: { type: "string" },
                        account_id: { type: "string" },
                        thread_id: { type: "string" },
                        message: { type: "string" },
                    },
                },
            },
            {
                name: "phase1_import_invite_target_groups",
                description: "[Phase1] Import invite target groups from pasted/exported rows",
                inputSchema: {
                    type: "object",
                    properties: {
                        rows: { type: "array", items: { type: "object", additionalProperties: true } },
                    },
                    required: ["rows"],
                },
            },
            {
                name: "phase1_import_invite_source_groups",
                description: "[Phase1] Import invite source groups from pasted/exported rows",
                inputSchema: {
                    type: "object",
                    properties: {
                        rows: { type: "array", items: { type: "object", additionalProperties: true } },
                    },
                    required: ["rows"],
                },
            },
            {
                name: "phase1_generate_invite_candidates",
                description: "[Phase1] Generate controlled invite workflow candidates from source and target groups",
                inputSchema: {
                    type: "object",
                    properties: {
                        campaign_id: { type: "string" },
                        source_group_ids: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        target_group_ids: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        account_ids: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
                        per_source_limit: { type: "number" },
                        dry_run: { type: "boolean" },
                    },
                    required: ["campaign_id"],
                },
            },
            {
                name: "phase1_list_invite_candidates",
                description: "[Phase1] List invite candidates by status, campaign, source, target, cluster, or limit",
                inputSchema: {
                    type: "object",
                    properties: {
                        status: { type: "string" },
                        campaign_id: { type: "string" },
                        source_group_id: { type: "string" },
                        target_group_id: { type: "string" },
                        cluster: { type: "string" },
                        limit: { type: "number" },
                    },
                },
            },
            {
                name: "phase1_approve_invite_candidate",
                description: "[Phase1] Approve an invite candidate for queueing through server guardrails",
                inputSchema: {
                    type: "object",
                    properties: {
                        candidate_id: { type: "string" },
                        sending_account_id: { type: "string" },
                        operator: { type: "string" },
                        override_risk: { type: "boolean" },
                    },
                    required: ["candidate_id"],
                },
            },
            {
                name: "phase1_skip_invite_candidate",
                description: "[Phase1] Skip an invite candidate and store the operator reason",
                inputSchema: {
                    type: "object",
                    properties: {
                        candidate_id: { type: "string" },
                        reason: { type: "string" },
                        operator: { type: "string" },
                    },
                    required: ["candidate_id"],
                },
            },
            {
                name: "phase1_enqueue_approved_invite_candidates",
                description: "[Phase1] Enqueue approved invite candidates as guarded server actions",
                inputSchema: {
                    type: "object",
                    properties: {
                        campaign_id: { type: "string" },
                        account_id: { type: "string" },
                        limit: { type: "number" },
                        delay_ms: { type: "number" },
                        jitter_ms: { type: "number" },
                        run: { type: "boolean" },
                    },
                },
            },

            // ═══════════════════════════════════════════════════════════════════
            // 🏠 TÀI KHOẢN (Account)
            // ═══════════════════════════════════════════════════════════════════
            {
                name: "account_get_own_id",
                description: "[Tài khoản] Lấy ID Zalo của tài khoản đang đăng nhập",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "account_fetch_info",
                description: "[Tài khoản] Lấy thông tin chi tiết tài khoản đang đăng nhập",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "account_get_settings",
                description: "[Tài khoản] Lấy cài đặt tài khoản (thông báo, quyền riêng tư, v.v.)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "account_update_profile_bio",
                description: "[Tài khoản] Cập nhật trạng thái/bio cá nhân",
                inputSchema: {
                    type: "object",
                    properties: { bio: { type: "string", description: "Nội dung bio/status mới" } },
                    required: ["bio"],
                },
            },
            {
                name: "account_update_active_status",
                description: "[Tài khoản] Đặt trạng thái online (true = hiện online, false = ẩn)",
                inputSchema: {
                    type: "object",
                    properties: { active: { type: "boolean", description: "true để hiện online" } },
                    required: ["active"],
                },
            },
            {
                name: "account_update_lang",
                description: "[Tài khoản] Đổi ngôn ngữ tài khoản",
                inputSchema: {
                    type: "object",
                    properties: {
                        language: { type: "string", enum: ["VI", "EN"], description: "Mã ngôn ngữ" },
                    },
                    required: ["language"],
                },
            },
            {
                name: "account_get_avatar_list",
                description: "[Tài khoản] Lấy danh sách lịch sử avatar",
                inputSchema: {
                    type: "object",
                    properties: {
                        count: { type: "number", description: "Số lượng avatar (mặc định: 50)" },
                        page: { type: "number", description: "Số trang (mặc định: 1)" },
                    },
                },
            },
            {
                name: "account_get_avatar_url",
                description: "[Tài khoản] Lấy URL avatar của một hoặc nhiều user",
                inputSchema: {
                    type: "object",
                    properties: {
                        user_ids: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "User ID hoặc mảng user IDs",
                        },
                    },
                    required: ["user_ids"],
                },
            },
            {
                name: "account_get_qr",
                description: "[Tài khoản] Lấy mã QR Zalo của một hoặc nhiều user",
                inputSchema: {
                    type: "object",
                    properties: {
                        user_ids: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "User ID hoặc mảng user IDs",
                        },
                    },
                    required: ["user_ids"],
                },
            },
            {
                name: "account_keep_alive",
                description: "[Tài khoản] Gửi ping giữ kết nối session",
                inputSchema: { type: "object", properties: {} },
            },

            // ═══════════════════════════════════════════════════════════════════
            // 👤 BẠN BÈ (Friends)
            // ═══════════════════════════════════════════════════════════════════
            {
                name: "friend_find_user",
                description: "[Bạn bè] Tìm user Zalo theo số điện thoại",
                inputSchema: {
                    type: "object",
                    properties: { phone_number: { type: "string", description: "Số điện thoại vd 0909090909" } },
                    required: ["phone_number"],
                },
            },
            {
                name: "friend_get_info",
                description: "[Bạn bè] Lấy thông tin profile của user theo ID",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_find_by_phones",
                description: "[Bạn bè] Tìm nhiều user cùng lúc theo danh sách số điện thoại",
                inputSchema: {
                    type: "object",
                    properties: {
                        phone_numbers: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Số điện thoại hoặc mảng số điện thoại",
                        },
                    },
                    required: ["phone_numbers"],
                },
            },
            {
                name: "friend_get_all",
                description: "[Bạn bè] Lấy toàn bộ danh sách bạn bè",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "friend_get_close",
                description: "[Bạn bè] Lấy danh sách bạn bè thân",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "friend_get_recommendations",
                description: "[Bạn bè] Lấy gợi ý kết bạn (có thể bạn quen)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "friend_get_request_status",
                description: "[Bạn bè] Kiểm tra trạng thái lời mời kết bạn với một user",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_get_sent_requests",
                description: "[Bạn bè] Lấy danh sách lời mời kết bạn đã gửi",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "friend_send_request",
                description: "[Bạn bè] Gửi lời mời kết bạn",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...userId,
                        message: { type: "string", description: "Lời nhắn đi kèm lời mời" },
                    },
                    required: ["user_id", "message"],
                },
            },
            {
                name: "friend_accept_request",
                description: "[Bạn bè] Chấp nhận lời mời kết bạn",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_reject_request",
                description: "[Bạn bè] Từ chối lời mời kết bạn",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_undo_request",
                description: "[Bạn bè] Thu hồi lời mời kết bạn đã gửi",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_remove",
                description: "[Bạn bè] Xóa bạn bè",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_block",
                description: "[Bạn bè] Chặn người dùng",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_unblock",
                description: "[Bạn bè] Bỏ chặn người dùng",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_last_online",
                description: "[Bạn bè] Xem thời gian online gần nhất của user",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_get_alias_list",
                description: "[Bạn bè] Lấy danh sách biệt danh bạn bè",
                inputSchema: {
                    type: "object",
                    properties: {
                        count: { type: "number", description: "Số lượng kết quả (mặc định: 100)" },
                        page: { type: "number", description: "Số trang (mặc định: 1)" },
                    },
                },
            },
            {
                name: "friend_remove_alias",
                description: "[Bạn bè] Xóa biệt danh của bạn bè",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "friend_get_board_list",
                description: "[Bạn bè] Lấy danh sách bảng tin của bạn bè",
                inputSchema: {
                    type: "object",
                    properties: { conversation_id: { type: "string", description: "ID hội thoại/user của bạn bè" } },
                    required: ["conversation_id"],
                },
            },
            {
                name: "friend_get_related_groups",
                description: "[Bạn bè] Lấy nhóm chung với bạn bè",
                inputSchema: {
                    type: "object",
                    properties: {
                        friend_id: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Friend ID hoặc mảng friend IDs",
                        },
                    },
                    required: ["friend_id"],
                },
            },

            // ═══════════════════════════════════════════════════════════════════
            // 👥 NHÓM (Groups)
            // ═══════════════════════════════════════════════════════════════════
            {
                name: "group_get_all",
                description: "[Nhóm] Lấy danh sách tất cả nhóm đang tham gia",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "group_get_info",
                description: "[Nhóm] Lấy thông tin chi tiết của một hoặc nhiều nhóm",
                inputSchema: {
                    type: "object",
                    properties: {
                        group_id: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Group ID hoặc mảng Group IDs",
                        },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "group_get_members_info",
                description: "[Nhóm] Lấy thông tin profile thành viên nhóm theo ID",
                inputSchema: {
                    type: "object",
                    properties: { ...memberId },
                    required: ["member_id"],
                },
            },
            {
                name: "group_get_chat_history",
                description: "[Nhóm] Lấy lịch sử tin nhắn nhóm. Hỗ trợ phân trang — truyền last_action_id từ response trước để tải tin nhắn cũ hơn",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...groupId,
                        count: { type: "number", description: "Số tin nhắn mỗi trang (mặc định: 50)" },
                        last_action_id: { type: "string", description: "lastActionId từ response trước (con trỏ phân trang)" },
                        last_action_id_other: { type: "string", description: "lastActionIdOther từ response trước (dùng kèm last_action_id)" },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "group_create",
                description: "[Nhóm] Tạo nhóm Zalo mới với các thành viên và tên tùy chọn",
                inputSchema: {
                    type: "object",
                    properties: {
                        name: { type: "string", description: "Tên nhóm" },
                        members: {
                            type: "array",
                            items: { type: "string" },
                            description: "Mảng Zalo user IDs để thêm vào nhóm (không bao gồm bản thân)",
                        },
                    },
                    required: ["members"],
                },
            },
            {
                name: "group_add_user",
                description: "[Nhóm] Thêm một hoặc nhiều user vào nhóm",
                inputSchema: {
                    type: "object",
                    properties: { ...memberId, ...groupId },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "group_remove_user",
                description: "[Nhóm] Xóa thành viên khỏi nhóm",
                inputSchema: {
                    type: "object",
                    properties: { ...memberId, ...groupId },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "group_invite_user",
                description: "[Nhóm] Mời user vào một hoặc nhiều nhóm",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...userId,
                        group_id: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Group ID hoặc mảng Group IDs",
                        },
                    },
                    required: ["user_id", "group_id"],
                },
            },
            {
                name: "group_leave",
                description: "[Nhóm] Rời khỏi nhóm",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "group_disperse",
                description: "[Nhóm] Giải tán nhóm (chỉ trưởng nhóm)",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "group_enable_link",
                description: "[Nhóm] Bật link mời tham gia nhóm",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "group_disable_link",
                description: "[Nhóm] Tắt link mời tham gia nhóm",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "group_get_link_detail",
                description: "[Nhóm] Lấy chi tiết link mời nhóm (URL và trạng thái)",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "group_get_link_info",
                description: "[Nhóm] Lấy thông tin nhóm từ link mời Zalo",
                inputSchema: {
                    type: "object",
                    properties: {
                        link: { type: "string", description: "Link mời nhóm Zalo vd https://zalo.me/g/xxxxxx" },
                        member_page: { type: "number", description: "Số trang thành viên (mặc định: 1)" },
                    },
                    required: ["link"],
                },
            },
            {
                name: "group_join_link",
                description: "[Nhóm] Tham gia nhóm qua link mời",
                inputSchema: {
                    type: "object",
                    properties: { link: { type: "string", description: "Link mời nhóm Zalo" } },
                    required: ["link"],
                },
            },
            {
                name: "group_get_invite_box_list",
                description: "[Nhóm] Lấy danh sách lời mời vào nhóm đang chờ",
                inputSchema: {
                    type: "object",
                    properties: {
                        page: { type: "number", description: "Số trang" },
                        count: { type: "number", description: "Số mục mỗi trang" },
                    },
                },
            },
            {
                name: "group_change_name",
                description: "[Nhóm] Đổi tên nhóm",
                inputSchema: {
                    type: "object",
                    properties: {
                        name: { type: "string", description: "Tên nhóm mới" },
                        ...groupId,
                    },
                    required: ["name", "group_id"],
                },
            },
            {
                name: "group_change_avatar",
                description: "[Nhóm] Đổi ảnh đại diện nhóm. Cung cấp đường dẫn file ảnh cục bộ.",
                inputSchema: {
                    type: "object",
                    properties: {
                        avatar_path: { type: "string", description: "Đường dẫn file ảnh đại diện mới" },
                        ...groupId,
                    },
                    required: ["avatar_path", "group_id"],
                },
            },
            {
                name: "group_change_owner",
                description: "[Nhóm] Chuyển quyền trưởng nhóm cho thành viên khác. Cẩn thận: bạn sẽ mất quyền admin.",
                inputSchema: {
                    type: "object",
                    properties: {
                        member_id: { type: "string", description: "User ID của thành viên mới làm trưởng nhóm" },
                        ...groupId,
                    },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "group_add_deputy",
                description: "[Nhóm] Thêm phó nhóm (quản trị viên)",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...memberId,
                        ...groupId,
                    },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "group_remove_deputy",
                description: "[Nhóm] Xóa phó nhóm (quản trị viên)",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...memberId,
                        ...groupId,
                    },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "group_update_settings",
                description: "[Nhóm] Cập nhật cài đặt nhóm (chặn đổi tên, duyệt thành viên, khóa chat, v.v.)",
                inputSchema: {
                    type: "object",
                    properties: {
                        block_name: { type: "boolean", description: "Không cho thành viên đổi tên và avatar nhóm" },
                        sign_admin_msg: { type: "boolean", description: "Đánh dấu tin nhắn từ trưởng/phó nhóm" },
                        set_topic_only: { type: "boolean", description: "Không cho thành viên ghim tin nhắn, ghi chú, bình chọn" },
                        enable_msg_history: { type: "boolean", description: "Cho phép thành viên mới đọc tin nhắn gần nhất" },
                        join_appr: { type: "boolean", description: "Bật chế độ phê duyệt thành viên mới" },
                        lock_create_post: { type: "boolean", description: "Không cho thành viên tạo ghi chú, nhắc hẹn" },
                        lock_create_poll: { type: "boolean", description: "Không cho thành viên tạo bình chọn" },
                        lock_send_msg: { type: "boolean", description: "Không cho thành viên gửi tin nhắn" },
                        lock_view_member: { type: "boolean", description: "Không cho thành viên xem đầy đủ danh sách thành viên (cộng đồng)" },
                        ...groupId,
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "group_upgrade_to_community",
                description: "[Nhóm] Nâng cấp nhóm thành cộng đồng. Yêu cầu tài khoản đã xác minh danh tính và trên 18 tuổi.",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },

            // ═══════════════════════════════════════════════════════════════════
            // 💬 TIN NHẮN (Messaging)
            // ═══════════════════════════════════════════════════════════════════
            {
                name: "message_send",
                description: "[Tin nhắn] Gửi tin nhắn văn bản đến user hoặc nhóm",
                inputSchema: {
                    type: "object",
                    properties: {
                        message: { type: "string", description: "Nội dung tin nhắn" },
                        ...threadId,
                        ...typeEnum,
                    },
                    required: ["message", "thread_id"],
                },
            },
            {
                name: "message_send_video",
                description: "[Tin nhắn] Gửi video (qua URL) đến user hoặc nhóm",
                inputSchema: {
                    type: "object",
                    properties: {
                        video_url: { type: "string", description: "URL video" },
                        thumbnail_url: { type: "string", description: "URL ảnh thumbnail" },
                        duration: { type: "number", description: "Thời lượng video tính bằng mili-giây (vd 5500 cho 5.5s)" },
                        width: { type: "number", description: "Chiều rộng video (pixel)" },
                        height: { type: "number", description: "Chiều cao video (pixel)" },
                        msg: { type: "string", description: "Tin nhắn kèm theo video (tùy chọn)" },
                        ...threadId,
                        ...typeEnum,
                    },
                    required: ["video_url", "thumbnail_url", "duration", "width", "height", "thread_id"],
                },
            },
            {
                name: "message_upload_attachment",
                description: "[Tin nhắn] Upload và gửi file đính kèm đến user hoặc nhóm. Cung cấp đường dẫn file cục bộ.",
                inputSchema: {
                    type: "object",
                    properties: {
                        file_paths: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Đường dẫn file hoặc mảng đường dẫn file để upload",
                        },
                        ...threadId,
                        ...typeEnum,
                    },
                    required: ["file_paths", "thread_id"],
                },
            },
            {
                name: "message_send_typing",
                description: "[Tin nhắn] Gửi trạng thái đang gõ đến user hoặc nhóm",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...threadId,
                        ...typeEnum,
                    },
                    required: ["thread_id"],
                },
            },

            // ═══════════════════════════════════════════════════════════════════
            // 🎭 STICKER
            // ═══════════════════════════════════════════════════════════════════
            {
                name: "sticker_search",
                description: "[Sticker] Tìm sticker theo từ khóa. Trả về sticker IDs để dùng với sticker_get_detail.",
                inputSchema: {
                    type: "object",
                    properties: { keyword: { type: "string", description: "Từ khóa tìm kiếm" } },
                    required: ["keyword"],
                },
            },
            {
                name: "sticker_get_detail",
                description: "[Sticker] Lấy chi tiết sticker (id, cateId, type) theo sticker IDs",
                inputSchema: {
                    type: "object",
                    properties: {
                        sticker_ids: {
                            oneOf: [{ type: "number" }, { type: "array", items: { type: "number" } }],
                            description: "Sticker ID hoặc mảng sticker IDs",
                        },
                    },
                    required: ["sticker_ids"],
                },
            },
            {
                name: "sticker_get_category_detail",
                description: "[Sticker] Lấy tất cả sticker trong một danh mục sticker",
                inputSchema: {
                    type: "object",
                    properties: { cate_id: { type: "number", description: "ID danh mục sticker" } },
                    required: ["cate_id"],
                },
            },
            {
                name: "sticker_search_by_keyword",
                description: "[Sticker] Tìm sticker theo từ khóa với giới hạn kết quả",
                inputSchema: {
                    type: "object",
                    properties: {
                        keyword: { type: "string", description: "Từ khóa tìm kiếm" },
                        limit: { type: "number", description: "Số kết quả tối đa (mặc định: 50)" },
                    },
                    required: ["keyword"],
                },
            },

            // ═══════════════════════════════════════════════════════════════════
            // 📂 HỘI THOẠI (Conversations)
            // ═══════════════════════════════════════════════════════════════════
            {
                name: "conversation_get_mute",
                description: "[Hội thoại] Lấy danh sách hội thoại đã tắt thông báo",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "conversation_get_pinned",
                description: "[Hội thoại] Lấy danh sách hội thoại đã ghim",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "conversation_get_hidden",
                description: "[Hội thoại] Lấy danh sách hội thoại đã ẩn",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "conversation_reset_hidden_pin",
                description: "[Hội thoại] Đặt lại PIN cho hội thoại ẩn",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "conversation_get_archived",
                description: "[Hội thoại] Lấy danh sách hội thoại đã lưu trữ",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "conversation_get_auto_delete",
                description: "[Hội thoại] Lấy cài đặt tự xóa tin nhắn của tất cả hội thoại",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "conversation_get_unread",
                description: "[Hội thoại] Lấy danh sách hội thoại đánh dấu chưa đọc",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "conversation_get_recent_messages",
                description:
                    "[Hội thoại] Đồng bộ/lấy tin nhắn gần đây từ preload conversation. Truyền thread_id_local_msg_id nếu muốn lấy tiếp từ mốc local đã lưu.",
                inputSchema: {
                    type: "object",
                    properties: {
                        thread_id_local_msg_id: {
                            type: "object",
                            additionalProperties: {
                                oneOf: [{ type: "string" }, { type: "number" }],
                            },
                            description:
                                "Map threadId -> localMsgId/actionId cuối cùng đã có. Để trống {} để Zalo trả batch gần đây.",
                        },
                    },
                },
            },
            {
                name: "conversation_add_unread",
                description: "[Hội thoại] Đánh dấu hội thoại là chưa đọc",
                inputSchema: {
                    type: "object",
                    properties: { ...threadId, ...typeEnum },
                    required: ["thread_id"],
                },
            },
            {
                name: "conversation_remove_unread",
                description: "[Hội thoại] Bỏ đánh dấu chưa đọc của hội thoại",
                inputSchema: {
                    type: "object",
                    properties: { ...threadId, ...typeEnum },
                    required: ["thread_id"],
                },
            },
            {
                name: "conversation_get_labels",
                description: "[Hội thoại] Lấy tất cả nhãn/tag hội thoại",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "conversation_parse_link",
                description: "[Hội thoại] Phân tích.metadata của URL (tiêu đề, mô tả, thumbnail)",
                inputSchema: {
                    type: "object",
                    properties: { link: { type: "string", description: "URL cần phân tích" } },
                    required: ["link"],
                },
            },

            // ═══════════════════════════════════════════════════════════════════
            // 🤖 TỰ ĐỘNG TRẢ LỜI (Auto Reply & Quick Message)
            // ═══════════════════════════════════════════════════════════════════
            {
                name: "autoreply_get_list",
                description: "[Tự động trả lời] Lấy tất cả quy tắc tự động trả lời",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "autoreply_get_quick_messages",
                description: "[Tự động trả lời] Lấy danh sách mẫu tin nhắn nhanh",
                inputSchema: { type: "object", properties: {} },
            },
        ],
    }));

    // ─── Tool dispatch ──────────────────────────────────────────────────────────
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dispatch: Record<string, (a: Record<string, any>) => Promise<unknown> | unknown> = {
        // ── Zalo Phase 1 (server-backed) ────────────────────────────────
        phase1_import_phone_leads: (a) => phase1Request("/phase1/phone-leads/import", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_resolve_phone_leads: (a) => phase1Request("/phase1/phone-leads/resolve", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_import_group_links: (a) => phase1Request("/phase1/group-candidates/import", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_inspect_group_links: (a) => phase1Request("/phase1/group-candidates/inspect", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_scan_group_members: (a) => phase1Request(`/phase1/group-candidates/${encodeURIComponent(String(a.group_id))}/scan-members`, {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_enqueue_action: (a) => phase1Request("/phase1/action-queue", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_approve_action: (a) => phase1Request(`/phase1/action-queue/${encodeURIComponent(String(a.action_id))}/approve`, {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_block_action: (a) => phase1Request(`/phase1/action-queue/${encodeURIComponent(String(a.action_id))}/block`, {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_run_next_action: (a) => phase1Request("/phase1/action-queue/run-next", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_get_dashboard: () => phase1Request("/phase1/dashboard"),
        phase1_list_operating_registry: (a) => {
            const params = new URLSearchParams();
            for (const key of ["library", "status", "q", "related_account_id", "related_group_id", "related_customer_id", "limit"]) {
                if (a[key] !== undefined) params.set(key, String(a[key]));
            }
            const query = params.toString();
            return phase1Request(`/phase1/operating-registry${query ? `?${query}` : ""}`);
        },
        phase1_upsert_operating_registry: (a) => phase1Request("/phase1/operating-registry", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_get_operating_context: (a) => {
            const params = new URLSearchParams();
            if (a.limit !== undefined) params.set("limit", String(a.limit));
            const query = params.toString();
            return phase1Request(`/phase1/operating-context${query ? `?${query}` : ""}`);
        },
        phase1_create_agent_job: (a) => phase1Request("/phase1/agent-jobs", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_list_agent_jobs: (a) => {
            const params = new URLSearchParams();
            for (const key of ["status", "type", "campaign_id", "assigned_agent", "limit"]) {
                if (a[key] !== undefined) params.set(key, String(a[key]));
            }
            const query = params.toString();
            return phase1Request(`/phase1/agent-jobs${query ? `?${query}` : ""}`);
        },
        phase1_claim_agent_job: (a) => phase1Request("/phase1/agent-jobs/claim", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_complete_agent_job: (a) => phase1Request(`/phase1/agent-jobs/${encodeURIComponent(String(a.job_id))}/complete`, {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_fail_agent_job: (a) => {
            const status = String(a.status ?? "failed");
            const suffix = status === "blocked" ? "block" : status === "cancelled" ? "cancel" : status === "queued" ? "requeue" : "fail";
            return phase1Request(`/phase1/agent-jobs/${encodeURIComponent(String(a.job_id))}/${suffix}`, {
                method: "POST",
                body: JSON.stringify(a),
            });
        },
        phase1_update_customer_stage: (a) => phase1Request(`/phase1/customers/${encodeURIComponent(String(a.customer_id))}/stage`, {
            method: "PATCH",
            body: JSON.stringify(a),
        }),
        phase1_send_test_notification: (a) => phase1Request("/phase1/notifications/test", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_import_invite_target_groups: (a) => phase1Request("/phase1/invite-target-groups/import", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_import_invite_source_groups: (a) => phase1Request("/phase1/invite-source-groups/import", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_generate_invite_candidates: (a) => phase1Request("/phase1/invite-candidates/generate", {
            method: "POST",
            body: JSON.stringify(a),
        }),
        phase1_list_invite_candidates: (a) => {
            const params = new URLSearchParams();
            for (const key of ["status", "campaign_id", "source_group_id", "target_group_id", "cluster", "limit"]) {
                if (a[key] !== undefined) params.set(key, String(a[key]));
            }
            const query = params.toString();
            return phase1Request(`/phase1/invite-candidates${query ? `?${query}` : ""}`);
        },
        phase1_approve_invite_candidate: (a) =>
            phase1Request(`/phase1/invite-candidates/${encodeURIComponent(String(a.candidate_id))}/approve`, {
                method: "POST",
                body: JSON.stringify(a),
            }),
        phase1_skip_invite_candidate: (a) =>
            phase1Request(`/phase1/invite-candidates/${encodeURIComponent(String(a.candidate_id))}/skip`, {
                method: "POST",
                body: JSON.stringify(a),
            }),
        phase1_enqueue_approved_invite_candidates: (a) => phase1Request("/phase1/invite-candidates/enqueue-approved", {
            method: "POST",
            body: JSON.stringify(a),
        }),

        // ── Tài khoản ────────────────────────────────────────────────────
        account_get_own_id: () => api.getOwnId(),
        account_fetch_info: () => api.fetchAccountInfo(),
        account_get_settings: () => api.getSettings(),
        account_update_profile_bio: (a) => api.updateProfileBio(a.bio as string),
        account_update_active_status: (a) => api.updateActiveStatus(a.active as boolean),
        account_update_lang: (a) => api.updateLang(a.language as UpdateLangAvailableLanguages),
        account_get_avatar_list: (a) => api.getAvatarList(a.count as number | undefined, a.page as number | undefined),
        account_get_avatar_url: (a) => api.getAvatarUrlProfile(a.user_ids as string | string[]),
        account_get_qr: (a) => api.getQR(a.user_ids as string | string[]),
        account_keep_alive: () => api.keepAlive(),

        // ── Bạn bè ──────────────────────────────────────────────────────
        friend_find_user: (a) => api.findUser(a.phone_number as string),
        friend_get_info: (a) => api.getUserInfo(a.user_id as string),
        friend_find_by_phones: (a) => api.getMultiUsersByPhones(a.phone_numbers as string | string[]),
        friend_get_all: () => api.getAllFriends(),
        friend_get_close: () => api.getCloseFriends(),
        friend_get_recommendations: () => api.getFriendRecommendations(),
        friend_get_request_status: (a) => api.getFriendRequestStatus(a.user_id as string),
        friend_get_sent_requests: () => api.getSentFriendRequest(),
        friend_send_request: (a) => api.sendFriendRequest(a.message as string, a.user_id as string),
        friend_accept_request: (a) => api.acceptFriendRequest(a.user_id as string),
        friend_reject_request: (a) => api.rejectFriendRequest(a.user_id as string),
        friend_undo_request: (a) => api.undoFriendRequest(a.user_id as string),
        friend_remove: (a) => api.removeFriend(a.user_id as string),
        friend_block: (a) => api.blockUser(a.user_id as string),
        friend_unblock: (a) => api.unblockUser(a.user_id as string),
        friend_last_online: (a) => api.lastOnline(a.user_id as string),
        friend_get_alias_list: (a) => api.getAliasList(a.count as number | undefined, a.page as number | undefined),
        friend_remove_alias: (a) => api.removeFriendAlias(a.user_id as string),
        friend_get_board_list: (a) => api.getFriendBoardList(a.conversation_id as string),
        friend_get_related_groups: (a) => api.getRelatedFriendGroup(a.friend_id as string | string[]),

        // ── Nhóm ────────────────────────────────────────────────────────
        group_get_all: () => api.getAllGroups(),
        group_get_info: (a) => api.getGroupInfo(a.group_id as string | string[]),
        group_get_members_info: (a) => api.getGroupMembersInfo(a.member_id as string | string[]),
        group_get_chat_history: (a) => api.getGroupChatHistory(
            a.group_id as string,
            a.count as number | undefined,
            a.last_action_id ? { lastActionId: a.last_action_id as string, lastActionIdOther: a.last_action_id_other as string | undefined } : undefined,
        ),
        group_create: (a) => api.createGroup({
            members: a.members as string[],
            name: a.name as string | undefined,
        }),
        group_add_user: (a) => api.addUserToGroup(a.member_id as string | string[], a.group_id as string),
        group_remove_user: (a) => api.removeUserFromGroup(a.member_id as string | string[], a.group_id as string),
        group_invite_user: (a) => api.inviteUserToGroups(a.user_id as string, a.group_id as string | string[]),
        group_leave: (a) => api.leaveGroup(a.group_id as string, false),
        group_disperse: (a) => api.disperseGroup(a.group_id as string),
        group_enable_link: (a) => api.enableGroupLink(a.group_id as string),
        group_disable_link: (a) => api.disableGroupLink(a.group_id as string),
        group_get_link_detail: (a) => api.getGroupLinkDetail(a.group_id as string),
        group_get_link_info: (a) => api.getGroupLinkInfo({ link: a.link as string, memberPage: a.member_page as number | undefined }),
        group_join_link: (a) => api.joinGroupLink(a.link as string),
        group_get_invite_box_list: (a) => api.getGroupInviteBoxList({
            page: a.page as number | undefined,
            mcount: a.count as number | undefined,
        }),
        group_change_name: (a) => api.changeGroupName(a.name as string, a.group_id as string),
        group_change_avatar: (a) => api.changeGroupAvatar(a.avatar_path as string, a.group_id as string),
        group_change_owner: (a) => api.changeGroupOwner(a.member_id as string, a.group_id as string),
        group_add_deputy: (a) => api.addGroupDeputy(a.member_id as string | string[], a.group_id as string),
        group_remove_deputy: (a) => api.removeGroupDeputy(a.member_id as string | string[], a.group_id as string),
        group_update_settings: (a) => api.updateGroupSettings({
            blockName: a.block_name as boolean | undefined,
            signAdminMsg: a.sign_admin_msg as boolean | undefined,
            setTopicOnly: a.set_topic_only as boolean | undefined,
            enableMsgHistory: a.enable_msg_history as boolean | undefined,
            joinAppr: a.join_appr as boolean | undefined,
            lockCreatePost: a.lock_create_post as boolean | undefined,
            lockCreatePoll: a.lock_create_poll as boolean | undefined,
            lockSendMsg: a.lock_send_msg as boolean | undefined,
            lockViewMember: a.lock_view_member as boolean | undefined,
        }, a.group_id as string),
        group_upgrade_to_community: (a) => api.upgradeGroupToCommunity(a.group_id as string),

        // ── Tin nhắn ─────────────────────────────────────────────────────
        message_send: (a) => api.sendMessage(a.message as string, a.thread_id as string, tt(a.type)),
        message_send_video: (a) => api.sendVideo(
            {
                videoUrl: a.video_url as string,
                thumbnailUrl: a.thumbnail_url as string,
                duration: a.duration as number,
                width: a.width as number,
                height: a.height as number,
                msg: a.msg as string | undefined,
            },
            a.thread_id as string,
            tt(a.type),
        ),
        message_upload_attachment: (a) => api.uploadAttachment(
            a.file_paths as string | string[],
            a.thread_id as string,
            tt(a.type),
        ),
        message_send_typing: (a) => api.sendTypingEvent(a.thread_id as string, tt(a.type)),

        // ── Sticker ──────────────────────────────────────────────────────
        sticker_search: (a) => api.getStickers(a.keyword as string),
        sticker_get_detail: (a) => api.getStickersDetail(a.sticker_ids as number | number[]),
        sticker_get_category_detail: (a) => api.getStickerCategoryDetail(a.cate_id as number),
        sticker_search_by_keyword: (a) => api.searchSticker(a.keyword as string, a.limit as number | undefined),

        // ── Hội thoại ────────────────────────────────────────────────────
        conversation_get_mute: () => api.getMute(),
        conversation_get_pinned: () => api.getPinConversations(),
        conversation_get_hidden: () => api.getHiddenConversations(),
        conversation_reset_hidden_pin: () => api.resetHiddenConversPin(),
        conversation_get_archived: () => api.getArchivedChatList(),
        conversation_get_auto_delete: () => api.getAutoDeleteChat(),
        conversation_get_unread: () => api.getUnreadMark(),
        conversation_get_recent_messages: (a) =>
            api.getRecentMessages((a.thread_id_local_msg_id ?? {}) as Record<string, string | number>),
        conversation_add_unread: (a) => api.addUnreadMark(a.thread_id as string, tt(a.type)),
        conversation_remove_unread: (a) => api.removeUnreadMark(a.thread_id as string, tt(a.type)),
        conversation_get_labels: () => api.getLabels(),
        conversation_parse_link: (a) => api.parseLink(a.link as string),

        // ── Tự động trả lời ─────────────────────────────────────────────
        autoreply_get_list: () => api.getAutoReplyList(),
        autoreply_get_quick_messages: () => api.getQuickMessageList(),
    };

    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: toolArgs = {} } = request.params;

        const handler = dispatch[name];
        if (!handler) {
            return {
                content: [{ type: "text" as const, text: `Unknown tool: ${name}` }],
                isError: true,
            };
        }

        try {
            const result = await handler(toolArgs);
            return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
        } catch (error) {
            return {
                content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }],
                isError: true,
            };
        }
    });

    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch((err) => {
    process.stderr.write(`Failed to start MCP server: ${err}\n`);
    process.exit(1);
});
