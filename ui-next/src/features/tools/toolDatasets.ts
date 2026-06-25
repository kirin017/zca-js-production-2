const TOOLS_DATASETS_KEY = "zca_ui_next_tools_datasets_v1";
const TOOLS_DATASET_LIMIT = 20;
const TOOLS_DATASET_ROW_LIMIT = 500;
const TOOLS_DATASET_COLUMN_LIMIT = 30;

export type ToolDatasetCell = string | number | boolean | null;

export type ToolDatasetRow = Record<string, ToolDatasetCell>;

export type ToolDataset = {
    id: string;
    accountId: string;
    accountLabel: string;
    method: string;
    title: string;
    createdAt: string;
    columns: string[];
    rows: ToolDatasetRow[];
};

export type DatasetTableData = {
    columns: string[];
    rows: ToolDatasetRow[];
};

function safeJson(value: unknown) {
    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizeDatasetCell(value: unknown): ToolDatasetCell {
    if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return value;
    }
    if (value === undefined) return null;
    return safeJson(value);
}

function decodeToolPayload(value: unknown): unknown {
    if (typeof value === "string") {
        try {
            return JSON.parse(value);
        } catch {
            return value;
        }
    }

    if (Array.isArray(value) && value.length === 1 && isRecord(value[0]) && value[0].type === "text") {
        const text = value[0].text;
        if (typeof text === "string") return decodeToolPayload(text);
    }

    if (Array.isArray(value) && value.every((item) => isRecord(item) && item.type === "text")) {
        return value
            .map((item) => (typeof item.text === "string" ? item.text : ""))
            .filter(Boolean)
            .join("\n");
    }

    return value;
}

export function buildDatasetRows(value: unknown): DatasetTableData | undefined {
    const decoded = decodeToolPayload(value);
    const sourceRows = Array.isArray(decoded)
        ? decoded.filter(isRecord)
        : isRecord(decoded)
          ? Object.values(decoded).find((item): item is Record<string, unknown>[] => Array.isArray(item) && item.some(isRecord)) ??
            [decoded]
          : [];

    const rows = sourceRows.slice(0, TOOLS_DATASET_ROW_LIMIT).map((sourceRow) =>
        Object.entries(sourceRow).reduce<ToolDatasetRow>((row, [key, cell]) => {
            row[key] = normalizeDatasetCell(cell);
            return row;
        }, {}),
    );
    const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))].slice(0, TOOLS_DATASET_COLUMN_LIMIT);

    if (!rows.length || !columns.length) return undefined;
    return { columns, rows };
}

function makeDatasetId() {
    return `tool-dataset-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isDatasetRow(value: unknown): value is ToolDatasetRow {
    if (!isRecord(value)) return false;
    return Object.values(value).every(
        (cell) => cell === null || ["string", "number", "boolean"].includes(typeof cell),
    );
}

function isStoredDataset(value: unknown): value is ToolDataset {
    if (!isRecord(value)) return false;
    return (
        typeof value.id === "string" &&
        typeof value.accountId === "string" &&
        typeof value.accountLabel === "string" &&
        typeof value.method === "string" &&
        typeof value.title === "string" &&
        typeof value.createdAt === "string" &&
        Array.isArray(value.columns) &&
        value.columns.every((column) => typeof column === "string") &&
        Array.isArray(value.rows) &&
        value.rows.every(isDatasetRow)
    );
}

function loadStoredDatasets() {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(TOOLS_DATASETS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed) ? parsed.filter(isStoredDataset).slice(0, TOOLS_DATASET_LIMIT) : [];
    } catch {
        return [];
    }
}

export function makeToolDataset(input: {
    accountId: string;
    accountLabel: string;
    method: string;
    response: unknown;
    title?: string;
}): ToolDataset | undefined {
    const table = buildDatasetRows(input.response);
    if (!table) return undefined;
    return {
        id: makeDatasetId(),
        accountId: input.accountId,
        accountLabel: input.accountLabel,
        method: input.method,
        title: input.title ?? input.method,
        createdAt: new Date().toISOString(),
        columns: table.columns,
        rows: table.rows,
    };
}

export function appendStoredToolDataset(dataset: ToolDataset) {
    if (typeof window === "undefined") return [];
    const next = [dataset, ...loadStoredDatasets()].slice(0, TOOLS_DATASET_LIMIT);
    try {
        window.localStorage.setItem(TOOLS_DATASETS_KEY, JSON.stringify(next));
    } catch {
        // localStorage may be unavailable in restricted browser contexts.
    }
    return next;
}
