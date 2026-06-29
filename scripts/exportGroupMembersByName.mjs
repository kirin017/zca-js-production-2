import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const dataFile = process.argv[2] ?? "data.txt";
const outputDir = process.argv[3] ?? join("exports", "group-members-by-name");
const storeFile = process.argv[4] ?? join("server", "data", "store.sqlite");

function csvEscape(value) {
    const text = value === undefined || value === null ? "" : String(value);
    return `"${text.replace(/"/g, '""')}"`;
}

function rowsToCsv(rows) {
    if (!rows.length) return "";
    const columns = Object.keys(rows[0]);
    return [
        columns.map(csvEscape).join(","),
        ...rows.map((row) => columns.map((column) => csvEscape(row[column])).join(",")),
    ].join("\n");
}

function normalizeLink(link) {
    return String(link ?? "").trim().replace(/\/+$/, "");
}

const mojibakePattern = /[\u0080-\u009f]|Ã|Ä|Â|Æ|â|ð|ï|áº|á»/g;

function mojibakeScore(value) {
    return (String(value).match(mojibakePattern) ?? []).length;
}

function replacementScore(value) {
    return (String(value).match(/\uFFFD/g) ?? []).length;
}

function repairMojibake(value) {
    if (typeof value !== "string" || !value) return value ?? "";

    let current = value;
    for (let attempt = 0; attempt < 2; attempt += 1) {
        if (!mojibakePattern.test(current)) break;
        mojibakePattern.lastIndex = 0;

        const fixed = Buffer.from(current, "latin1").toString("utf8");
        if (!fixed || fixed === current) break;
        if (replacementScore(fixed) > replacementScore(current)) break;
        if (mojibakeScore(fixed) > mojibakeScore(current)) break;
        current = fixed;
    }

    return current;
}

function sanitizeFileName(name) {
    const sanitized = repairMojibake(name)
        .normalize("NFC")
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[. ]+$/g, "");

    return (sanitized || "group").slice(0, 150).trim();
}

function uniqueFileName(baseName, usedNames) {
    let fileName = `${baseName}.csv`;
    let index = 2;
    while (usedNames.has(fileName.toLowerCase())) {
        fileName = `${baseName} (${index}).csv`;
        index += 1;
    }
    usedNames.add(fileName.toLowerCase());
    return fileName;
}

function readInputLinks(path) {
    return readFileSync(path, "utf8")
        .split(/\r?\n/)
        .map(normalizeLink)
        .filter(Boolean);
}

async function readStore(path) {
    if (path.endsWith(".sqlite")) {
        const { DatabaseSync } = await import("node:sqlite");
        const db = new DatabaseSync(path);
        try {
            const rows = db.prepare(`
                SELECT collection, value_json
                FROM store_collections
                ORDER BY collection
            `).all();
            if (!rows.length) throw new Error(`SQLite store has no store_collections rows: ${path}`);
            return Object.fromEntries(rows.map((row) => [row.collection, JSON.parse(row.value_json)]));
        } finally {
            db.close();
        }
    }

    return JSON.parse(readFileSync(path, "utf8"));
}

const storePath = resolve(storeFile);
const dataPath = resolve(dataFile);
const outPath = resolve(outputDir);

if (!existsSync(dataPath)) {
    throw new Error(`Input link file not found: ${dataPath}`);
}

if (!existsSync(storePath)) {
    throw new Error(`Store file not found: ${storePath}`);
}

const store = await readStore(storePath);
const candidates = Array.isArray(store.groupCandidates) ? store.groupCandidates : [];
const members = Array.isArray(store.groupMembers) ? store.groupMembers : [];
const links = [...new Set(readInputLinks(dataPath))];

const candidateByLink = new Map(candidates.map((candidate) => [normalizeLink(candidate.group_link), candidate]));
const usedFileNames = new Set();
const summaryRows = [];

mkdirSync(outPath, { recursive: true });

for (const link of links) {
    const candidate = candidateByLink.get(link);
    const groupId = candidate?.group_id ?? "";
    const groupName = repairMojibake(candidate?.name ?? groupId ?? link);

    if (!candidate || !groupId) {
        summaryRows.push({
            group_link: link,
            group_id: groupId,
            group_name: groupName,
            members: 0,
            file: "",
            status: "missing_group",
        });
        continue;
    }

    const groupMembers = members.filter((member) => member.group_id === groupId);
    const fileName = uniqueFileName(sanitizeFileName(groupName), usedFileNames);
    const filePath = join(outPath, fileName);
    const rows = groupMembers.map((member) => ({
        group_link: link,
        group_id: member.group_id,
        group_name: groupName,
        zalo_uid: member.zalo_uid,
        name: repairMojibake(member.name ?? ""),
        source_id: member.source_id ?? "",
        stage: member.stage ?? "",
        tags: Array.isArray(member.tags) ? member.tags.join("|") : "",
        created_at: member.created_at ?? "",
        updated_at: member.updated_at ?? "",
    }));

    writeFileSync(filePath, `\uFEFF${rowsToCsv(rows)}\n`, "utf8");
    summaryRows.push({
        group_link: link,
        group_id: groupId,
        group_name: groupName,
        members: rows.length,
        file: filePath,
        status: "exported",
    });
}

writeFileSync(join(outPath, "_summary.csv"), `\uFEFF${rowsToCsv(summaryRows)}\n`, "utf8");

const totalMembers = summaryRows.reduce((total, row) => total + Number(row.members || 0), 0);
console.log(JSON.stringify({
    links: links.length,
    groups_exported: summaryRows.filter((row) => row.status === "exported").length,
    total_members: totalMembers,
    output_dir: outPath,
}, null, 2));
