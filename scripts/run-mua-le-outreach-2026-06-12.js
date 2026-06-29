import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const BASE_URL = "http://localhost:3324";
const STORE_PATH = process.env.STORE_PATH || path.join(__dirname, "..", "server", "data", "store.sqlite");
const IMAGE_PATH = path.join(__dirname, "..", "mualerenhumuabuon.png");
const LOG_PATH = path.join(
    __dirname,
    "..",
    "outputs",
    "zalo-growth-master-2026-06-07",
    "mua_le_outreach_with_image_2026_06_12.jsonl",
);

const TARGET = {
    key: "tg_jyd7asx8c7yi0hhhpoog",
    link: "https://zalo.me/g/jyd7asx8c7yi0hhhpoog",
    name: "MUA LE RE NHU MUA BUON",
};

const ACCOUNTS = [
    {
        id: "618357667163361711",
        label: "Mai Linh",
        primaryGroups: ["2698441238118406729", "5739597789597279644"],
        scanLinks: [],
    },
    {
        id: "624966376155500335",
        label: "Huyen My",
        primaryGroups: ["6973265707548855621", "2079676687330618207"],
        scanLinks: ["https://zalo.me/g/cfvkup215"],
    },
    {
        id: "640447144222989359",
        label: "Huyen Linh",
        primaryGroups: ["195582849943552890"],
        scanLinks: [],
    },
    {
        id: "638758290572055343",
        label: "Huyen Anh",
        primaryGroups: ["7980252380805404493"],
        scanLinks: [
            "https://zalo.me/g/ahhgxa989",
            "https://zalo.me/g/iswcau970",
            "https://zalo.me/g/qjdhrd572",
            "https://zalo.me/g/cssaxnjzlja9fbsf2jaa",
            "https://zalo.me/g/obkgff090",
            "https://zalo.me/g/xyekzi568",
        ],
    },
    {
        id: "619188721814833327",
        label: "Chau Nguyen",
        primaryGroups: ["5769145638226810664", "1330928780515867968"],
        scanLinks: [
            "https://zalo.me/g/kknfkj900",
            "https://zalo.me/g/vmezaq063",
            "https://zalo.me/g/esrzop511",
        ],
    },
];

const KPI = Number(process.env.KPI || 10);
const DAILY_LIMIT = 50;
const DELAY_MS = 15000;
const JITTER_MS = 5000;
const CAMPAIGN_ID = process.env.CAMPAIGN_ID || "mua_le_image_2026_06_12";
const QUEUE_SOURCE = process.env.QUEUE_SOURCE || `safe_${CAMPAIGN_ID}_gender_checked_nodup`;
const EXTRA_SCAN_LINKS_BY_ACCOUNT = parseExtraScanLinksByAccount(process.env.EXTRA_SCAN_LINKS_BY_ACCOUNT);
const ACCOUNT_IDS = new Set(
    String(process.env.ACCOUNT_IDS || "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
);
const DISABLE_DEFAULT_SCAN_LINKS = process.env.DISABLE_DEFAULT_SCAN_LINKS === "1";
const SCAN_DISABLED_ACCOUNT_IDS = new Set(
    String(process.env.SCAN_DISABLED_ACCOUNT_IDS || "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
);

const MOJIBAKE_CODES = [0x00c3, 0x00c2, 0x00a1, 0x00a2, 0x00bb];
const MOJIBAKE_TOKENS = MOJIBAKE_CODES.map((code) => String.fromCharCode(code));
const REPLACEMENT_CHAR = String.fromCharCode(0xfffd);

function nowIso() {
    return new Date().toISOString();
}

async function readStore() {
    if (STORE_PATH.endsWith(".sqlite")) {
        const { DatabaseSync } = await import("node:sqlite");
        const db = new DatabaseSync(STORE_PATH);
        try {
            const rows = db.prepare(`
                SELECT collection, value_json
                FROM store_collections
                ORDER BY collection
            `).all();
            if (!rows.length) throw new Error(`SQLite store has no store_collections rows: ${STORE_PATH}`);
            return Object.fromEntries(rows.map((row) => [row.collection, JSON.parse(row.value_json)]));
        } finally {
            db.close();
        }
    }

    return JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
}

function appendLog(event) {
    fs.appendFileSync(LOG_PATH, JSON.stringify({ at: nowIso(), ...event }) + "\n", "utf8");
}

async function post(route, body) {
    const response = await fetch(`${BASE_URL}${route}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
    });
    const text = await response.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        data = { raw: text };
    }
    return { status: response.status, ok: response.ok, data };
}

async function get(route) {
    const response = await fetch(`${BASE_URL}${route}`);
    const text = await response.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        data = { raw: text };
    }
    return { status: response.status, ok: response.ok, data };
}

function hasMojibake(value) {
    if (typeof value !== "string") return false;
    return value.includes(REPLACEMENT_CHAR) || MOJIBAKE_TOKENS.some((token) => value.includes(token));
}

function isLatinOrVietnameseText(value) {
    for (const char of String(value || "")) {
        const code = char.codePointAt(0);
        if (
            code <= 0x024f
            || (code >= 0x1e00 && code <= 0x1eff)
            || /[\s.'’\-,&()0-9]/u.test(char)
        ) {
            continue;
        }
        return false;
    }
    return true;
}

function isCleanName(value) {
    return typeof value === "string"
        && value.trim().length > 0
        && !hasMojibake(value)
        && isLatinOrVietnameseText(value);
}

function normalizedSearchText(value) {
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase();
}

function isAllowedMuaLeSource(groupName) {
    const name = normalizedSearchText(groupName);
    if (!name) return true;
    const rejectedTokens = [
        "affiliate",
        "automation",
        "crypto",
        "coin",
        "facebook ads",
        "google ads",
        "mmo",
        "tool",
        "vidiq",
    ];
    return !rejectedTokens.some((token) => name.includes(token));
}

function salutation(gender) {
    if (gender === "male") return "anh";
    if (gender === "female") return "ch\u1ecb";
    return "";
}

function msg() {
    return [
        "Em ch\u00e0o {{salutation}} {{name}},",
        "",
        "Em m\u1eddi {{salutation}} v\u00e0o nh\u00f3m MUA L\u1eba R\u1eba NH\u01af MUA BU\u00d4N - n\u01a1i gom deal th\u1ef1c ph\u1ea9m, \u0111\u1ed3 gia d\u1ee5ng, h\u00e0ng ti\u00eau d\u00f9ng gi\u00e1 t\u1ed1t cho gia \u0111\u00ecnh.",
        TARGET.link,
        "",
        "N\u1ebfu ch\u01b0a ph\u00f9 h\u1ee3p, {{salutation}} b\u1ecf qua tin nh\u1eafn n\u00e0y gi\u00fap em nh\u00e9.",
    ].join("\n");
}

function parseExtraScanLinksByAccount(value) {
    if (!value) return {};
    const parsed = JSON.parse(value);
    const result = {};
    for (const [accountId, links] of Object.entries(parsed)) {
        result[accountId] = Array.isArray(links) ? links.filter((link) => typeof link === "string" && link.trim()) : [];
    }
    return result;
}

function isMessageClean(message) {
    return !hasMojibake(message) && !message.includes("anh/chi") && !message.includes("anh/ch");
}

function blacklistFromStore(store) {
    return new Set(
        (store.actionQueue || [])
            .filter((action) => action.type === "send_message" && action.target_id)
            .map((action) => String(action.target_id)),
    );
}

function sentTodayByAccount(store, accountId) {
    const today = new Date().toISOString().slice(0, 10);
    return (store.actionQueue || []).filter(
        (action) =>
            action.account_id === accountId
            && action.type === "send_message"
            && action.status === "success"
            && String(action.executed_at || "").startsWith(today),
    ).length;
}

function campaignSuccessByAccount(store, accountId) {
    return (store.actionQueue || []).filter(
        (action) =>
            action.account_id === accountId
            && action.type === "send_message"
            && action.status === "success"
            && action.campaign_id === CAMPAIGN_ID,
    ).length;
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextDelayMs() {
    return DELAY_MS + Math.floor(Math.random() * JITTER_MS);
}

function groupName(store, groupId) {
    const candidate = (store.groupCandidates || []).find((group) => String(group.group_id) === String(groupId));
    return candidate?.name || "";
}

function addRuntimeSourceGroupsFromSuccessfulScans(store, account) {
    const groupIds = new Set(account.primaryGroups.map(String));
    for (const action of store.actionQueue || []) {
        if (action.account_id !== account.id || action.type !== "scan_group_member" || action.status !== "success") continue;
        const groupId = action.result?.group_id || action.target_id || action.group_id || action.params?.groupId;
        if (!groupId) continue;
        groupIds.add(String(groupId));
    }
    account.primaryGroups = Array.from(groupIds);

    const extraLinks = EXTRA_SCAN_LINKS_BY_ACCOUNT[account.id] || [];
    if (DISABLE_DEFAULT_SCAN_LINKS || SCAN_DISABLED_ACCOUNT_IDS.has(account.id)) {
        account.scanLinks = [];
    }
    for (const link of extraLinks) {
        if (!account.scanLinks.includes(link)) account.scanLinks.push(link);
    }
}

function candidatesForAccount(store, account, selectedGlobal) {
    const blacklist = blacklistFromStore(store);
    const members = [];
    for (const groupId of account.primaryGroups) {
        for (const member of store.groupMembers || []) {
            if (String(member.group_id) !== String(groupId)) continue;
            const uid = String(member.zalo_uid || "");
            if (!uid || blacklist.has(uid) || selectedGlobal.has(uid)) continue;
            if (!["male", "female"].includes(member.gender)) continue;
            if (!isCleanName(member.name)) continue;
            const sourceGroupName = groupName(store, member.group_id);
            if (!isAllowedMuaLeSource(sourceGroupName)) continue;
            const s = salutation(member.gender);
            if (!s) continue;
            members.push({
                uid,
                groupId: String(member.group_id),
                groupName: sourceGroupName,
                name: member.name.trim(),
                gender: member.gender,
                salutation: s,
            });
        }
    }
    return members;
}

async function scanLinksForAccount(account, need) {
    if (need <= 0 || !account.scanLinks.length) return [];
    const scanned = [];
    for (const link of account.scanLinks) {
        appendLog({ event: "scan_attempt", account_id: account.id, account: account.label, link });
        const converted = await post("/phase1/group-candidates/convert-members", {
            account_id: account.id,
            links: [link],
            keywords: ["mua_le", "si_le", "deal", "food", "retail"],
            campaign_id: `${CAMPAIGN_ID}_scan`,
            max_members: 300,
            join_before_scan: true,
            join_delay_ms: 10000,
        });
        appendLog({
            event: "scan_result",
            account_id: account.id,
            account: account.label,
            link,
            status: converted.status,
            data: converted.data,
        });
        const executed = converted.data?.data?.scanned || [];
        for (const action of executed) {
            const groupId = action?.result?.group_id || action?.target_id;
            if (!groupId) continue;
            if (!account.primaryGroups.includes(String(groupId))) account.primaryGroups.push(String(groupId));
            scanned.push(String(groupId));
            await post("/phase1/group-members/enrich-gender", {
                account_id: account.id,
                group_id: String(groupId),
                limit: 300,
                batch_size: 50,
            });
        }
        const store = await readStore();
        const available = candidatesForAccount(store, account, new Set()).length;
        if (available >= KPI) break;
    }
    return scanned;
}

async function ensureEnoughCandidates(account, selectedGlobal) {
    let store = await readStore();
    addRuntimeSourceGroupsFromSuccessfulScans(store, account);
    let available = candidatesForAccount(store, account, selectedGlobal);
    if (available.length >= KPI) return available;

    await scanLinksForAccount(account, KPI - available.length);
    store = await readStore();
    addRuntimeSourceGroupsFromSuccessfulScans(store, account);
    available = candidatesForAccount(store, account, selectedGlobal);
    return available;
}

async function createApproveRun(account, candidate) {
    const body = {
        type: "send_message",
        account_id: account.id,
        target_type: "user",
        target_id: candidate.uid,
        campaign_id: CAMPAIGN_ID,
        template_id: "mua_le_with_image_gender_checked_v1",
        payload: {
            message: msg(),
            attachments: [IMAGE_PATH],
            max_same_content_per_day: 200,
            batch_delay_ms: DELAY_MS,
            batch_jitter_ms: JITTER_MS,
            source_group_id: candidate.groupId,
            source_group_name: candidate.groupName,
            target_group_id: TARGET.key,
            target_group_link: TARGET.link,
            target_group_name: TARGET.name,
            queue_source: QUEUE_SOURCE,
            recipient_gender: candidate.gender,
            recipient_name: candidate.name,
            selected_salutation: candidate.salutation,
        },
    };

    const rendered = msg()
        .replaceAll("{{salutation}}", candidate.salutation)
        .replaceAll("{{name}}", candidate.name);
    if (!isMessageClean(rendered)) {
        appendLog({
            event: "reject_before_queue",
            reason: "message_not_clean",
            account_id: account.id,
            uid: candidate.uid,
            name: candidate.name,
            rendered,
        });
        return { status: "rejected", reason: "message_not_clean" };
    }

    const created = await post("/phase1/action-queue", body);
    appendLog({
        event: "action_create",
        account_id: account.id,
        account: account.label,
        uid: candidate.uid,
        source_group_id: candidate.groupId,
        status: created.status,
        data: created.data,
        rendered,
    });
    if (!created.ok) {
        return { status: "create_failed", reason: created.data?.error || "create_failed", data: created.data };
    }
    const action = created.data.data;
    const approved = await post(`/phase1/action-queue/${encodeURIComponent(action.action_id)}/approve`, {});
    appendLog({ event: "action_approve", account_id: account.id, action_id: action.action_id, status: approved.status, data: approved.data });
    if (!approved.ok) {
        return { status: "approve_failed", reason: approved.data?.error || "approve_failed", data: approved.data };
    }
    const ran = await post("/phase1/action-queue/run-next", { action_id: action.action_id });
    appendLog({ event: "action_run", account_id: account.id, action_id: action.action_id, status: ran.status, data: ran.data });
    const finalAction = ran.data?.data;
    return {
        status: finalAction?.status || (ran.ok ? "unknown" : "run_failed"),
        reason: finalAction?.reason || ran.data?.error,
        action_id: action.action_id,
        data: ran.data,
    };
}

function auditDuplicates(store) {
    const success = (store.actionQueue || []).filter(
        (action) =>
            action.type === "send_message"
            && action.status === "success"
            && action.payload?.queue_source === QUEUE_SOURCE,
    );
    const counts = new Map();
    for (const action of success) counts.set(action.target_id, (counts.get(action.target_id) || 0) + 1);
    return Array.from(counts.entries()).filter(([, count]) => count > 1).length;
}

function auditPendingDuplicates(store) {
    const actions = (store.actionQueue || []).filter(
        (action) =>
            action.type === "send_message"
            && action.payload?.queue_source === QUEUE_SOURCE
            && ["queued", "approved", "running", "success", "skipped", "failed", "blocked"].includes(action.status),
    );
    const counts = new Map();
    for (const action of actions) counts.set(action.target_id, (counts.get(action.target_id) || 0) + 1);
    return Array.from(counts.entries()).filter(([, count]) => count > 1).length;
}

async function main() {
    if (!fs.existsSync(IMAGE_PATH)) throw new Error(`Image not found: ${IMAGE_PATH}`);
    fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });
    appendLog({ event: "start", image_path: IMAGE_PATH, kpi: KPI, target: TARGET });

    const ui = await get("/ui");
    appendLog({ event: "preflight_ui", status: ui.status });
    if (!ui.ok) throw new Error("Main UI is not available");

    const selectedGlobal = new Set();
    const summary = [];

    for (const account of ACCOUNTS) {
        if (ACCOUNT_IDS.size > 0 && !ACCOUNT_IDS.has(account.id)) continue;
        let store = await readStore();
        const sentToday = sentTodayByAccount(store, account.id);
        const sentThisCampaign = campaignSuccessByAccount(store, account.id);
        const remainingCampaignKpi = Math.max(0, KPI - sentThisCampaign);
        const effectiveKpi = Math.max(0, Math.min(remainingCampaignKpi, DAILY_LIMIT - sentToday));
        const accountSummary = {
            account_id: account.id,
            account: account.label,
            requested_kpi: KPI,
            effective_kpi: effectiveKpi,
            sent_today_before: sentToday,
            sent_this_campaign_before: sentThisCampaign,
            attempted: 0,
            success: 0,
            skipped: 0,
            failed: 0,
            blocked: 0,
            rejected: 0,
            sources_used: {},
            results: [],
        };
        appendLog({ event: "account_start", ...accountSummary });
        if (effectiveKpi <= 0) {
            summary.push(accountSummary);
            continue;
        }

        const candidates = await ensureEnoughCandidates(account, selectedGlobal);
        appendLog({
            event: "candidate_pool",
            account_id: account.id,
            account: account.label,
            available: candidates.length,
            groups: account.primaryGroups,
        });

        let index = 0;
        while (accountSummary.success < effectiveKpi && index < candidates.length) {
            const candidate = candidates[index++];
            if (selectedGlobal.has(candidate.uid)) continue;
            selectedGlobal.add(candidate.uid);
            accountSummary.attempted += 1;
            accountSummary.sources_used[candidate.groupId] = (accountSummary.sources_used[candidate.groupId] || 0) + 1;
            const result = await createApproveRun(account, candidate);
            accountSummary.results.push({
                uid: candidate.uid,
                source_group_id: candidate.groupId,
                gender: candidate.gender,
                status: result.status,
                reason: result.reason,
                action_id: result.action_id,
            });
            if (result.status === "success") accountSummary.success += 1;
            else if (result.status === "skipped") accountSummary.skipped += 1;
            else if (result.status === "blocked") accountSummary.blocked += 1;
            else if (result.status === "rejected") accountSummary.rejected += 1;
            else accountSummary.failed += 1;

            if (accountSummary.success < effectiveKpi) {
                const delayMs = nextDelayMs();
                appendLog({ event: "inter_message_delay", account_id: account.id, delay_ms: delayMs });
                await sleep(delayMs);
            }

            if (result.status !== "success") {
                store = await readStore();
                const fresh = candidatesForAccount(store, account, selectedGlobal);
                for (const extra of fresh) {
                    if (!candidates.some((item) => item.uid === extra.uid)) candidates.push(extra);
                }
            }
        }
        appendLog({ event: "account_done", ...accountSummary });
        summary.push(accountSummary);
    }

    const finalStore = await readStore();
    const audit = {
        duplicate_success_uid_count: auditDuplicates(finalStore),
        pending_duplicate_actions: auditPendingDuplicates(finalStore),
        message_unicode_salutation_audit: "passed_prequeue_ascii_no_mojibake_gender_required",
        attachment_path: IMAGE_PATH,
    };
    appendLog({ event: "done", summary, audit });
    console.log(JSON.stringify({ ok: true, log_path: LOG_PATH, summary, audit }, null, 2));
}

main().catch((error) => {
    appendLog({ event: "fatal", error: error instanceof Error ? error.message : String(error) });
    console.error(error);
    process.exit(1);
});
