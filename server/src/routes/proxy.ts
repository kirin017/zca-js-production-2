import { Hono } from "hono";
import type { API } from "../../../dist/apis.js";
import { ZaloApiError } from "../../../dist/Errors/index.js";
import { sessionMiddleware } from "../middleware/session.ts";

const EXCLUDED = new Set(["listener", "zpwServiceMap"]);

export type ApiCategory = { label: string; methods: string[] };

export const API_CATEGORIES: ApiCategory[] = [
    {
        label: "📨 Tin nhắn",
        methods: [
            "sendMessage", "deleteMessage", "forwardMessage", "sendLink",
            "sendVideo", "sendVoice", "sendBankCard", "sendCard", "uploadAttachment",
            "undo", "sendSeenEvent", "sendDeliveredEvent", "sendTypingEvent", "getGroupChatHistory",
        ],
    },
    {
        label: "😄 Sticker & Reaction",
        methods: [
            "addReaction", "sendSticker",
            "getStickers", "getStickersDetail", "getStickerCategoryDetail", "searchSticker",
        ],
    },
    {
        label: "👥 Bạn bè",
        methods: [
            "getAllFriends", "findUser", "findUserByUsername", "getUserInfo",
            "sendFriendRequest", "acceptFriendRequest", "rejectFriendRequest", "undoFriendRequest",
            "removeFriend", "blockUser", "unblockUser", "blockViewFeed",
            "changeFriendAlias", "removeFriendAlias", "getAliasList",
            "getFriendRequestStatus", "getSentFriendRequest",
            "getFriendRecommendations", "getRelatedFriendGroup",
            "lastOnline", "getFriendOnlines", "getCloseFriends", "getFriendBoardList",
        ],
    },
    {
        label: "🏘️ Nhóm",
        methods: [
            "createGroup", "getGroupInfo", "getAllGroups",
            "changeGroupName", "changeGroupOwner", "changeGroupAvatar",
            "disperseGroup", "leaveGroup",
            "addUserToGroup", "removeUserFromGroup", "inviteUserToGroups",
            "addGroupBlockedMember", "removeGroupBlockedMember", "getGroupBlockedMember",
            "addGroupDeputy", "removeGroupDeputy",
            "getPendingGroupMembers", "reviewPendingMemberRequest", "getGroupMembersInfo",
            "enableGroupLink", "disableGroupLink", "getGroupLinkInfo", "getGroupLinkDetail",
            "joinGroupLink", "getGroupInviteBoxList", "getGroupInviteBoxInfo",
            "joinGroupInviteBox", "deleteGroupInviteBox",
            "updateGroupSettings", "upgradeGroupToCommunity",
        ],
    },
    {
        label: "👤 Tài khoản",
        methods: [
            "fetchAccountInfo", "getOwnId",
            "updateProfile", "updateProfileBio",
            "changeAccountAvatar", "deleteAvatar", "reuseAvatar",
            "getAvatarList", "getFullAvatar", "getAvatarUrlProfile",
            "updateLang", "updateSettings", "getSettings",
            "getBizAccount", "getContext", "getCookie", "getQR",
        ],
    },
    {
        label: "⚙️ Hội thoại",
        methods: [
            "getMute", "setMute",
            "getPinConversations", "setPinnedConversations",
            "getHiddenConversations", "setHiddenConversations",
            "updateHiddenConversPin", "resetHiddenConversPin",
            "getArchivedChatList", "updateArchivedChatList",
            "getAutoDeleteChat", "updateAutoDeleteChat",
            "deleteChat", "getUnreadMark", "addUnreadMark", "removeUnreadMark",
            "getLabels", "updateLabels",
            "keepAlive", "sendReport", "parseLink", "getMultiUsersByPhones",
            "updateActiveStatus",
        ],
    },
    {
        label: "🔔 Nhắc nhở",
        methods: [
            "createReminder", "editReminder", "removeReminder",
            "getReminder", "getListReminder", "getReminderResponses",
        ],
    },
    {
        label: "📊 Poll & Ghi chú",
        methods: [
            "createPoll", "addPollOptions", "votePoll", "lockPoll", "sharePoll", "getPollDetail",
            "createNote", "editNote",
        ],
    },
    {
        label: "📋 Tự động trả lời",
        methods: ["createAutoReply", "updateAutoReply", "deleteAutoReply", "getAutoReplyList"],
    },
    {
        label: "⚡ Tin nhắn nhanh",
        methods: ["addQuickMessage", "updateQuickMessage", "removeQuickMessage", "getQuickMessageList"],
    },
    {
        label: "🛍️ Catalog",
        methods: [
            "createCatalog", "updateCatalog", "deleteCatalog", "getCatalogList",
            "createProductCatalog", "updateProductCatalog", "deleteProductCatalog",
            "getProductCatalogList", "uploadProductPhoto",
        ],
    },
    {
        label: "🔧 Khác",
        methods: ["custom", "getListBoard", "getListReminder"],
    },
];

export const API_METHODS: string[] = API_CATEGORIES.flatMap((c) => c.methods);

type ProxyEnv = { Variables: { api: API } };
type ProxyRequestBody = { args?: unknown[] } & Record<string, unknown>;

const app = new Hono<ProxyEnv>();

app.use("/:accountId/*", sessionMiddleware);

app.post("/:accountId/:method", async (c) => {
    const method = c.req.param("method");

    if (!API_METHODS.includes(method) || EXCLUDED.has(method)) {
        return c.json(
            {
                ok: false,
                error: `Unknown method "${method}". Available methods: ${API_METHODS.join(", ")}`,
            },
            400,
        );
    }

    const api = c.get("api");
    const fn = (api as unknown as Record<string, (...args: unknown[]) => unknown>)[method];

    if (typeof fn !== "function") {
        return c.json({ ok: false, error: `"${method}" is not callable` }, 400);
    }

    let args: unknown[] = [];
    try {
        const body = await c.req.json().catch(() => ({}));
        if (Array.isArray(body)) {
            args = body;
        } else if (body !== null && typeof body === "object" && Array.isArray((body as ProxyRequestBody).args)) {
            args = (body as ProxyRequestBody).args ?? [];
        } else if (body !== null && typeof body === "object" && Object.keys(body as object).length > 0) {
            args = [body];
        }
    } catch {
        // empty body — no args
    }

    try {
        const result = await fn.apply(api, args);
        return c.json({ ok: true, data: result });
    } catch (err) {
        const message = err instanceof ZaloApiError ? err.message : String(err);
        const status = err instanceof ZaloApiError ? 400 : 500;
        return c.json({ ok: false, error: message }, status);
    }
});

export default app;
