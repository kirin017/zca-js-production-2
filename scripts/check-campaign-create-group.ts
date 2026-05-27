import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const uiSource = readFileSync(join(__dirname, "..", "server", "src", "ui.ts"), "utf-8");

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
${extractFunction("parsePhase1CreateGroupManualIds")}
${extractFunction("getPhase1CreateGroupResolvedLeadIds")}
${extractFunction("buildPhase1CreateGroupMembers")}
return {
    parsePhase1CreateGroupManualIds,
    getPhase1CreateGroupResolvedLeadIds,
    buildPhase1CreateGroupMembers,
};
`)() as {
    parsePhase1CreateGroupManualIds: (text: unknown) => string[];
    getPhase1CreateGroupResolvedLeadIds: (leads: unknown) => string[];
    buildPhase1CreateGroupMembers: (selectedIds: unknown, manualText: unknown) => string[];
};

assert.deepEqual(
    helpers.parsePhase1CreateGroupManualIds(" 111\n222,333; 444\t555  "),
    ["111", "222", "333", "444", "555"],
    "manual ID parser should split common separators",
);

assert.deepEqual(
    helpers.getPhase1CreateGroupResolvedLeadIds([
        { zalo_uid: "lead-1", phone: "0901" },
        { zalo_uid: "", phone: "0902" },
        { phone: "0903" },
        { zalo_uid: " lead-2 " },
        null,
    ]),
    ["lead-1", "lead-2"],
    "resolved lead helper should ignore unresolved leads and blanks",
);

assert.deepEqual(
    helpers.buildPhase1CreateGroupMembers(
        ["lead-1", "lead-2", "lead-1", "", null],
        "manual-1, lead-2; manual-2\nmanual-1",
    ),
    ["lead-1", "lead-2", "manual-1", "manual-2"],
    "member builder should merge and deduplicate while preserving first-seen order",
);

assert.deepEqual(
    helpers.buildPhase1CreateGroupMembers([], " , ; \n "),
    [],
    "member builder should ignore blank manual entries",
);

console.log("campaign create group checks passed");
