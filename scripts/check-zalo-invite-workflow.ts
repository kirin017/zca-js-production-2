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
    matched_target_group_id?: string;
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
    gender?: "male" | "female" | "unknown";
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
    isSafeZaloGroupLink: (targetLink: string | undefined) => boolean;
    renderInviteMessage: (input: {
        recipientName?: string;
        recipientGender?: "male" | "female" | "unknown";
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
        sourceGroups: InviteSource[];
        targetGroups: InviteTarget[];
        groupMembers: InviteMember[];
        existingCandidates: InviteCandidate[];
        accountIds: string[];
        sourceAccountIdsBySourceId?: Map<string, string[]>;
        perSourceLimit: number;
        nowIso: string;
        makeId: (prefix: string) => string;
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
assert.equal(
    workflow.classifyInviteCluster("Bạn trẻ yêu nấu ăn"),
    "GR ĂN LÀNH - SỐNG KHỎE",
    "classifyInviteCluster must not treat bare substring 're' as the sale keyword",
);
assert.equal(
    workflow.isSafeZaloGroupLink("https://zalo.me/g/healthy123"),
    true,
    "isSafeZaloGroupLink should allow https Zalo group links",
);
assert.equal(
    workflow.isSafeZaloGroupLink("http://zalo.me/g/healthy123"),
    true,
    "isSafeZaloGroupLink should allow http Zalo group links for compatibility",
);
assert.equal(
    workflow.isSafeZaloGroupLink("javascript:alert(1)"),
    false,
    "isSafeZaloGroupLink should reject javascript URLs",
);
assert.equal(
    workflow.isSafeZaloGroupLink("https://example.com/g/healthy123"),
    false,
    "isSafeZaloGroupLink should reject unrelated domains",
);
assert.equal(
    workflow.isSafeZaloGroupLink("https://zalo.me/u/healthy123"),
    false,
    "isSafeZaloGroupLink should reject non-group Zalo URLs",
);

const rendered = workflow.renderInviteMessage({
    recipientName: "Mai",
    recipientGender: "female",
    targetGroupName: "Bếp Yêu Thương",
    targetLink: "https://zalo.me/g/healthy",
    cluster: "GR ĂN LÀNH - SỐNG KHỎE",
});
assert.match(rendered, /em/i, "invite message must speak with em");
assert.match(rendered, /^Em chào chị Mai,/, "female invite greeting must include chị before the Zalo name");
assert.match(rendered, /Bếp Yêu Thương/, "invite message must include target group name");
assert.match(rendered, /https:\/\/zalo\.me\/g\/healthy/, "invite message must include target group link");
assert.doesNotMatch(
    rendered,
    /cam kết|đảm bảo|thu nhập|kiếm tiền|chữa|điều trị|giảm cân|khỏi bệnh/i,
    "invite message must not promise income or make health/medical claims",
);
assert.match(
    workflow.renderInviteMessage({
        recipientName: "Long",
        recipientGender: "male",
        targetGroupName: "Nhóm mẫu",
        targetLink: "https://zalo.me/g/sample",
        cluster: "GR SĂN SALE",
    }),
    /^Em chào anh Long,/,
    "male invite greeting must include anh before the Zalo name",
);
assert.match(
    workflow.renderInviteMessage({
        recipientName: "Người chưa rõ",
        recipientGender: "unknown",
        targetGroupName: "Nhóm mẫu",
        targetLink: "https://zalo.me/g/sample",
        cluster: "GR SĂN SALE",
    }),
    /^Em chào anh\/chị,/,
    "unknown gender invite greeting must use the generic fallback",
);
assert.doesNotMatch(
    workflow.renderInviteMessage({
        recipientName: "Người chưa rõ",
        recipientGender: "unknown",
        targetGroupName: "Nhóm mẫu",
        targetLink: "https://zalo.me/g/sample",
        cluster: "GR SĂN SALE",
    }),
    /^Em chào (anh|chị|bạn) Người chưa rõ,/,
    "unknown gender invite greeting must not attach the Zalo name to a guessed salutation",
);
for (const cluster of workflow.INVITE_CLUSTERS) {
    assert.doesNotMatch(
        workflow.renderInviteMessage({
            targetGroupName: "Nhóm mẫu",
            targetLink: "https://zalo.me/g/sample",
            cluster,
        }),
        /mình/i,
        `invite message template for ${cluster} must not contain "mình"`,
    );
}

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
const missingLinkSaleTarget: InviteTarget = {
    ...readySaleTarget,
    target_group_id: "target-sale-missing-link",
    target_group_name: "Sale Chưa Bật Link",
    target_link: "",
    is_link_enabled: false,
};
const unsafeLinkSaleTarget: InviteTarget = {
    ...readySaleTarget,
    target_group_id: "target-sale-unsafe-link",
    target_group_name: "Sale Link Không An Toàn",
    target_link: "javascript:alert(1)",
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
const saleLimitSource: InviteSource = {
    ...saleSource,
    source_group_id: "source-sale-limit",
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
const needsReviewSource: InviteSource = {
    ...partnerSource,
    source_group_id: "source-review",
    recommended_target_group: "CTV Cộng Đồng",
    status: "needs_review",
};
const missingLinkSource: InviteSource = {
    ...saleSource,
    source_group_id: "source-missing-link",
    recommended_target_group: "Sale Chưa Bật Link",
};
const unsafeLinkSource: InviteSource = {
    ...saleSource,
    source_group_id: "source-unsafe-link",
    recommended_target_group: "Sale Link Không An Toàn",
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
assert.equal(
    workflow.mapSourceToTarget(
        { ...saleSource, matched_target_group_id: "target-sale-explicit", recommended_target_group: "Sale Hay Mỗi Ngày" },
        [
            readySaleTarget,
            {
                ...readySaleTarget,
                target_group_id: "target-sale-explicit",
                target_group_name: "Sale Explicit",
                target_link: "https://zalo.me/g/explicit",
            },
        ],
    ).target?.target_group_id,
    "target-sale-explicit",
    "mapSourceToTarget should prefer matched_target_group_id over recommended name and cluster fallback",
);
assert.deepEqual(
    workflow.mapSourceToTarget(partnerSource, [readySaleTarget]),
    { needsReview: true, reason: "no_target_for_cluster" },
    "mapSourceToTarget should require review when no recommended or cluster target exists",
);

let generatedIdCount = 0;
const build = workflow.buildInviteCandidates({
    campaignId: "campaign-a",
    groupMembers: [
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
            gender: "female",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-sale-limit",
            zalo_uid: "uid-7",
            name: "Bảy",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-sale-limit",
            zalo_uid: "uid-8",
            name: "Tám",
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
            group_id: "source-review",
            zalo_uid: "uid-9",
            name: "Chín",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-missing-link",
            zalo_uid: "uid-10",
            name: "Mười",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-unsafe-link",
            zalo_uid: "uid-11",
            name: "Mười một",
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
    sourceGroups: [
        saleSource,
        saleLimitSource,
        moneySource,
        healthSource,
        partnerSource,
        needsReviewSource,
        missingLinkSource,
        unsafeLinkSource,
        pausedSource,
    ],
    targetGroups: [readySaleTarget, readyMoneyTarget, notReadyHealthTarget, missingLinkSaleTarget, unsafeLinkSaleTarget],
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
        {
            candidate_id: "existing-2",
            recipient_id: "uid-3",
            source_group_id: "source-money",
            target_group_id: "target-money",
            target_group_name: "CTV Cộng Đồng",
            target_link: "https://zalo.me/g/ctv",
            campaign_id: "campaign-a",
            template_key: "GR KIẾM TIỀN",
            message_text: "old pending",
            approval_status: "pending",
            risk_flags: [],
            created_at: now,
            updated_at: now,
        },
    ],
    accountIds: ["account-a", "account-b"],
    perSourceLimit: 1,
    nowIso: now,
    makeId: (prefix) => `${prefix}-id-${++generatedIdCount}`,
});

assert.deepEqual(
    build.candidates.map((candidate) => [
        candidate.candidate_id,
        candidate.recipient_id,
        candidate.target_group_id,
        candidate.sending_account_id,
        candidate.approval_status,
        candidate.risk_flags,
        candidate.created_at,
    ]),
    [
        ["inv-id-1", "uid-2", "target-sale", "account-a", "pending", [], now],
        ["inv-id-2", "uid-7", "target-sale", "account-b", "pending", [], now],
        ["inv-id-3", "uid-9", "target-money", "account-a", "pending", ["mapping_needs_review"], now],
    ],
    "buildInviteCandidates should create only safe pending candidates with plan IDs, timestamps, risk flags, per-source limits, and round-robin accounts",
);
assert.match(
    build.candidates.find((candidate) => candidate.recipient_id === "uid-2")?.message_text ?? "",
    /^Em chào chị Hai,/,
    "buildInviteCandidates must pass member gender into the invite message greeting",
);
assert.equal(
    build.candidates.some((candidate) => candidate.recipient_id === "uid-1"),
    false,
    "active duplicate candidates must be skipped instead of generated",
);
assert.equal(
    build.candidates.some((candidate) => candidate.recipient_id === "uid-3"),
    false,
    "pending duplicate candidates must be skipped instead of generated",
);
assert.equal(
    build.candidates.some((candidate) => candidate.recipient_id === "uid-4"),
    false,
    "not-ready target candidates must be skipped instead of generated",
);
assert.equal(
    build.candidates.some((candidate) => candidate.recipient_id === "uid-10"),
    false,
    "missing-link target candidates must be skipped instead of generated",
);
assert.equal(
    build.candidates.some((candidate) => candidate.recipient_id === "uid-11"),
    false,
    "unsafe-link target candidates must be skipped instead of generated",
);
assert.equal(build.skipped.duplicate_recent, 2, "buildInviteCandidates should count active duplicate skips");
assert.equal(build.skipped.target_not_ready, 1, "buildInviteCandidates should count target_not_ready skips");
assert.equal(build.skipped.mapping_needs_review, 1, "buildInviteCandidates should count mapping_needs_review skips");
assert.equal(build.skipped.source_paused_or_rejected, 1, "buildInviteCandidates should count paused/rejected source skips");
assert.equal(build.skipped.missing_target_link, 2, "buildInviteCandidates should count disabled, missing, or unsafe target links");
assert.equal(build.skipped.per_source_limit, 1, "buildInviteCandidates should count per-source limit skips");

let scannerGeneratedIdCount = 0;
const scannerAccountBuild = workflow.buildInviteCandidates({
    campaignId: "campaign-scanner-account",
    groupMembers: [
        {
            group_id: "source-sale",
            zalo_uid: "uid-scanner-1",
            name: "Một nguồn quét",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
        {
            group_id: "source-sale",
            zalo_uid: "uid-scanner-2",
            name: "Hai nguồn quét",
            stage: "engaged",
            tags: [],
            created_at: now,
            updated_at: now,
        },
    ],
    sourceGroups: [saleSource],
    targetGroups: [readySaleTarget],
    existingCandidates: [],
    accountIds: ["account-a", "account-b"],
    sourceAccountIdsBySourceId: new Map([["source-sale", ["scanner-account"]]]),
    perSourceLimit: 2,
    nowIso: now,
    makeId: (prefix) => `${prefix}-scanner-id-${++scannerGeneratedIdCount}`,
});

assert.deepEqual(
    scannerAccountBuild.candidates.map((candidate) => candidate.sending_account_id),
    ["scanner-account", "scanner-account"],
    "buildInviteCandidates should prefer source/scanner account IDs over global round-robin accounts",
);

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
    '"/invite-target-groups"',
    '"/invite-target-groups/import"',
    '"/invite-source-groups"',
    '"/invite-source-groups/import"',
    '"/invite-candidates/generate"',
    '"/invite-candidates"',
    '"/invite-candidates/:candidateId/approve"',
    '"/invite-candidates/:candidateId/skip"',
    '"/invite-candidates/:candidateId/message"',
    '"/invite-candidates/enqueue-approved"',
    '"/invite-candidates/stats"',
    '"/invite-events"',
]) {
    assertSourceIncludes(routeSource, routePath, `server/src/routes/zalo-phase1.ts is missing route path ${routePath}`);
}
for (const routeGuard of [
    "inviteCandidateTargetLinkProblem(candidate)",
    "activeInviteActionForCandidate(candidate.candidate_id)",
    "Cannot skip a candidate because its linked action is missing",
    "action.status === \"failed\" || action.status === \"blocked\"",
]) {
    assertSourceIncludes(routeSource, routeGuard, `server/src/routes/zalo-phase1.ts is missing invite guard ${routeGuard}`);
}

const uiSource = readRepoFile("server", "src", "ui.ts");
for (const uiId of [
    "phase1-sub-invites",
    "phase1-view-invites",
    "phase1InviteTargetRowsJson",
    "phase1InviteSourceRowsJson",
    "phase1InviteCampaignId",
    "phase1InviteAccountIds",
    "phase1InviteClusterFilter",
    "phase1InviteSourceFilter",
    "phase1InviteTargetFilter",
    "phase1InviteStatusFilter",
    "phase1InvitePerSourceLimit",
    "phase1InviteCandidatesTbody",
    "phase1InviteResult",
]) {
    assertSourceIncludes(uiSource, uiId, `server/src/ui.ts is missing invite workflow UI id ${uiId}`);
}
for (const functionName of [
    "refreshPhase1Invites",
    "buildPhase1InviteGenerateBody",
    "importPhase1InviteTargetGroups",
    "importPhase1InviteSourceGroups",
    "dryRunPhase1InviteCandidates",
    "generatePhase1InviteCandidates",
    "approvePhase1InviteCandidate",
    "skipPhase1InviteCandidate",
    "editPhase1InviteCandidateMessage",
    "approveSelectedPhase1InviteCandidates",
    "skipSelectedPhase1InviteCandidates",
    "enqueueApprovedPhase1InviteCandidates",
    "renderPhase1InviteCandidates",
    "renderPhase1InviteStats",
]) {
    assertSourceIncludes(uiSource, functionName, `server/src/ui.ts is missing invite workflow function ${functionName}`);
}

const mcpSource = readRepoFile("mcp", "src", "index.ts");
const mcpRuntime = readRepoFile("mcp", "dist", "index.js");
const mcpInviteTools = [
    ["phase1_import_invite_target_groups", "/phase1/invite-target-groups/import"],
    ["phase1_import_invite_source_groups", "/phase1/invite-source-groups/import"],
    ["phase1_generate_invite_candidates", "/phase1/invite-candidates/generate"],
    ["phase1_list_invite_candidates", "/phase1/invite-candidates"],
    ["phase1_approve_invite_candidate", "/phase1/invite-candidates/"],
    ["phase1_skip_invite_candidate", "/phase1/invite-candidates/"],
    ["phase1_enqueue_approved_invite_candidates", "/phase1/invite-candidates/enqueue-approved"],
] as const;
for (const [toolName, dispatchPath] of mcpInviteTools) {
    assertSourceIncludes(mcpSource, toolName, `mcp/src/index.ts is missing MCP tool ${toolName}`);
    assertSourceIncludes(mcpRuntime, toolName, `mcp/dist/index.js is missing MCP tool ${toolName}`);
    assertSourceIncludes(mcpSource, dispatchPath, `mcp/src/index.ts is missing MCP dispatch ${dispatchPath}`);
    assertSourceIncludes(mcpRuntime, dispatchPath, `mcp/dist/index.js is missing MCP dispatch ${dispatchPath}`);
}

console.log("zalo invite workflow checks passed");
