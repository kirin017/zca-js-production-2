import type {
    Phase1InviteCluster,
    StoredGroupMember,
    StoredInviteCandidate,
    StoredInviteSourceGroup,
    StoredInviteTargetGroup,
} from "./store.ts";

export const INVITE_CLUSTERS: Phase1InviteCluster[] = [
    "GR SĂN SALE",
    "GR KIẾM TIỀN",
    "GR ĂN LÀNH - SỐNG KHỎE",
    "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP",
];

export type InviteMessageInput = {
    recipientName?: string;
    recipientGender?: StoredGroupMember["gender"];
    targetGroupName: string;
    targetLink: string;
    cluster: Phase1InviteCluster | string;
};

export type InviteCandidateBuildInput = {
    campaignId: string;
    sourceGroups: StoredInviteSourceGroup[];
    targetGroups: StoredInviteTargetGroup[];
    groupMembers: StoredGroupMember[];
    existingCandidates: StoredInviteCandidate[];
    accountIds: string[];
    sourceAccountIdsBySourceId?: Map<string, string[]>;
    perSourceLimit: number;
    nowIso: string;
    makeId: (prefix: string) => string;
};

const BRAND_CLUSTER: Phase1InviteCluster = "GR ĂN LÀNH - SỐNG KHỎE";
const ACTIVE_DUPLICATE_STATUSES = new Set(["pending", "approved", "queued", "sent"]);

const KEYWORDS: Record<Phase1InviteCluster, string[]> = {
    "GR SĂN SALE": ["sale", "deal", "gom don", "mua buon", "gia re", "hang re", "re nhu", "san sale"],
    "GR KIẾM TIỀN": ["affiliate", "kiem them", "ctv", "ban hang", "khoi nghiep", "thu nhap"],
    "GR ĂN LÀNH - SỐNG KHỎE": [
        "khoe",
        "healthy",
        "thuc don",
        "giam can",
        "sua hat",
        "an lanh",
        "song khoe",
    ],
    "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP": [
        "lien minh",
        "diem ban",
        "chu shop",
        "shop",
        "dai ly",
        "doi tac",
    ],
};

export function normalizeInviteName(value: string | undefined): string {
    return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[đĐ]/g, "d")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .replace(/\s+/g, " ");
}

export function isInternalInviteGroupValue(value: string | undefined): boolean {
    return normalizeInviteName(value).includes("cdtet");
}

export function isInternalInviteTarget(target: StoredInviteTargetGroup): boolean {
    return [
        target.target_group_id,
        target.target_group_name,
        target.target_link,
        target.owner_account,
    ].some((value) => isInternalInviteGroupValue(value));
}

export function isSafeZaloGroupLink(targetLink: string | undefined): boolean {
    const value = targetLink?.trim();
    if (!value) return false;

    try {
        const url = new URL(value);
        const protocol = url.protocol.toLowerCase();
        if (protocol !== "https:" && protocol !== "http:") return false;
        if (url.hostname.toLowerCase() !== "zalo.me") return false;
        if (url.username || url.password || url.search || url.hash) return false;
        return /^\/g\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    } catch {
        return false;
    }
}

export function classifyInviteCluster(name: string | undefined): Phase1InviteCluster {
    const normalized = normalizeInviteName(name);
    if (!normalized) return BRAND_CLUSTER;

    for (const cluster of INVITE_CLUSTERS) {
        if (KEYWORDS[cluster].some((keyword) => normalized.includes(keyword))) return cluster;
    }

    return BRAND_CLUSTER;
}

export function normalizeInviteCluster(input: string | undefined): Phase1InviteCluster {
    const normalized = normalizeInviteName(input);
    if (!normalized) return BRAND_CLUSTER;
    if (normalized === "gr thuong hieu" || normalized === "thuong hieu") return BRAND_CLUSTER;

    const directCluster = INVITE_CLUSTERS.find((cluster) => normalizeInviteName(cluster) === normalized);
    return directCluster ?? classifyInviteCluster(input);
}

function renderInviteGreeting(input: Pick<InviteMessageInput, "recipientGender" | "recipientName">): string {
    const recipientName = input.recipientName?.trim();
    if (!recipientName) return "Em chào anh/chị,";
    if (input.recipientGender === "male") return `Em chào anh ${recipientName},`;
    if (input.recipientGender === "female") return `Em chào chị ${recipientName},`;
    return "Em chào anh/chị,";
}

export function renderInviteMessage(input: InviteMessageInput): string {
    const cluster = normalizeInviteCluster(input.cluster);
    const targetGroupName = input.targetGroupName.trim() || "nhóm cộng đồng";
    const targetLink = input.targetLink.trim();
    const greeting = renderInviteGreeting(input);

    if (cluster === "GR SĂN SALE") {
        return `${greeting} em đang kết nối các anh/chị quan tâm deal tốt và kinh nghiệm mua sắm chọn lọc. Em mời anh/chị vào xem nhóm ${targetGroupName}: ${targetLink}. Nếu chưa phù hợp em xin phép không làm phiền thêm ạ.`;
    }

    if (cluster === "GR KIẾM TIỀN") {
        return `${greeting} em đang kết nối các anh/chị quan tâm CTV, bán hàng và học hỏi vận hành cộng đồng. Em mời anh/chị vào xem nhóm ${targetGroupName} để tham khảo thông tin phù hợp: ${targetLink}. Nếu chưa phù hợp em xin phép bỏ qua ạ.`;
    }

    if (cluster === "GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP") {
        return `${greeting} em đang kết nối các điểm bán, chủ shop và đối tác quan tâm hợp tác cộng đồng. Em mời anh/chị tham khảo nhóm ${targetGroupName}: ${targetLink}. Nếu chưa phù hợp em xin phép không làm phiền thêm ạ.`;
    }

    return `${greeting} em mời anh/chị tham khảo nhóm ${targetGroupName} để cùng chia sẻ thực đơn, thói quen ăn uống và lối sống cân bằng: ${targetLink}. Nếu chưa phù hợp em xin phép bỏ qua ạ.`;
}

export function mapSourceToTarget(
    source: StoredInviteSourceGroup,
    targets: StoredInviteTargetGroup[],
): { target?: StoredInviteTargetGroup; needsReview: boolean; reason: string } {
    const publicTargets = targets.filter((target) => !isInternalInviteTarget(target));
    const matchedTargetGroupId = source.matched_target_group_id?.trim();
    if (matchedTargetGroupId) {
        const target = publicTargets.find((item) => item.target_group_id === matchedTargetGroupId);
        if (target) return { target, needsReview: false, reason: "matched_target_group_id_match" };
    }

    const recommendedName = normalizeInviteName(source.recommended_target_group);

    if (recommendedName) {
        const target = publicTargets.find((item) => normalizeInviteName(item.target_group_name) === recommendedName);
        if (target) return { target, needsReview: false, reason: "recommended_target_group_match" };
    }

    const clusterTarget = publicTargets.find((item) => item.canonical_cluster === source.canonical_cluster);
    if (clusterTarget) return { target: clusterTarget, needsReview: false, reason: "canonical_cluster_match" };

    return { needsReview: true, reason: "no_target_for_cluster" };
}

function addSkipped(skipped: Record<string, number>, key: string): void {
    skipped[key] = (skipped[key] ?? 0) + 1;
}

function isTargetReady(target: StoredInviteTargetGroup): boolean {
    return (
        target.traffic_status === "ready"
        && target.is_permission_ready
        && target.is_setting_ready
        && target.is_description_ready
        && target.is_avatar_ready
        && target.is_content_ready
        && target.is_pull_content_ready
    );
}

function hasTargetLink(target: StoredInviteTargetGroup): boolean {
    return target.is_link_enabled && isSafeZaloGroupLink(target.target_link);
}

function candidateKey(recipientId: string, targetGroupId: string): string {
    return `${recipientId}:${targetGroupId}`;
}

export function buildInviteCandidates(input: InviteCandidateBuildInput): {
    candidates: StoredInviteCandidate[];
    skipped: Record<string, number>;
} {
    const sourceById = new Map(input.sourceGroups.map((source) => [source.source_group_id, source]));
    const activeDuplicateKeys = new Set(
        input.existingCandidates
            .filter((candidate) => ACTIVE_DUPLICATE_STATUSES.has(candidate.approval_status))
            .map((candidate) => candidateKey(candidate.recipient_id, candidate.target_group_id)),
    );
    const generatedKeys = new Set<string>();
    const accountIds = input.accountIds.map((item) => item.trim()).filter(Boolean);
    const sourceGeneratedCounts = new Map<string, number>();
    const perSourceLimit = Math.max(0, Math.floor(input.perSourceLimit));
    const candidates: StoredInviteCandidate[] = [];
    const skipped: Record<string, number> = {};
    let nextAccountIndex = 0;
    const nextSourceAccountIndex = new Map<string, number>();

    for (const member of input.groupMembers) {
        const recipientId = member.zalo_uid.trim();
        if (!recipientId) {
            addSkipped(skipped, "missing_recipient_id");
            continue;
        }

        const source = sourceById.get(member.group_id);
        if (!source) {
            addSkipped(skipped, "missing_source_group");
            continue;
        }

        if (source.status === "paused" || source.status === "rejected") {
            addSkipped(skipped, "source_paused_or_rejected");
            continue;
        }

        const mapping = mapSourceToTarget(source, input.targetGroups);
        if (!mapping.target) {
            addSkipped(skipped, "mapping_needs_review");
            continue;
        }

        const key = candidateKey(recipientId, mapping.target.target_group_id);
        if (activeDuplicateKeys.has(key) || generatedKeys.has(key)) {
            addSkipped(skipped, "duplicate_recent");
            continue;
        }

        const missingTargetLink = !hasTargetLink(mapping.target);
        const targetNotReady = !isTargetReady(mapping.target);
        if (missingTargetLink) addSkipped(skipped, "missing_target_link");
        if (targetNotReady) addSkipped(skipped, "target_not_ready");
        if (missingTargetLink || targetNotReady) {
            continue;
        }

        if ((sourceGeneratedCounts.get(source.source_group_id) ?? 0) >= perSourceLimit) {
            addSkipped(skipped, "per_source_limit");
            continue;
        }

        const riskFlags: StoredInviteCandidate["risk_flags"] =
            source.status === "needs_review" || mapping.needsReview ? ["mapping_needs_review"] : [];
        const sourceAccountIds = input.sourceAccountIdsBySourceId?.get(source.source_group_id)
            ?.map((item) => item.trim())
            .filter(Boolean) ?? [];
        let sendingAccountId: string | undefined;
        if (sourceAccountIds.length) {
            const sourceAccountIndex = nextSourceAccountIndex.get(source.source_group_id) ?? 0;
            sendingAccountId = sourceAccountIds[sourceAccountIndex % sourceAccountIds.length];
            nextSourceAccountIndex.set(source.source_group_id, sourceAccountIndex + 1);
        } else if (accountIds.length) {
            sendingAccountId = accountIds[nextAccountIndex % accountIds.length];
            nextAccountIndex += 1;
        }

        const candidate: StoredInviteCandidate = {
            candidate_id: input.makeId("inv"),
            recipient_id: recipientId,
            recipient_display_name: member.name,
            source_group_id: source.source_group_id,
            source_group_name: source.source_group_name,
            target_group_id: mapping.target.target_group_id,
            target_group_name: mapping.target.target_group_name,
            target_link: mapping.target.target_link,
            sending_account_id: sendingAccountId,
            campaign_id: input.campaignId,
            template_key: mapping.target.canonical_cluster,
            message_text: renderInviteMessage({
                recipientName: member.name,
                recipientGender: member.gender,
                targetGroupName: mapping.target.target_group_name,
                targetLink: mapping.target.target_link,
                cluster: mapping.target.canonical_cluster,
            }),
            approval_status: "pending",
            risk_flags: riskFlags,
            reason: mapping.reason,
            created_at: input.nowIso,
            updated_at: input.nowIso,
        };

        candidates.push(candidate);
        generatedKeys.add(key);
        sourceGeneratedCounts.set(source.source_group_id, (sourceGeneratedCounts.get(source.source_group_id) ?? 0) + 1);
    }

    return { candidates, skipped };
}
