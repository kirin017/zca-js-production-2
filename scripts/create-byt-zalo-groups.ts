import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ThreadType, Zalo, type API, type Credentials, type GroupInfo } from "../src/index.js";

type StoredSession = {
    accountId: string;
    imei: string;
    userAgent: string;
    cookie: Credentials["cookie"];
    language?: string;
    displayName?: string;
    ownId?: string;
};

type StoredFriend = {
    userId: string;
    displayName?: string;
    zaloName?: string;
    username?: string;
};

type StoreData = {
    sessions?: StoredSession[];
    accountSnapshots?: {
        accountId: string;
        ownId?: string;
        displayName?: string;
        friends?: {
            items?: StoredFriend[];
        };
    }[];
};

type WorkbookGroup = {
    sheet: string;
    row: number;
    name: string;
    sourceStatus: string;
    description: string;
    rules: string;
    welcome: string;
};

type CreateGroupWithDescriptionInput = {
    name: string;
    description: string;
    members: string[];
};

type CreateGroupWithDescriptionResponse = {
    groupType: number;
    sucessMembers?: string[];
    groupId: string;
    errorMembers?: string[];
    error_data?: Record<string, unknown>;
};

type ApiWithCustomCreate = API & {
    createGroupWithDescription: (
        input: CreateGroupWithDescriptionInput,
    ) => Promise<CreateGroupWithDescriptionResponse>;
};

type CheckpointGroup = {
    name: string;
    source: string;
    groupId?: string;
    created?: boolean;
    noteCreated?: boolean;
    welcomeSent?: boolean;
    completed?: boolean;
    errors?: string[];
    updatedAt: string;
};

type Checkpoint = {
    accountId: string;
    workbook: string;
    updatedAt: string;
    groups: Record<string, CheckpointGroup>;
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, "..");
const workbookPath = join(repoRoot, "BYT_TỔNG HỢP GR ZALO & MÔ TẢ, QUY ĐỊNH GR_2805.xlsx");
const storePath = getStringArg("--store", join(repoRoot, "server", "data", "store.sqlite"))!;
const outputDir = join(repoRoot, "outputs");
const checkpointPath = join(outputDir, "byt-zalo-groups-2805-checkpoint.json");

const defaultTargetAccountDisplayName = "Tân Long";
const defaultTargetMembers = ["Quỳnh Đoàn", "Nguyễn Hữu Huy", "Jin Nguyễn Hồng Anh", "Tân Long", "Phương Anh"];
const expectedSheets = ["GR SĂN SALE", "GR KIẾM TIỀN", "GR THƯƠNG HIỆU"];
const noteMarker = "[BYT-GROUP-RULES-2805]";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const noNotes = args.has("--no-notes");
const noWelcome = args.has("--no-welcome");
const skipExistingScan = args.has("--skip-existing-scan");
const noCreate = args.has("--no-create");
const httpBase = getStringArg("--http-base", undefined);
const targetAccountId = getStringArg("--account-id", undefined);
const targetAccountDisplayName = getStringArg("--account-name", defaultTargetAccountDisplayName);
const targetMembers = getListArg("--members", defaultTargetMembers);
const delayMs = getNumberArg("--delay-ms", dryRun ? 0 : 3000) ?? 0;
const limit = getNumberArg("--limit", undefined);
const startIndex = getNumberArg("--start-index", 1) ?? 1;

function getStringArg(name: string, fallback: string | undefined) {
    const rawArg = process.argv.find((arg) => arg.startsWith(`${name}=`));
    if (!rawArg) return fallback;
    const value = rawArg.slice(name.length + 1).trim();
    return value || fallback;
}

function getListArg(name: string, fallback: string[]) {
    const rawValue = getStringArg(name, undefined);
    if (!rawValue) return fallback;
    return rawValue.split(",").map((value) => value.trim()).filter(Boolean);
}

function getNumberArg(name: string, fallback: number | undefined) {
    const rawArg = process.argv.find((arg) => arg.startsWith(`${name}=`));
    if (!rawArg) return fallback;
    const value = Number(rawArg.slice(name.length + 1));
    if (!Number.isFinite(value) || value < 0) throw new Error(`Invalid ${name}: ${rawArg}`);
    return value;
}

function normalizeText(value: unknown) {
    return String(value ?? "").replace(/\s+/g, " ").trim();
}

function sourceKey(group: WorkbookGroup) {
    return `${group.sheet}!A${group.row}:${group.name}`;
}

function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) throw new Error(message);
}

async function loadStore() {
    if (storePath.endsWith(".sqlite")) {
        if (!existsSync(storePath)) throw new Error(`SQLite store not found: ${storePath}`);
        const { DatabaseSync } = await import("node:sqlite");
        const db = new DatabaseSync(storePath);
        try {
            const rows = db.prepare(`
                SELECT collection, value_json
                FROM store_collections
                ORDER BY collection
            `).all() as Array<{ collection: string; value_json: string }>;
            if (!rows.length) throw new Error(`SQLite store has no store_collections rows: ${storePath}`);
            return Object.fromEntries(rows.map((row) => [row.collection, JSON.parse(row.value_json)])) as StoreData;
        } finally {
            db.close();
        }
    }

    const raw = await fs.readFile(storePath, "utf-8");
    return JSON.parse(raw) as StoreData;
}

function findStoredSession(store: StoreData) {
    const sessions = store.sessions ?? [];
    if (targetAccountId) {
        const session = sessions.find((item) => item.accountId === targetAccountId || item.ownId === targetAccountId);
        if (!session) throw new Error(`Cannot find stored session for account ${targetAccountId}`);
        return session;
    }

    const byDisplayName = sessions.filter((session) => normalizeText(session.displayName) === targetAccountDisplayName);
    if (byDisplayName.length === 1) return byDisplayName[0];
    if (byDisplayName.length > 1) {
        throw new Error(`Found multiple stored sessions named ${targetAccountDisplayName}`);
    }

    const bySnapshot = new Set(
        (store.accountSnapshots ?? [])
            .filter((snapshot) => normalizeText(snapshot.displayName) === targetAccountDisplayName)
            .flatMap((snapshot) => [snapshot.accountId, snapshot.ownId].filter(Boolean)),
    );

    const matched = sessions.filter((session) => bySnapshot.has(session.accountId) || bySnapshot.has(session.ownId));
    if (matched.length === 1) return matched[0];
    throw new Error(`Cannot find stored session for ${targetAccountDisplayName}`);
}

function parseWorkbook() {
    const python = String.raw`
import json
import sys
import openpyxl

path = sys.argv[1]
wb = openpyxl.load_workbook(path, data_only=True)
rows = []
for ws in wb.worksheets:
    for row_idx in range(3, ws.max_row + 1):
        values = [ws.cell(row_idx, col_idx).value for col_idx in range(1, 6)]
        if not any(value not in (None, "") for value in values):
            continue
        rows.append({
            "sheet": ws.title,
            "row": row_idx,
            "name": str(values[0] or "").strip(),
            "sourceStatus": str(values[1] or "").strip(),
            "description": str(values[2] or "").strip(),
            "rules": str(values[3] or "").strip(),
            "welcome": str(values[4] or "").strip(),
        })
print(json.dumps({"sheets": wb.sheetnames, "rows": rows}, ensure_ascii=False))
`;

    const result = spawnSync("python3", ["-c", python, workbookPath], {
        encoding: "utf-8",
        maxBuffer: 1024 * 1024 * 10,
    });

    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw new Error(`Cannot parse workbook: ${result.stderr || result.stdout}`);
    }

    const parsed = JSON.parse(result.stdout) as { sheets: string[]; rows: WorkbookGroup[] };
    assert(
        expectedSheets.every((sheet) => parsed.sheets.includes(sheet)),
        `Workbook does not contain all expected sheets: ${expectedSheets.join(", ")}`,
    );

    const rows = parsed.rows.filter((row) => expectedSheets.includes(row.sheet));
    const names = new Set<string>();
    for (const row of rows) {
        assert(row.name, `Missing group name at ${row.sheet}!A${row.row}`);
        assert(!names.has(row.name), `Duplicate group name in workbook: ${row.name}`);
        names.add(row.name);
    }

    const startedRows = rows.slice(Math.max(0, startIndex - 1));
    return typeof limit === "number" ? startedRows.slice(0, limit) : startedRows;
}

async function login(storedSession: StoredSession) {
    const credentials: Credentials = {
        cookie: storedSession.cookie,
        imei: storedSession.imei,
        userAgent: storedSession.userAgent,
        language: storedSession.language || "vi",
    };
    const zalo = new Zalo({ checkUpdate: false, logging: false });
    return zalo.login(credentials);
}

function makeHttpApi(baseURL: string, accountId: string) {
    const base = baseURL.replace(/\/$/, "");
    async function call<T>(method: string, args: unknown[] = []) {
        const response = await fetch(`${base}/api/${accountId}/${method}`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ args }),
        });
        const payload = await response.json().catch(() => ({})) as { ok?: boolean; data?: T; error?: string };
        if (!response.ok || !payload.ok) throw new Error(payload.error || `HTTP ${response.status} calling ${method}`);
        return payload.data as T;
    }

    return {
        getOwnId: () => call<string>("getOwnId"),
        fetchAccountInfo: () => call<{ profile?: { displayName?: string; zaloName?: string } }>("fetchAccountInfo"),
        getAllFriends: () => call<Awaited<ReturnType<API["getAllFriends"]>>>("getAllFriends"),
        getAllGroups: () => call<Awaited<ReturnType<API["getAllGroups"]>>>("getAllGroups"),
        getGroupInfo: (groupId: string | string[]) => call<Awaited<ReturnType<API["getGroupInfo"]>>>("getGroupInfo", [groupId]),
        createGroupWithDescription: (input: CreateGroupWithDescriptionInput) =>
            call<CreateGroupWithDescriptionResponse>("createGroup", [{ name: input.name, members: input.members }]),
        addUserToGroup: (memberId: string | string[], groupId: string) =>
            call<Awaited<ReturnType<API["addUserToGroup"]>>>("addUserToGroup", [memberId, groupId]),
        addGroupDeputy: (memberId: string | string[], groupId: string) =>
            call<Awaited<ReturnType<API["addGroupDeputy"]>>>("addGroupDeputy", [memberId, groupId]),
        updateGroupSettings: (options: Parameters<API["updateGroupSettings"]>[0], groupId: string) =>
            call<Awaited<ReturnType<API["updateGroupSettings"]>>>("updateGroupSettings", [options, groupId]),
        getListBoard: (options: Parameters<API["getListBoard"]>[0], groupId: string) =>
            call<Awaited<ReturnType<API["getListBoard"]>>>("getListBoard", [options, groupId]),
        createNote: (options: Parameters<API["createNote"]>[0], groupId: string) =>
            call<Awaited<ReturnType<API["createNote"]>>>("createNote", [options, groupId]),
        sendMessage: (message: string, threadId: string, type: ThreadType) =>
            call<Awaited<ReturnType<API["sendMessage"]>>>("sendMessage", [message, threadId, type]),
    } as unknown as ApiWithCustomCreate;
}

function parseMemberSpec(spec: string) {
    const value = normalizeText(spec);
    if (value.startsWith("id:")) {
        return {
            label: value,
            userId: value.slice("id:".length).trim(),
            username: undefined,
            name: "",
        };
    }

    if (value.startsWith("username:")) {
        return {
            label: value,
            userId: undefined,
            username: value.slice("username:".length).trim(),
            name: "",
        };
    }

    const [name, username] = value.split("@").map((part) => part.trim());
    return {
        label: value,
        userId: undefined,
        username: username || undefined,
        name: name || value,
    };
}

async function resolveTargetMembers(api: API, ownId: string, ownNames: string[]) {
    let friends: Awaited<ReturnType<API["getAllFriends"]>> | undefined;
    async function getFriends() {
        friends ??= await api.getAllFriends();
        return friends;
    }

    const resolved = targetMembers.map((memberSpec) => {
        const spec = parseMemberSpec(memberSpec);
        const displayLabel = spec.name || spec.username || spec.label;
        if (spec.userId) {
            return {
                name: displayLabel,
                userId: spec.userId,
                self: spec.userId === ownId,
            };
        }

        if (spec.name && ownNames.some((ownName) => normalizeText(ownName) === spec.name)) {
            return {
                name: displayLabel,
                userId: ownId,
                self: true,
            };
        }

        return {
            spec,
            displayLabel,
        };
    });

    return Promise.all(resolved.map(async (item) => {
        if ("userId" in item) return item;

        const friendList = await getFriends();
        const matches = item.spec.username
            ? friendList.filter((friend) => normalizeText(friend.username) === item.spec.username)
            : friendList.filter(
                  (friend) =>
                      normalizeText(friend.displayName) === item.spec.name
                      || normalizeText(friend.zaloName) === item.spec.name,
              );
        if (matches.length !== 1) {
            const detail = matches.map((friend) => `${friend.userId}:${friend.displayName || friend.zaloName}`).join(", ");
            throw new Error(
                `Expected exactly one friend matching ${item.spec.label}; found ${matches.length}${detail ? ` (${detail})` : ""}`,
            );
        }
        return {
            name: item.displayLabel,
            userId: matches[0].userId,
            self: false,
        };
    })).then((resolvedMembers) => {
        const ids = new Set(resolvedMembers.map((member) => member.userId));
        assert(ids.size === resolvedMembers.length, "Resolved target members contain duplicate user IDs");
        return resolvedMembers;
    });
}

function registerCreateGroupWithDescription(api: API): asserts api is ApiWithCustomCreate {
    api.custom<Promise<CreateGroupWithDescriptionResponse>, CreateGroupWithDescriptionInput>(
        "createGroupWithDescription",
        async ({ ctx, utils, props }) => {
            if (props.members.length === 0) throw new Error("Group must have at least one member");

            const serviceURL = utils.makeURL(`${api.zpwServiceMap.group[0]}/api/group/create/v2`);
            const params = {
                clientId: Date.now(),
                gname: props.name,
                gdesc: props.description || null,
                members: props.members,
                membersTypes: props.members.map(() => -1),
                nameChanged: 1,
                createLink: 1,
                clientLang: ctx.language,
                imei: ctx.imei,
                zsource: 601,
            };

            const encryptedParams = utils.encodeAES(JSON.stringify(params));
            if (!encryptedParams) throw new Error("Failed to encrypt create group params");

            const response = await utils.request(utils.makeURL(serviceURL, { params: encryptedParams }), {
                method: "POST",
            });

            return utils.resolve(response);
        },
    );
}

async function loadCheckpoint(accountId: string): Promise<Checkpoint> {
    if (!existsSync(checkpointPath)) {
        return {
            accountId,
            workbook: workbookPath,
            updatedAt: new Date().toISOString(),
            groups: {},
        };
    }

    const parsed = JSON.parse(await fs.readFile(checkpointPath, "utf-8")) as Checkpoint;
    const checkpointAccountIds = new Set(parsed.accountId.split(",").map((id) => id.trim()).filter(Boolean));
    if (!checkpointAccountIds.has(accountId)) {
        checkpointAccountIds.add(accountId);
        parsed.accountId = Array.from(checkpointAccountIds).join(",");
    }

    return parsed;
}

async function saveCheckpoint(checkpoint: Checkpoint) {
    checkpoint.updatedAt = new Date().toISOString();
    await fs.mkdir(outputDir, { recursive: true });
    await fs.writeFile(checkpointPath, JSON.stringify(checkpoint, null, 2), "utf-8");
}

async function fetchGroupInfoMap(api: API, groupIds: string[]) {
    const infoById = new Map<string, GroupInfo>();
    const chunkSize = 30;
    for (let index = 0; index < groupIds.length; index += chunkSize) {
        const chunk = groupIds.slice(index, index + chunkSize);
        if (chunk.length === 0) continue;
        const info = await api.getGroupInfo(chunk);
        for (const [groupId, groupInfo] of Object.entries(info.gridInfoMap ?? {})) {
            infoById.set(groupId, groupInfo);
        }
    }
    return infoById;
}

async function fetchExistingGroups(api: API) {
    const allGroups = await api.getAllGroups();
    const groupIds = Object.keys(allGroups.gridVerMap ?? {});
    return fetchGroupInfoMap(api, groupIds);
}

function pickExistingGroup(
    group: WorkbookGroup,
    infoById: Map<string, GroupInfo>,
    ownId: string,
) {
    const matches = Array.from(infoById.values()).filter((info) => normalizeText(info.name) === group.name);
    if (matches.length === 0) return undefined;

    const owned = matches.filter((info) => info.creatorId === ownId);
    if (owned.length === 1) return owned[0];

    const admin = matches.filter((info) => info.adminIds?.includes(ownId));
    if (admin.length === 1) return admin[0];

    if (matches.length === 1) return matches[0];
    throw new Error(`Multiple existing groups have the same name: ${group.name}`);
}

function buildNote(group: WorkbookGroup) {
    return [
        noteMarker,
        `Ten nhom: ${group.name}`,
        "",
        "MO TA NHOM",
        group.description || "(trong)",
        "",
        "QUY DINH NHOM",
        group.rules || "(trong)",
    ].join("\n");
}

function buildDescription(group: WorkbookGroup) {
    if (!group.description && !group.rules) return "";
    return [`Mo ta: ${group.description}`, `Quy dinh: ${group.rules}`].filter((line) => !line.endsWith(": ")).join("\n\n");
}

async function getOneGroupInfo(api: API, groupId: string) {
    const info = await api.getGroupInfo(groupId);
    const groupInfo = info.gridInfoMap?.[groupId];
    if (!groupInfo) throw new Error(`Cannot fetch group info for ${groupId}`);
    return groupInfo;
}

function currentMemberIds(info: GroupInfo) {
    const memVerList = ((info as GroupInfo & { memVerList?: string[] }).memVerList ?? [])
        .map((entry) => entry.split("_")[0])
        .filter(Boolean);

    return new Set([
        ...(info.memberIds ?? []),
        ...(info.currentMems ?? []).map((member) => member.id),
        ...memVerList,
    ]);
}

function preserveSettingsWithLockedChat(info: GroupInfo) {
    const setting = info.setting;
    return {
        blockName: Boolean(setting?.blockName),
        signAdminMsg: Boolean(setting?.signAdminMsg),
        setTopicOnly: Boolean(setting?.setTopicOnly),
        enableMsgHistory: Boolean(setting?.enableMsgHistory),
        joinAppr: Boolean(setting?.joinAppr),
        lockCreatePost: Boolean(setting?.lockCreatePost),
        lockCreatePoll: Boolean(setting?.lockCreatePoll),
        lockSendMsg: true,
        lockViewMember: Boolean(setting?.lockViewMember),
    };
}

async function ensureBoardNote(api: API, group: WorkbookGroup, groupId: string, checkpointGroup: CheckpointGroup) {
    if (noNotes || checkpointGroup.noteCreated) return;

    const expectedNote = buildNote(group);
    try {
        const board = await api.getListBoard({ page: 1, count: 20 }, groupId);
        const alreadyExists = (board.items ?? []).some((item) => {
            const title = (item.data as { params?: { title?: string } }).params?.title;
            return typeof title === "string" && title.includes(noteMarker);
        });
        if (alreadyExists) {
            checkpointGroup.noteCreated = true;
            return;
        }
    } catch (error) {
        checkpointGroup.errors = [...(checkpointGroup.errors ?? []), `getListBoard failed: ${toErrorMessage(error)}`];
    }

    await api.createNote({ title: expectedNote, pinAct: true }, groupId);
    checkpointGroup.noteCreated = true;
}

async function sendWelcome(api: API, group: WorkbookGroup, groupId: string, checkpointGroup: CheckpointGroup) {
    if (noWelcome || checkpointGroup.welcomeSent || !group.welcome) return;
    await api.sendMessage(group.welcome, groupId, ThreadType.Group);
    checkpointGroup.welcomeSent = true;
}

function toErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
}

function verifyGroup(info: GroupInfo, targetMemberIds: string[], ownId: string) {
    const members = currentMemberIds(info);
    const admins = new Set(info.adminIds ?? []);
    const missingMembers = targetMemberIds.filter((memberId) => !members.has(memberId));
    const missingDeputies = targetMemberIds.filter(
        (memberId) => memberId !== ownId && memberId !== info.creatorId && !admins.has(memberId),
    );
    const lockSendMsg = Number(info.setting?.lockSendMsg ?? 0) === 1;
    return {
        missingMembers,
        missingDeputies,
        lockSendMsg,
        ok: missingMembers.length === 0 && missingDeputies.length === 0 && lockSendMsg,
    };
}

async function processGroup(
    api: ApiWithCustomCreate,
    group: WorkbookGroup,
    checkpoint: Checkpoint,
    infoById: Map<string, GroupInfo>,
    ownId: string,
    targetMemberIds: string[],
) {
    const key = sourceKey(group);
    const checkpointGroup = checkpoint.groups[key] ?? {
        name: group.name,
        source: `${group.sheet}!A${group.row}`,
        updatedAt: new Date().toISOString(),
    };
    checkpoint.groups[key] = checkpointGroup;
    checkpointGroup.errors = [];

    let info: GroupInfo | undefined;
    if (checkpointGroup.groupId) {
        try {
            info = await getOneGroupInfo(api, checkpointGroup.groupId);
        } catch {
            checkpointGroup.groupId = undefined;
        }
    }

    if (!info) {
        info = pickExistingGroup(group, infoById, ownId);
        if (info) {
            checkpointGroup.groupId = info.groupId;
        }
    }

    if (!info) {
        if (noCreate) {
            throw new Error(`Group not found and --no-create is enabled: ${group.name}`);
        }

        const createMemberIds = targetMemberIds.filter((memberId) => memberId !== ownId);
        const created = await api.createGroupWithDescription({
            name: group.name,
            description: buildDescription(group),
            members: createMemberIds,
        });
        checkpointGroup.groupId = created.groupId;
        checkpointGroup.created = true;
        if (created.errorMembers?.length) {
            checkpointGroup.errors.push(`createGroup errorMembers: ${created.errorMembers.join(", ")}`);
        }
        await sleep(1000);
        info = await getOneGroupInfo(api, created.groupId);
    }

    let members = currentMemberIds(info);
    const missingMembers = targetMemberIds.filter((memberId) => !members.has(memberId));
    if (missingMembers.length > 0) {
        const addResult = await api.addUserToGroup(missingMembers, info.groupId);
        if (addResult.errorMembers?.length) {
            checkpointGroup.errors.push(`addUserToGroup errorMembers: ${addResult.errorMembers.join(", ")}`);
        }
        await sleep(1000);
        info = await getOneGroupInfo(api, info.groupId);
        members = currentMemberIds(info);
    }

    const eligibleDeputies = targetMemberIds.filter((memberId) => members.has(memberId));
    const missingDeputies = eligibleDeputies.filter(
        (memberId) => memberId !== ownId && memberId !== info?.creatorId && !info?.adminIds?.includes(memberId),
    );
    if (missingDeputies.length > 0) {
        await api.addGroupDeputy(missingDeputies, info.groupId);
        await sleep(1000);
        info = await getOneGroupInfo(api, info.groupId);
    }

    if (Number(info.setting?.lockSendMsg ?? 0) !== 1) {
        await api.updateGroupSettings(preserveSettingsWithLockedChat(info), info.groupId);
        await sleep(1000);
        info = await getOneGroupInfo(api, info.groupId);
    }

    await ensureBoardNote(api, group, info.groupId, checkpointGroup);
    await sendWelcome(api, group, info.groupId, checkpointGroup);

    info = await getOneGroupInfo(api, info.groupId);
    const verification = verifyGroup(info, targetMemberIds, ownId);
    if (!verification.lockSendMsg) checkpointGroup.errors.push("lockSendMsg is not enabled");
    if (verification.missingMembers.length > 0) {
        checkpointGroup.errors.push(`missing members: ${verification.missingMembers.join(", ")}`);
    }
    if (verification.missingDeputies.length > 0) {
        checkpointGroup.errors.push(`missing deputies: ${verification.missingDeputies.join(", ")}`);
    }

    checkpointGroup.completed = verification.ok && checkpointGroup.errors.length === 0;
    checkpointGroup.updatedAt = new Date().toISOString();
    await saveCheckpoint(checkpoint);

    return checkpointGroup;
}

async function main() {
    const store = await loadStore();
    const storedSession = findStoredSession(store);
    const groups = parseWorkbook();
    const bySheet = expectedSheets.map((sheet) => `${sheet}: ${groups.filter((group) => group.sheet === sheet).length}`).join(", ");

    console.log(`Workbook groups: ${groups.length} (${bySheet})`);
    console.log(`Account: ${storedSession.displayName ?? targetAccountDisplayName} (${storedSession.accountId})`);

    let api: ApiWithCustomCreate;
    if (httpBase) {
        api = makeHttpApi(httpBase, storedSession.accountId);
    } else {
        const loggedInApi = await login(storedSession);
        registerCreateGroupWithDescription(loggedInApi);
        api = loggedInApi;
    }

    const ownId = String(await api.getOwnId());
    assert(ownId === storedSession.ownId || ownId === storedSession.accountId, `Logged in ownId mismatch: ${ownId}`);

    const accountInfo = await api.fetchAccountInfo().catch(() => undefined);
    const ownNames = [
        storedSession.displayName,
        accountInfo?.profile?.displayName,
        accountInfo?.profile?.zaloName,
    ].filter((name): name is string => Boolean(name));
    const resolvedMembers = await resolveTargetMembers(api, ownId, ownNames);
    const targetMemberIds = resolvedMembers.map((member) => member.userId).filter((id): id is string => Boolean(id));
    console.log(
        `Deputies: ${resolvedMembers.map((member) => `${member.name}=${member.userId}${member.self ? " (owner)" : ""}`).join(", ")}`,
    );

    const infoById = skipExistingScan ? new Map<string, GroupInfo>() : await fetchExistingGroups(api);
    const existingMatches = groups
        .map((group) => pickExistingGroup(group, infoById, ownId))
        .filter((group): group is GroupInfo => Boolean(group));
    console.log(`Existing matching groups: ${skipExistingScan ? "skipped" : existingMatches.length}`);

    if (dryRun) {
        const existingCount = skipExistingScan ? 0 : existingMatches.length;
        console.log(`DRY RUN: would create ${groups.length - existingCount}, update/verify ${existingCount}`);
        return;
    }

    const checkpoint = await loadCheckpoint(storedSession.accountId);
    let completed = 0;
    let failed = 0;

    for (let index = 0; index < groups.length; index += 1) {
        const group = groups[index];
        const label = `[${index + 1}/${groups.length}] ${group.sheet}!A${group.row} ${group.name}`;
        try {
            console.log(`${label} start`);
            const result = await processGroup(api, group, checkpoint, infoById, ownId, targetMemberIds);
            if (result.completed) {
                completed += 1;
                console.log(`${label} done groupId=${result.groupId}`);
            } else {
                failed += 1;
                console.log(`${label} incomplete groupId=${result.groupId} errors=${(result.errors ?? []).join(" | ")}`);
            }
        } catch (error) {
            failed += 1;
            const message = toErrorMessage(error);
            const key = sourceKey(group);
            checkpoint.groups[key] = {
                ...(checkpoint.groups[key] ?? {
                    name: group.name,
                    source: `${group.sheet}!A${group.row}`,
                    updatedAt: new Date().toISOString(),
                }),
                completed: false,
                errors: [message],
                updatedAt: new Date().toISOString(),
            };
            await saveCheckpoint(checkpoint);
            console.log(`${label} failed: ${message}`);
            if (message.includes("giới hạn tạo nhóm trong ngày")) {
                console.log("Daily create-group limit reached; stopping remaining groups.");
                break;
            }
        }

        if (delayMs > 0 && index < groups.length - 1) await sleep(delayMs);
    }

    console.log(`Summary: completed=${completed}, failed=${failed}, checkpoint=${checkpointPath}`);
    if (failed > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
    console.error(toErrorMessage(error));
    process.exitCode = 1;
});
