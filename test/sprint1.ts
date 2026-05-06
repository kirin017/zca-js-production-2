/**
 * Sprint 1 — Module A (Growth) + Account/Session validation
 *
 * Usage: bun run test/sprint1.ts
 *
 * Config: edit TEST_CONFIG below before running.
 * Destructive actions (sendFriendRequest, joinGroupLink, addUserToGroup) are
 * gated behind boolean flags — set them to true only when intentional.
 */

import path from "node:path";
import fs from "node:fs";
import { Zalo } from "../src/index.js";

// ─── Config ────────────────────────────────────────────────────────────────

const TEST_CONFIG = {
    // Phone number to test findUser (Vietnamese format, e.g. "0901234567")
    targetPhone: "0901234567",

    // Group invite link for getGroupLinkInfo and joinGroupLink tests
    targetGroupLink: "https://zalo.me/g/xxxxxx",

    // Gates for destructive actions — set true only when intentional
    sendFriendRequest: false,
    joinGroupLink: false,
    addUserToGroup: false,
    inviteUserToGroups: false,
};

// ─── Setup ─────────────────────────────────────────────────────────────────

const CREDENTIALS_PATH = path.resolve("./test/credentials.json");
if (!fs.existsSync(CREDENTIALS_PATH)) {
    console.error("❌ credentials.json not found at", CREDENTIALS_PATH);
    process.exit(1);
}

const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, "utf-8"));
const zalo = new Zalo({ selfListen: false, logging: false });

console.log("🔑 Logging in...");
const api = await zalo.login(credentials);
console.log("✅ Logged in\n");

// ─── Helpers ───────────────────────────────────────────────────────────────

let passed = 0, failed = 0, skipped = 0;

function ok(method: string, data: unknown) {
    passed++;
    const preview = JSON.stringify(data);
    console.log(`✅ ${method}: ${preview.substring(0, 120)}${preview.length > 120 ? "…" : ""}`);
}

function fail(method: string, err: unknown) {
    failed++;
    console.error(`❌ ${method}: ${err instanceof Error ? err.message : String(err)}`);
}

function skip(method: string, reason: string) {
    skipped++;
    console.log(`⏭️  ${method}: SKIPPED — ${reason}`);
}

// ─── Section 1: Account & Session ──────────────────────────────────────────

console.log("=== Account & Session ===\n");

let ownId = "";
try {
    ownId = await api.getOwnId() as string;
    ok("getOwnId", ownId);
} catch (e) { fail("getOwnId", e); }

try {
    ok("fetchAccountInfo", await api.fetchAccountInfo());
} catch (e) { fail("fetchAccountInfo", e); }

try {
    await api.getCookie();
    ok("getCookie", "(sensitive — OK)");
} catch (e) { fail("getCookie", e); }

try {
    await api.getContext();
    ok("getContext", "(sensitive — OK)");
} catch (e) { fail("getContext", e); }

try {
    ok("keepAlive", await api.keepAlive());
} catch (e) { fail("keepAlive", e); }

try {
    if (ownId) ok("getQR", await api.getQR(ownId));
    else skip("getQR", "ownId not resolved");
} catch (e) { fail("getQR", e); }

// ─── Section 2: Friends ────────────────────────────────────────────────────

console.log("\n=== Module A — Friends ===\n");

let firstFriendId = "";
try {
    const friends = await api.getAllFriends() as Array<{ userId?: string; id?: string }>;
    if (Array.isArray(friends) && friends.length) {
        firstFriendId = friends[0].userId || friends[0].id || "";
    }
    ok("getAllFriends", `${Array.isArray(friends) ? friends.length : "?"} friends`);
} catch (e) { fail("getAllFriends", e); }

try {
    if (TEST_CONFIG.targetPhone !== "0901234567") {
        ok("findUser", await api.findUser(TEST_CONFIG.targetPhone));
    } else {
        skip("findUser", "Set TEST_CONFIG.targetPhone to a real phone number");
    }
} catch (e) { fail("findUser", e); }

try {
    const uid = ownId || firstFriendId;
    if (uid) ok("getUserInfo", await api.getUserInfo(uid));
    else skip("getUserInfo", "No user ID available");
} catch (e) { fail("getUserInfo", e); }

try {
    ok("getSentFriendRequest", await api.getSentFriendRequest());
} catch (e) { fail("getSentFriendRequest", e); }

try {
    ok("getFriendRecommendations", await api.getFriendRecommendations());
} catch (e) { fail("getFriendRecommendations", e); }

// Destructive: sendFriendRequest
if (TEST_CONFIG.sendFriendRequest && firstFriendId) {
    try {
        ok("sendFriendRequest", await api.sendFriendRequest("Xin chào!", firstFriendId));
    } catch (e) { fail("sendFriendRequest", e); }
} else {
    skip("sendFriendRequest", "TEST_CONFIG.sendFriendRequest=false");
}

skip("acceptFriendRequest", "Requires a pending incoming friend request");

// ─── Section 3: Groups ─────────────────────────────────────────────────────

console.log("\n=== Module A — Groups ===\n");

let firstGroupId = "";
type GroupInfoMap = { gridInfoMap?: Record<string, unknown> };
try {
    const groups = await api.getAllGroups() as GroupInfoMap;
    const keys = Object.keys(groups?.gridInfoMap ?? {});
    if (keys.length) firstGroupId = keys[0];
    ok("getAllGroups", `${keys.length} groups`);
} catch (e) { fail("getAllGroups", e); }

try {
    if (firstGroupId) ok("getGroupInfo", await api.getGroupInfo(firstGroupId));
    else skip("getGroupInfo", "No groups found");
} catch (e) { fail("getGroupInfo", e); }

try {
    const uid = ownId || firstFriendId;
    if (uid) ok("getGroupMembersInfo", await api.getGroupMembersInfo(uid));
    else skip("getGroupMembersInfo", "No user ID available");
} catch (e) { fail("getGroupMembersInfo", e); }

try {
    if (TEST_CONFIG.targetGroupLink !== "https://zalo.me/g/xxxxxx") {
        ok("getGroupLinkInfo", await api.getGroupLinkInfo({ link: TEST_CONFIG.targetGroupLink }));
    } else {
        skip("getGroupLinkInfo", "Set TEST_CONFIG.targetGroupLink to a real Zalo group link");
    }
} catch (e) { fail("getGroupLinkInfo", e); }

// Destructive: joinGroupLink
if (TEST_CONFIG.joinGroupLink && TEST_CONFIG.targetGroupLink !== "https://zalo.me/g/xxxxxx") {
    try {
        ok("joinGroupLink", await api.joinGroupLink(TEST_CONFIG.targetGroupLink));
    } catch (e) { fail("joinGroupLink", e); }
} else {
    skip("joinGroupLink", "TEST_CONFIG.joinGroupLink=false");
}

// Destructive: addUserToGroup
if (TEST_CONFIG.addUserToGroup && firstFriendId && firstGroupId) {
    try {
        ok("addUserToGroup", await api.addUserToGroup(firstFriendId, firstGroupId));
    } catch (e) { fail("addUserToGroup", e); }
} else {
    skip("addUserToGroup", "TEST_CONFIG.addUserToGroup=false or missing IDs");
}

// Destructive: inviteUserToGroups
if (TEST_CONFIG.inviteUserToGroups && firstFriendId && firstGroupId) {
    try {
        ok("inviteUserToGroups", await api.inviteUserToGroups(firstFriendId, [firstGroupId]));
    } catch (e) { fail("inviteUserToGroups", e); }
} else {
    skip("inviteUserToGroups", "TEST_CONFIG.inviteUserToGroups=false or missing IDs");
}

// ─── Section 4: Read-only Sales/Support (P0 no-destructive) ────────────────

console.log("\n=== Module B read-only (no-destructive probes) ===\n");

try { ok("getAutoReplyList", await api.getAutoReplyList()); } catch (e) { fail("getAutoReplyList", e); }
try { ok("getQuickMessageList", await api.getQuickMessageList()); } catch (e) { fail("getQuickMessageList", e); }
try { ok("getLabels", await api.getLabels()); } catch (e) { fail("getLabels", e); }
try { ok("getCatalogList", await api.getCatalogList()); } catch (e) { fail("getCatalogList", e); }

// ─── Summary ───────────────────────────────────────────────────────────────

console.log(`\n${"─".repeat(60)}`);
console.log(`Sprint 1 results: ✅ ${passed} passed | ❌ ${failed} failed | ⏭️  ${skipped} skipped`);
if (failed > 0) console.log("Fix failures before marking Sprint 1 as deploy-ready.");
else if (skipped > 0) console.log("All tests passed. Set destructive flags in TEST_CONFIG to validate full coverage.");
console.log("─".repeat(60));

process.exit(failed > 0 ? 1 : 0);
