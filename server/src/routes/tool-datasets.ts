import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { Hono } from "hono";
import { readStoreDocumentFromSqlite, writeStoreDocumentToSqlite } from "../store-db.ts";
import { getDataDir } from "../store.ts";

type ToolDatasetCell = string | number | boolean | null;
type ToolDatasetRow = Record<string, ToolDatasetCell>;

type SharedToolDataset = {
    id: string;
    accountId: string;
    accountLabel: string;
    method: string;
    title: string;
    createdAt: string;
    publishedAt: string;
    updatedAt?: string;
    columns: string[];
    rows: ToolDatasetRow[];
};

const DATASETS_FILE = join(getDataDir(), "ui-tool-datasets.json");
const DATASET_LIMIT = 100;
const ROW_LIMIT = 500;
const COLUMN_LIMIT = 30;

const app = new Hono();

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isDatasetCell(value: unknown): value is ToolDatasetCell {
    return value === null || ["string", "number", "boolean"].includes(typeof value);
}

function normalizeDatasets(value: unknown): SharedToolDataset[] {
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is SharedToolDataset => {
        if (!isRecord(item)) return false;
        return (
            typeof item.id === "string" &&
            typeof item.accountId === "string" &&
            typeof item.accountLabel === "string" &&
            typeof item.method === "string" &&
            typeof item.title === "string" &&
            typeof item.createdAt === "string" &&
            typeof item.publishedAt === "string" &&
            (item.updatedAt === undefined || typeof item.updatedAt === "string") &&
            Array.isArray(item.columns) &&
            item.columns.every((column) => typeof column === "string") &&
            Array.isArray(item.rows) &&
            item.rows.every((row) => isRecord(row) && Object.values(row).every(isDatasetCell))
        );
    });
}

function loadDatasets() {
    return readStoreDocumentFromSqlite<SharedToolDataset[]>(
        "toolDatasets",
        [],
        DATASETS_FILE,
        normalizeDatasets,
    );
}

function saveDatasets(datasets: SharedToolDataset[]) {
    writeStoreDocumentToSqlite("toolDatasets", datasets.slice(0, DATASET_LIMIT));
}

function normalizeIncomingDataset(value: unknown): Omit<SharedToolDataset, "id" | "publishedAt"> | undefined {
    if (!isRecord(value)) return undefined;
    const columns = Array.isArray(value.columns)
        ? value.columns.filter((column): column is string => typeof column === "string").slice(0, COLUMN_LIMIT)
        : [];
    const sourceRows = Array.isArray(value.rows) ? value.rows.filter(isRecord).slice(0, ROW_LIMIT) : [];
    const rows = sourceRows.map((row) =>
        Object.fromEntries(
            Object.entries(row)
                .filter((entry): entry is [string, ToolDatasetCell] => isDatasetCell(entry[1]))
                .slice(0, COLUMN_LIMIT),
        ),
    );

    if (!columns.length || !rows.length) return undefined;
    if (!["accountId", "accountLabel", "method", "title", "createdAt"].every((key) => typeof value[key] === "string")) {
        return undefined;
    }

    return {
        accountId: value.accountId,
        accountLabel: value.accountLabel,
        method: value.method,
        title: value.title,
        createdAt: value.createdAt,
        columns,
        rows,
    };
}

type PatchSharedToolDataset = Partial<Pick<SharedToolDataset, "title" | "columns" | "rows">>;

function normalizeDatasetColumns(value: unknown) {
    if (!Array.isArray(value)) return undefined;

    const columns = value
        .filter((column): column is string => typeof column === "string")
        .map((column) => column.trim())
        .filter(Boolean)
        .slice(0, COLUMN_LIMIT);

    return columns.length && new Set(columns).size === columns.length ? columns : undefined;
}

function normalizeDatasetRows(value: unknown) {
    const sourceRows = Array.isArray(value) ? value.filter(isRecord).slice(0, ROW_LIMIT) : [];
    const rows = sourceRows.map((row) =>
        Object.fromEntries(
            Object.entries(row)
                .filter((entry): entry is [string, ToolDatasetCell] => isDatasetCell(entry[1]))
                .slice(0, COLUMN_LIMIT),
        ),
    );

    return rows.length ? rows : undefined;
}

function normalizePatchDataset(value: unknown): PatchSharedToolDataset | undefined {
    if (!isRecord(value)) return undefined;
    const patch: PatchSharedToolDataset = {};

    if ("title" in value) {
        if (typeof value.title !== "string") return undefined;
        const title = value.title.trim();
        if (!title) return undefined;
        patch.title = title;
    }

    if ("rows" in value) {
        const rows = normalizeDatasetRows(value.rows);
        if (!rows) return undefined;
        patch.rows = rows;
    }

    if ("columns" in value) {
        const columns = normalizeDatasetColumns(value.columns);
        if (!columns) return undefined;
        patch.columns = columns;
    }

    return Object.keys(patch).length ? patch : undefined;
}

app.get("/", (c) => c.json({ ok: true, data: loadDatasets() }));

app.post("/", async (c) => {
    let body: unknown;
    try {
        body = await c.req.json();
    } catch {
        return c.json({ ok: false, error: "Invalid JSON" }, 400);
    }

    const incoming = normalizeIncomingDataset(body);
    if (!incoming) {
        return c.json({ ok: false, error: "Dataset must include title, columns, and rows" }, 400);
    }

    const dataset: SharedToolDataset = {
        ...incoming,
        id: `shared-tool-dataset-${Date.now()}-${randomUUID()}`,
        publishedAt: new Date().toISOString(),
    };
    saveDatasets([dataset, ...loadDatasets()]);
    return c.json({ ok: true, data: dataset });
});

app.patch("/:id", async (c) => {
    let body: unknown;
    try {
        body = await c.req.json();
    } catch {
        return c.json({ ok: false, error: "Invalid JSON" }, 400);
    }

    const patch = normalizePatchDataset(body);
    if (!patch) {
        return c.json({ ok: false, error: "Dataset title, columns, or rows are required" }, 400);
    }

    const id = c.req.param("id");
    const datasets = loadDatasets();
    const index = datasets.findIndex((dataset) => dataset.id === id);

    if (index === -1) {
        return c.json({ ok: false, error: "Dataset not found" }, 404);
    }

    const columns = patch.columns ?? datasets[index].columns;
    const rows = patch.rows ?? datasets[index].rows;
    const dataset: SharedToolDataset = {
        ...datasets[index],
        ...(patch.title ? { title: patch.title } : {}),
        ...(patch.columns ? { columns } : {}),
        ...(patch.columns || patch.rows
            ? { rows: rows.map((row) => Object.fromEntries(columns.map((column) => [column, row[column] ?? null]))) }
            : {}),
        updatedAt: new Date().toISOString(),
    };
    const nextDatasets = [...datasets];
    nextDatasets[index] = dataset;
    saveDatasets(nextDatasets);
    return c.json({ ok: true, data: dataset });
});

app.delete("/:id", (c) => {
    const id = c.req.param("id");
    const datasets = loadDatasets();
    const nextDatasets = datasets.filter((dataset) => dataset.id !== id);

    if (nextDatasets.length === datasets.length) {
        return c.json({ ok: false, error: "Dataset not found" }, 404);
    }

    saveDatasets(nextDatasets);
    return c.json({ ok: true, data: { id, deleted: true } });
});

export default app;
