import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..");

function readRepoFile(...parts: string[]): string {
    return readFileSync(join(rootDir, ...parts), "utf-8");
}

function assertSourceIncludes(source: string, needle: string, message: string): void {
    assert.ok(source.includes(needle), message);
}

async function importModule(path: string, label: string): Promise<Record<string, unknown>> {
    try {
        return (await import(path)) as Record<string, unknown>;
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`${label} could not be imported: ${reason}`);
    }
}

type InviteCluster =
    | "GR SĂN SALE"
    | "GR KIẾM TIỀN"
    | "GR ĂN LÀNH - SỐNG KHỎE"
    | "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP";

type InviteTarget = {
    target_group_id: string;
    target_group_name: string;
    target_link: string;
    canonical_cluster: InviteCluster;
    is_permission_ready: boolean;
    is_setting_ready: boolean;
    is_description_ready: boolean;
    is_link_enabled: boolean;
    is_avatar_ready: boolean;
    is_content_ready: boolean;
    is_pull_content_ready: boolean;
    traffic_status: "ready" | "not_ready" | "paused";
    created_at: string;
    updated_at: string;
};

type InviteSource = {
    source_group_id: string;
    source_group_name?: string;
    canonical_cluster: InviteCluster;
    recommended_target_group?: string;
    matched_keywords: string[];
    status: "active" | "needs_review" | "paused" | "rejected";
    created_at: string;
    updated_at: string;
};

type InviteCandidate = {
    candidate_id: string;
    recipient_id: string;
    source_group_id: string;
    target_group_id: string;
    target_group_name: string;
    target_link: string;
    campaign_id: string;
    template_key: InviteCluster;
    message_text: string;
    approval_status: string;
    risk_flags: string[];
    created_at: string;
    updated_at: string;
    sending_account_id?: string;
};

type InviteMember = {
    group_id: string;
    zalo_uid: string;
    name?: string;
    stage: string;
    tags: string[];
    created_at: string;
    updated_at: string;
};

type WorkflowExports = {
    INVITE_CLUSTERS: InviteCluster[];
    normalizeInviteCluster: (input: string | undefined) => InviteCluster;
    classifyInviteCluster: (name: string | undefined) => InviteCluster;
    normalizeInviteName: (value: string | undefined) => string;
    renderInviteMessage: (input: {
        recipientName?: string;
        targetGroupName: string;
        targetLink: string;
        cluster: InviteCluster;
    }) => string;
    mapSourceToTarget: (
        source: InviteSource,
        targets: InviteTarget[],
    ) => { target?: InviteTarget; needsReview: boolean; reason: string };
    buildInviteCandidates: (input: {
        campaignId: string;
        members: InviteMember[];
        sourceGroups: InviteSource[];
        targetGroups: InviteTarget[];
        existingCandidates?: InviteCandidate[];
        sendingAccountIds?: string[];
        now?: string;
    }) => { candidates: InviteCandidate[]; skipped: Record<string, number> };
};

const workflow = (await importModule(
    "../server/src/phase1-invite-workflow.ts",
    "server/src/phase1-invite-workflow.ts",
)) as WorkflowExports;

assert.deepEqual(
    workflow.INVITE_CLUSTERS,
    ["GR SĂN SALE", "GR KIẾM TIỀN", "GR ĂN LÀNH - SỐNG KHỎE", "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP"],
    "INVITE_CLUSTERS must list the four approved invite clusters in canonical order",
);

assert.equal(
    workflow.normalizeInviteCluster("GR THƯƠNG HIỆU"),
    "GR ĂN LÀNH - SỐNG KHỎE",
    "GR THƯƠNG HIỆU must normalize to the healthy living cluster",
);
assert.equal(workflow.classifyInviteCluster("Deal rẻ gom đơn săn sale"), "GR SĂN SALE", "sale keywords misclassified");
assert.equal(
    workflow.classifyInviteCluster("CTV bán hàng khởi nghiệp tăng thu nhập"),
    "GR KIẾM TIỀN",
    "affiliate and sales keywords misclassified",
);
assert.equal(
    workflow.classifyInviteCluster("Ăn lành sống khỏe với sữa hạt"),
    "GR ĂN LÀNH - SỐNG KHỎE",
    "healthy living keywords misclassified",
);
assert.equal(
    workflow.classifyInviteCluster("Liên minh điểm bán chủ shop đối tác"),
    "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
    "partner and point-of-sale keywords misclassified",
);
assert.equal(
    workflow.normalizeInviteName("  GR Ăn Lành - Sống Khỏe!! "),
    "gr an lanh song khoe",
    "normalizeInviteName should trim, lowercase, remove Vietnamese accents, and collapse punctuation",
);

const rendered = workflow.renderInviteMessage({
    recipientName: "Chị Mai",
    targetGroupName: "Bếp Yêu Thương",
    targetLink: "https://zalo.me/g/healthy",
    cluster: "GR ĂN LÀNH - SỐNG KHỎE",
});
assert.match(rendered, /em/i, "invite message must speak with em");
assert.match(rendered, /Bếp Yêu Thương/, "invite message must include target group name");
assert.match(rendered, /https:\/\/zalo\.me\/g\/healthy/, "invite message must include target group link");
assert.doesNotMatch(
    rendered,
    /cam kết|đảm bảo|thu nhập|kiếm tiền|chữa|điều trị|giảm cân|khỏi bệnh/i,
    "invite message must not promise income or make health/medical claims",
);

const now = "2026-06-07T00:00:00.000Z";
const readySaleTarget: InviteTarget = {
    target_group_id: "target-sale",
    target_group_name: "Sale Hay Mỗi Ngày",
    target_link: "https://zalo.me/g/sale",
    canonical_cluster: "GR SĂN SALE",
    is_permission_ready: true,
    is_setting_ready: true,
    is_description_ready: true,
    is_link_enabled: true,
    is_avatar_ready: true,
    is_content_ready: true,
    is_pull_content_ready: true,
    traffic_status: "ready",
    created_at: now,
    updated_at: now,
};
const readyMoneyTarget: InviteTarget = {
    ...readySaleTarget,
    target_group_id: "target-money",
    target_group_name: "CTV Cộng Đồng",
    target_link: "https://zalo.me/g/ctv",
    canonical_cluster: "GR KIẾM TIỀN",
};
const notReadyHealthTarget: InviteTarget = {
    ...readySaleTarget,
    target_group_id: "target-health",
    target_group_name: "Bếp Yêu Thương",
    target_link: "https://zalo.me/g/healthy",
    canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
    is_content_ready: false,
};
const saleSource: InviteSource = {
    source_group_id: "source-sale",
    source_group_name: "Nguồn săn sale",
    canonical_cluster: "GR SĂN SALE",
    recommended_target_group: "sale hay moi ngay",
    matched_keywords: ["sale"],
    status: "active",
    created_at: now,
    updated_at: now,
};
const moneySource: InviteSource = {
    source_group_id: "source-money",
    source_group_name: "Nguồn CTV",
    canonical_cluster: "GR KIẾM TIỀN",
    matched_keywords: ["CTV"],
    status: "active",
    created_at: now,
    updated_at: now,
};
const healthSource: InviteSource = {
    source_group_id: "source-health",
    source_group_name: "Nguồn ăn lành",
    canonical_cluster: "GR ĂN LÀNH - SỐNG KHỎE",
    matched_keywords: ["khỏe"],
    status: "active",
    created_at: now,
    updated_at: now,
};
const partnerSource: InviteSource = {
    source_group_id: "source-partner",
    source_group_name: "Nguồn đối tác",
    canonical_cluster: "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
    matched_keywords: ["đối tác"],
    status: "active",
    created_at: now,
    updated_at: now,
};
const pausedSource: InviteSource = {
    ...saleSource,
    source_group_id: "source-paused",
    status: "paused",
};

assert.equal(
    workflow.mapSourceToTarget(saleSource, [readySaleTarget]).target?.target_group_id,
    "target-sale",
    "mapSourceToTarget should match recommended_target_group by normalized target name first",
);
assert.equal(
    workflow.mapSourceToTarget(moneySource, [readyMoneyTarget]).target?.target_group_id,
    "target-money",
    "mapSourceToTarget should fall back to canonical_cluster match",
);
assert.deepEqual(
    workflow.mapSourceToTarget(partnerSource, [readySaleTarget]),
    { needsReview: true, reason: "no_target_for_cluster" },
    "mapSourceToTarget should require review when no recommended or cluster target exists",
);

const build = workflow.buildInviteCandidates({
    campaignId: "campaign-a",
    members: [
        {
            group_id: "source-sale",
            zalo_uid: "uid-1",
            name: "Một",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-sale",
            zalo_uid: "uid-2",
            name: "Hai",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-money",
            zalo_uid: "uid-3",
            name: "Ba",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-health",
            zalo_uid: "uid-4",
            name: "Bốn",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-partner",
            zalo_uid: "uid-5",
            name: "Năm",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-paused",
            zalo_uid: "uid-6",
            name: "Sáu",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
    ],
    sourceGroups: [saleSource, moneySource, healthSource, partnerSource, pausedSource],
    targetGroups: [readySaleTarget, readyMoneyTarget, notReadyHealthTarget],
    existingCandidates: [
        {
            candidate_id: "existing-1",
            recipient_id: "uid-1",
            source_group_id: "source-sale",
            target_group_id: "target-sale",
            target_group_name: "Sale Hay Mỗi Ngày",
            target_link: "https://zalo.me/g/sale",
            campaign_id: "campaign-a",
            template_key: "GR SĂN SALE",
            message_text: "old",
            approval_status: "approved",
            risk_flags: [],
            created_at: now,
            updated_at: now,
        },
    ],
    sendingAccountIds: ["account-a", "account-b"],
    now,
});

assert.deepEqual(
    build.candidates.map((candidate) => [
        candidate.recipient_id,
        candidate.target_group_id,
        candidate.sending_account_id,
        candidate.approval_status,
    ]),
    [
        ["uid-2", "target-sale", "account-a", "pending"],
        ["uid-3", "target-money", "account-b", "pending"],
    ],
    "buildInviteCandidates should create pending candidates, skip duplicates and unsafe sources, and assign accounts round-robin",
);
assert.equal(build.skipped.duplicate_recent, 1, "buildInviteCandidates should count duplicate_recent skips");
assert.equal(build.skipped.target_not_ready, 1, "buildInviteCandidates should count target_not_ready skips");
assert.equal(build.skipped.mapping_needs_review, 1, "buildInviteCandidates should count mapping_needs_review skips");
assert.equal(build.skipped.source_paused_or_rejected, 1, "buildInviteCandidates should count paused/rejected source skips");

const storeSource = readRepoFile("server", "src", "store.ts");
for (const exportedType of [
    "export type Phase1InviteCluster",
    "export type Phase1InviteCandidateStatus",
    "export type Phase1InviteEventType",
    "export type StoredInviteTargetGroup",
    "export type StoredInviteSourceGroup",
    "export type StoredInviteCandidate",
    "export type StoredInviteEvent",
]) {
    assertSourceIncludes(storeSource, exportedType, `server/src/store.ts is missing ${exportedType}`);
}
for (const arrayName of ["inviteTargetGroups", "inviteSourceGroups", "inviteCandidates", "inviteEvents"]) {
    assertSourceIncludes(storeSource, `${arrayName}:`, `StoreData is missing ${arrayName}`);
    assertSourceIncludes(storeSource, `${arrayName}: []`, `emptyStoreData is missing ${arrayName}: []`);
    assertSourceIncludes(
        storeSource,
        `Array.isArray(data.${arrayName}) ? data.${arrayName} : []`,
        `normalizeStoreData is missing ${arrayName} normalization`,
    );
}
for (const exportName of [
    "loadInviteTargetGroups",
    "saveInviteTargetGroups",
    "loadInviteSourceGroups",
    "saveInviteSourceGroups",
    "loadInviteCandidates",
    "getInviteCandidate",
    "saveInviteCandidates",
    "saveInviteEvent",
    "loadInviteEvents",
]) {
    assertSourceIncludes(storeSource, `export function ${exportName}`, `server/src/store.ts is missing ${exportName} export`);
}

const routeSource = readRepoFile("server", "src", "routes", "zalo-phase1.ts");
for (const routePath of [
    '"/invite-workflow/target-groups"',
    '"/invite-workflow/source-groups"',
    '"/invite-workflow/candidates/build"',
    '"/invite-workflow/candidates"',
    '"/invite-workflow/candidates/:candidateId/approve"',
    '"/invite-workflow/candidates/:candidateId/skip"',
    '"/invite-workflow/candidates/:candidateId/queue"',
    '"/invite-workflow/events"',
]) {
    assertSourceIncludes(routeSource, routePath, `server/src/routes/zalo-phase1.ts is missing route path ${routePath}`);
}

const uiSource = readRepoFile("server", "src", "ui.ts");
for (const uiId of [
    "phase1InviteWorkflowTargetGroups",
    "phase1InviteWorkflowSourceGroups",
    "phase1InviteWorkflowCandidates",
    "phase1InviteCandidateApprovalDrawer",
    "phase1InviteCandidateMessageEditor",
]) {
    assertSourceIncludes(uiSource, uiId, `server/src/ui.ts is missing invite workflow UI id ${uiId}`);
}

const mcpSource = readRepoFile("mcp", "src", "index.ts");
for (const toolName of [
    "phase1_invite_workflow_build_candidates",
    "phase1_invite_workflow_list_candidates",
    "phase1_invite_workflow_approve_candidate",
    "phase1_invite_workflow_skip_candidate",
    "phase1_invite_workflow_queue_candidate",
]) {
    assertSourceIncludes(mcpSource, toolName, `mcp/src/index.ts is missing MCP tool ${toolName}`);
}

console.log("zalo invite workflow checks passed");
