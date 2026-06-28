import assert from "node:assert/strict";

import { UI_HTML } from "../server/src/ui.ts";

function extractFunctionSource(source: string, name: string): string {
    const start = source.indexOf(`function ${name}(`);
    assert.notEqual(start, -1, `Missing ${name} in legacy UI script`);

    const openBrace = source.indexOf("{", start);
    assert.notEqual(openBrace, -1, `Missing body for ${name}`);

    let depth = 0;
    for (let index = openBrace; index < source.length; index += 1) {
        const char = source[index];
        if (char === "{") depth += 1;
        if (char === "}") depth -= 1;
        if (depth === 0) return source.slice(start, index + 1);
    }

    throw new Error(`Could not parse ${name}`);
}

const helperBundle = [
    "chatThreadLooksLikeOpaqueId",
    "chatHumanThreadLabel",
    "chatThreadLabel",
].map((name) => extractFunctionSource(UI_HTML, name)).join("\n");

const helpers = new Function(`${helperBundle}\nreturn { chatThreadLabel, chatHumanThreadLabel, chatThreadLooksLikeOpaqueId };`)() as {
    chatThreadLabel: (item: Record<string, unknown>) => string;
    chatHumanThreadLabel: (value?: unknown, threadId?: unknown) => string;
    chatThreadLooksLikeOpaqueId: (value?: unknown) => boolean;
};

assert.equal(helpers.chatThreadLooksLikeOpaqueId("123456789012345678"), true);
assert.equal(helpers.chatThreadLooksLikeOpaqueId("Khach A"), false);
assert.equal(
    helpers.chatThreadLabel({
        thread_id: "123456789012345678",
        thread_label: "123456789012345678",
        latest_message: {},
    }),
    "Chưa rõ tên · UID 123456789012345678",
);
assert.equal(
    helpers.chatThreadLabel({
        thread_id: "123456789012345678",
        thread_label: "Khach Da Resolve",
        latest_message: {},
    }),
    "Khach Da Resolve",
);
assert.equal(
    helpers.chatThreadLabel({
        thread_id: "123456789012345678",
        latest_message: { sender_name: "Nguoi Gui" },
    }),
    "Nguoi Gui",
);

const resolveSource = extractFunctionSource(UI_HTML, "resolveChatThreadIdentities");
const targetBuilderSource = extractFunctionSource(UI_HTML, "buildChatThreadIdentityTargets");
assert.match(resolveSource, /thread-identities\/resolve/);
assert.match(resolveSource, /method:\s*'POST'/);
assert.match(resolveSource, /refreshChatInbox/);
assert.match(targetBuilderSource, /chatInboxConversations/);
assert.match(targetBuilderSource, /threadId/);
assert.match(targetBuilderSource, /threadType/);

assert.match(UI_HTML, /id="chatResolveThreadNamesBtn"/);
assert.match(UI_HTML, /Cập nhật tên hội thoại/);

console.log("legacy UI thread identity checks passed");
