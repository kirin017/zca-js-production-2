import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const uiSource = readFileSync(join(__dirname, "..", "server", "src", "ui.ts"), "utf-8");
const routeSource = readFileSync(join(__dirname, "..", "server", "src", "routes", "zalo-phase1.ts"), "utf-8");

function extractFunction(name: string): string {
    const marker = `function ${name}`;
    const start = uiSource.indexOf(marker);
    assert.notEqual(start, -1, `${name} is missing from server/src/ui.ts`);

    const braceStart = uiSource.indexOf("{", start);
    assert.notEqual(braceStart, -1, `${name} has no function body`);

    let depth = 0;
    for (let index = braceStart; index < uiSource.length; index += 1) {
        const char = uiSource[index];
        if (char === "{") depth += 1;
        if (char === "}") depth -= 1;
        if (depth === 0) {
            return uiSource
                .slice(start, index + 1)
                .replace(/\\\\n/g, "\\n")
                .replace(/\\\\t/g, "\\t");
        }
    }

    throw new Error(`${name} has an unterminated function body`);
}

const helpers = Function(`
${extractFunction("parsePhase1InviteManualUids")}
${extractFunction("buildPhase1InviteGroupUids")}
return {
    parsePhase1InviteManualUids,
    buildPhase1InviteGroupUids,
};
`)() as {
    parsePhase1InviteManualUids: (text: unknown) => string[];
    buildPhase1InviteGroupUids: (sourceMembers: unknown, sourceGroupId: unknown, manualText: unknown) => string[];
};

assert.deepEqual(
    helpers.parsePhase1InviteManualUids(" 111\n222,333; 444\t555  "),
    ["111", "222", "333", "444", "555"],
    "manual UID parser should split common separators",
);

assert.deepEqual(
    helpers.buildPhase1InviteGroupUids(
        [
            { group_id: "group-a", zalo_uid: "member-1" },
            { group_id: "group-a", zalo_uid: "member-2" },
            { group_id: "group-b", zalo_uid: "member-3" },
            { group_id: "group-a", zalo_uid: " " },
            { group_id: "group-a" },
            null,
        ],
        "group-a",
        "manual-1, member-2; manual-2\nmanual-1",
    ),
    ["member-1", "member-2", "manual-1", "manual-2"],
    "UID builder should filter source group members and deduplicate manual UIDs",
);

assert.deepEqual(
    helpers.buildPhase1InviteGroupUids(
        [
            { group_id: "group-a", zalo_uid: "member-1" },
            { group_id: "group-b", zalo_uid: "member-2" },
        ],
        "",
        "manual-1 manual-2",
    ),
    ["manual-1", "manual-2"],
    "UID builder should use only manual UIDs when source group is blank",
);

assert.match(routeSource, /app\.post\("\/group-invites\/batch"/, "group invite batch route is missing");
assert.match(routeSource, /app\.get\("\/group-invites\/stats"/, "group invite stats route is missing");
assert.match(routeSource, /function buildGroupInviteStats/, "group invite stats builder is missing");
assert.match(routeSource, /type:\s*"invite_group"/, "route should create invite_group queue actions");
assert.match(routeSource, /dry_run|dryRun/, "route should support dry-run preview");
assert.match(routeSource, /executeActionsSequentialWithDelay/, "route should execute queued invites sequentially with delay");
assert.match(routeSource, /retry\|rate\|too many\|spam\|limit\|quota/i, "quota errors should stop delayed execution");
assert.match(uiSource, /phase1InviteStatsCards/, "invite dashboard KPI cards are missing");
assert.match(uiSource, /phase1InviteRecentTbody/, "invite dashboard recent table is missing");
assert.match(uiSource, /function refreshPhase1GroupInviteStats/, "invite dashboard refresh helper is missing");
assert.match(uiSource, /function renderPhase1GroupInviteDashboard/, "invite dashboard renderer is missing");

console.log("campaign group invite checks passed");
