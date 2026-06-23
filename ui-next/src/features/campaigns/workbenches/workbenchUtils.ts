import type { ActionQueueItem, InviteSourceGroup } from "../campaignTypes";

export function filterSourceGroups(
    groups: InviteSourceGroup[],
    filters: { search?: string; status?: string; priority?: string },
) {
    const search = filters.search?.trim().toLowerCase();
    return groups.filter((group) => {
        if (filters.status && group.status !== filters.status) return false;
        if (filters.priority && group.priority !== filters.priority) return false;
        if (!search) return true;
        return [
            group.source_group_id,
            group.source_group_name,
            group.source_group_link,
            group.canonical_cluster,
            group.source_account,
            group.owner_account,
        ].some((value) => String(value ?? "").toLowerCase().includes(search));
    });
}

export function unresolvedTemplateTokens(message: string): string[] {
    const matches = message.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g);
    return Array.from(new Set(Array.from(matches, (match) => match[1].trim()).filter(Boolean)));
}

export function hasUnsafeZaloLink(value: string): boolean {
    const trimmed = value.trim();
    if (!trimmed) return false;
    try {
        const url = new URL(trimmed);
        return url.protocol !== "https:" || !["zalo.me", "www.zalo.me"].includes(url.hostname);
    } catch {
        return true;
    }
}

export function filterQueueItems(
    items: ActionQueueItem[],
    filters: { status?: string; accountId?: string; campaignId?: string; type?: string; search?: string },
) {
    const campaign = filters.campaignId?.trim().toLowerCase();
    const search = filters.search?.trim().toLowerCase();
    return items.filter((item) => {
        if (filters.status && item.status !== filters.status) return false;
        if (filters.accountId && item.account_id !== filters.accountId) return false;
        if (filters.type && item.type !== filters.type) return false;
        if (campaign && !String(item.campaign_id ?? "").toLowerCase().includes(campaign)) return false;
        if (search) {
            const haystack = [
                item.action_id,
                item.type,
                item.status,
                item.account_id,
                item.target_type,
                item.target_id,
                item.campaign_id,
                item.template_id,
                item.reason,
                item.error,
                item.payload ? JSON.stringify(item.payload) : "",
            ]
                .map((value) => String(value ?? "").toLowerCase())
                .join(" ");
            if (!haystack.includes(search)) return false;
        }
        return true;
    });
}
