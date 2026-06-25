import type { ActionQueueItem, InviteSourceGroup } from "../campaignTypes";

export const CUSTOMER_STAGE_OPTIONS = [
    "new_lead",
    "engaged",
    "sales_ready",
    "ordered",
    "paid",
    "cskh",
    "repeat",
    "lost",
    "opt_out",
];

function csvEscape(value: unknown) {
    const text = value === null || value === undefined
        ? ""
        : typeof value === "object"
            ? JSON.stringify(value)
            : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, "\"\"")}"` : text;
}

export function rowsToCsv<T extends object>(rows: T[]) {
    if (!rows.length) return "";
    const headers = Object.keys(rows[0] as Record<string, unknown>);
    return [
        headers.join(","),
        ...rows.map((row) => {
            const record = row as Record<string, unknown>;
            return headers.map((header) => csvEscape(record[header])).join(",");
        }),
    ].join("\n");
}

export function csvDataHref<T extends object>(rows: T[]) {
    return `data:text/csv;charset=utf-8,${encodeURIComponent(rowsToCsv(rows))}`;
}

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
            group.source_link,
            group.canonical_cluster,
            group.source_account,
            group.owner_account,
        ].some((value) => String(value ?? "").toLowerCase().includes(search));
    });
}

export function normalizeTemplateVariableKey(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
}

export function templateVariableLookup(variables: Record<string, string> | undefined, key: string) {
    if (!variables) return undefined;
    if (Object.prototype.hasOwnProperty.call(variables, key)) return variables[key];
    const normalizedKey = normalizeTemplateVariableKey(key);
    if (!normalizedKey) return undefined;
    for (const [variableKey, value] of Object.entries(variables)) {
        if (normalizeTemplateVariableKey(variableKey) === normalizedKey) return value;
    }
    return undefined;
}

export function unresolvedTemplateTokens(message: string, variables?: Record<string, string>): string[] {
    const matches = message.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g);
    const tokens = Array.from(new Set(Array.from(matches, (match) => match[1].trim()).filter(Boolean)));
    if (!variables) return tokens;
    return tokens.filter((token) => templateVariableLookup(variables, token) === undefined);
}

export type TemplateRowsParseResult = {
    headers: string[];
    rows: Record<string, string>[];
    error?: string;
};

function parseDelimitedTemplateRows(raw: string): TemplateRowsParseResult {
    const firstLine = raw.split(/\r?\n/).find((line) => line.trim()) ?? "";
    const delimiter = (firstLine.match(/\t/g) ?? []).length > (firstLine.match(/,/g) ?? []).length ? "\t" : ",";
    const table: string[][] = [];
    let row: string[] = [];
    let cell = "";
    let inQuotes = false;

    for (let index = 0; index < raw.length; index += 1) {
        const char = raw[index];
        const next = raw[index + 1];
        if (char === "\"") {
            if (inQuotes && next === "\"") {
                cell += "\"";
                index += 1;
            } else {
                inQuotes = !inQuotes;
            }
            continue;
        }
        if (!inQuotes && char === delimiter) {
            row.push(cell);
            cell = "";
            continue;
        }
        if (!inQuotes && (char === "\n" || char === "\r")) {
            if (char === "\r" && next === "\n") index += 1;
            row.push(cell);
            if (row.some((value) => value.trim())) table.push(row);
            row = [];
            cell = "";
            continue;
        }
        cell += char;
    }

    row.push(cell);
    if (row.some((value) => value.trim())) table.push(row);
    if (!table.length) return { headers: [], rows: [] };

    const headerIndex = table.slice(0, Math.min(table.length, 10)).reduce((bestIndex, currentRow, currentIndex, rows) => {
        const currentCount = currentRow.filter((value) => value.trim()).length;
        const bestCount = (rows[bestIndex] ?? []).filter((value) => value.trim()).length;
        return currentCount > bestCount ? currentIndex : bestIndex;
    }, 0);
    const headers = (table[headerIndex] ?? []).map((value, index) => value.trim() || `column_${index + 1}`);
    const rows = table.slice(headerIndex + 1)
        .map((values) => {
            const record: Record<string, string> = {};
            headers.forEach((header, index) => {
                record[header] = String(values[index] ?? "").trim();
            });
            return record;
        })
        .filter((record) => Object.values(record).some((value) => value.trim()));

    return { headers, rows };
}

export function parseTemplateRowsText(text: string): TemplateRowsParseResult {
    const raw = text.replace(/^\uFEFF/, "");
    if (!raw.trim()) return { headers: [], rows: [] };
    const trimmed = raw.trim();
    try {
        if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
            const parsed = JSON.parse(trimmed) as unknown;
            const rowsValue = Array.isArray(parsed)
                ? parsed
                : parsed && typeof parsed === "object" && Array.isArray((parsed as { rows?: unknown }).rows)
                    ? (parsed as { rows: unknown[] }).rows
                    : [];
            const rows = rowsValue
                .filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === "object" && !Array.isArray(row))
                .map((row) => {
                    const record: Record<string, string> = {};
                    Object.entries(row).forEach(([key, value]) => {
                        record[key] = value === undefined || value === null ? "" : String(value).trim();
                    });
                    return record;
                })
                .filter((row) => Object.values(row).some((value) => value.trim()));
            const parsedHeaders = parsed && typeof parsed === "object" && Array.isArray((parsed as { headers?: unknown }).headers)
                ? (parsed as { headers: unknown[] }).headers.map((header) => String(header))
                : [];
            const headers = parsedHeaders.length
                ? parsedHeaders
                : Array.from(rows.reduce((set, row) => {
                    Object.keys(row).forEach((key) => set.add(key));
                    return set;
                }, new Set<string>()));
            return { headers, rows };
        }
        return parseDelimitedTemplateRows(trimmed);
    } catch (error) {
        return { headers: [], rows: [], error: error instanceof Error ? error.message : String(error) };
    }
}

export function findTemplateRowForGroup(
    group: { groupId: string; groupName?: string },
    rows: Record<string, string>[],
    matchColumn?: string,
) {
    const groupNames = [group.groupName, group.groupId].map((value) => normalizeTemplateVariableKey(value ?? "")).filter(Boolean);
    const idKeys = ["group_id", "groupId", "source_group_id", "sourceGroupId", "target_group_id", "targetGroupId", "id"];
    const nameKeys = [
        matchColumn,
        "Nhóm Zalo final",
        "Nhom Zalo final",
        "source_group_name",
        "target_group_name",
        "group_name",
        "name",
        "Tên nhóm",
    ].filter((key): key is string => Boolean(key?.trim()));

    return rows.find((row) => {
        const idMatch = idKeys.some((key) => String(templateVariableLookup(row, key) ?? "").trim() === group.groupId);
        if (idMatch) return true;
        return nameKeys.some((key) => {
            const value = templateVariableLookup(row, key);
            return Boolean(value && groupNames.includes(normalizeTemplateVariableKey(value)));
        });
    });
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
        if (filters.status === "issues") {
            if (item.status !== "failed" && item.status !== "blocked") return false;
        } else if (filters.status && item.status !== filters.status) {
            return false;
        }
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
