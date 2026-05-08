#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Zalo, ThreadType, type UpdateLangAvailableLanguages } from "zca-js";

function tt(type?: unknown): ThreadType {
    return type === "group" ? ThreadType.Group : ThreadType.User;
}

async function main() {
    const cookieStr = process.env.ZALO_COOKIE;
    const imei = process.env.ZALO_IMEI;
    const userAgent = process.env.ZALO_USER_AGENT;

    if (!cookieStr || !imei || !userAgent) {
        process.stderr.write("Required env vars: ZALO_COOKIE (JSON string), ZALO_IMEI, ZALO_USER_AGENT\n");
        process.exit(1);
    }

    let cookie: unknown;
    try {
        cookie = JSON.parse(cookieStr);
    } catch {
        process.stderr.write("ZALO_COOKIE must be a valid JSON string\n");
        process.exit(1);
    }

    const zalo = new Zalo({ selfListen: false, checkUpdate: false, logging: false });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const api = await zalo.login({ cookie: cookie as any, imei, userAgent });

    const server = new Server(
        { name: "zca-js-mcp", version: "1.0.0" },
        { capabilities: { tools: {} } }
    );

    // ─── Shared schema fragments ───────────────────────────────────────────────
    const threadId = { thread_id: { type: "string", description: "User ID or Group ID" } };
    const typeEnum = { type: { type: "string", enum: ["user", "group"], description: "Thread type (default: user)" } };
    const groupId = { group_id: { type: "string", description: "Group ID" } };
    const userId = { user_id: { type: "string", description: "Zalo user ID" } };
    const memberId = {
        member_id: {
            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
            description: "Member ID or array of member IDs",
        },
    };

    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: [
            // ── Account (10) ──────────────────────────────────────────────────
            {
                name: "get_own_id",
                description: "Get the authenticated account's own Zalo user ID",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "fetch_account_info",
                description: "Get detailed profile of the authenticated account",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_settings",
                description: "Get current account settings (notification, privacy, etc.)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "update_profile_bio",
                description: "Update the account's status/bio text",
                inputSchema: {
                    type: "object",
                    properties: { bio: { type: "string", description: "New bio/status text" } },
                    required: ["bio"],
                },
            },
            {
                name: "update_active_status",
                description: "Set account online visibility (true = appear online, false = hidden)",
                inputSchema: {
                    type: "object",
                    properties: { active: { type: "boolean", description: "true to appear online" } },
                    required: ["active"],
                },
            },
            {
                name: "update_lang",
                description: "Update account language",
                inputSchema: {
                    type: "object",
                    properties: {
                        language: { type: "string", enum: ["VI", "EN"], description: "Language code" },
                    },
                    required: ["language"],
                },
            },
            {
                name: "get_avatar_list",
                description: "Get the account's avatar history list",
                inputSchema: {
                    type: "object",
                    properties: {
                        count: { type: "number", description: "Number of avatars to fetch (default: 50)" },
                        page: { type: "number", description: "Page number (default: 1)" },
                    },
                },
            },
            {
                name: "get_avatar_url_profile",
                description: "Get avatar URL(s) for one or more users",
                inputSchema: {
                    type: "object",
                    properties: {
                        user_ids: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "User ID or array of user IDs",
                        },
                    },
                    required: ["user_ids"],
                },
            },
            {
                name: "get_qr",
                description: "Get QR code URL for one or more users",
                inputSchema: {
                    type: "object",
                    properties: {
                        user_ids: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "User ID or array of user IDs",
                        },
                    },
                    required: ["user_ids"],
                },
            },
            {
                name: "keep_alive",
                description: "Send a keep-alive ping to maintain the session",
                inputSchema: { type: "object", properties: {} },
            },
            // ── User / Friend (20) ────────────────────────────────────────────
            {
                name: "find_user",
                description: "Find a Zalo user by phone number",
                inputSchema: {
                    type: "object",
                    properties: { phone_number: { type: "string", description: "Phone number e.g. 0909090909" } },
                    required: ["phone_number"],
                },
            },
            {
                name: "get_user_info",
                description: "Get profile information of a user by ID",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "get_multi_users_by_phones",
                description: "Get profile info for multiple users by phone numbers",
                inputSchema: {
                    type: "object",
                    properties: {
                        phone_numbers: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Phone number or array of phone numbers",
                        },
                    },
                    required: ["phone_numbers"],
                },
            },
            {
                name: "get_all_friends",
                description: "Get the full friends list",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_close_friends",
                description: "Get list of close friends (best friends)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_friend_recommendations",
                description: "Get friend recommendations (people you may know)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_friend_request_status",
                description: "Check friend request status with a specific user",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "get_sent_friend_request",
                description: "Get list of pending friend requests you have sent",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "send_friend_request",
                description: "Send a friend request to a user",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...userId,
                        message: { type: "string", description: "Message to include with the request" },
                    },
                    required: ["user_id", "message"],
                },
            },
            {
                name: "accept_friend_request",
                description: "Accept a pending friend request",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "reject_friend_request",
                description: "Reject a pending friend request",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "undo_friend_request",
                description: "Cancel/withdraw a friend request you sent",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "remove_friend",
                description: "Remove a user from your friends list",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "block_user",
                description: "Block a user",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "unblock_user",
                description: "Unblock a previously blocked user",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "last_online",
                description: "Get when a user was last online",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "get_alias_list",
                description: "Get your custom nickname/alias list for friends",
                inputSchema: {
                    type: "object",
                    properties: {
                        count: { type: "number", description: "Number of results (default: 100)" },
                        page: { type: "number", description: "Page number (default: 1)" },
                    },
                },
            },
            {
                name: "remove_friend_alias",
                description: "Remove the custom nickname/alias for a friend",
                inputSchema: {
                    type: "object",
                    properties: { ...userId },
                    required: ["user_id"],
                },
            },
            {
                name: "get_friend_board_list",
                description: "Get the board/post list of a friend (their conversation ID)",
                inputSchema: {
                    type: "object",
                    properties: { conversation_id: { type: "string", description: "Friend's conversation/user ID" } },
                    required: ["conversation_id"],
                },
            },
            {
                name: "get_related_friend_group",
                description: "Get mutual groups with a friend",
                inputSchema: {
                    type: "object",
                    properties: {
                        friend_id: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Friend ID or array of friend IDs",
                        },
                    },
                    required: ["friend_id"],
                },
            },
            // ── Group (15) ────────────────────────────────────────────────────
            {
                name: "get_all_groups",
                description: "Get list of all groups (returns groupIds and versions)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_group_info",
                description: "Get detailed information of one or more groups",
                inputSchema: {
                    type: "object",
                    properties: {
                        group_id: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Group ID or array of group IDs",
                        },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "get_group_members_info",
                description: "Get profile information of group members by their IDs",
                inputSchema: {
                    type: "object",
                    properties: { ...memberId },
                    required: ["member_id"],
                },
            },
            {
                name: "get_group_chat_history",
                description: "Get message history of a group. Supports pagination — pass last_action_id from previous response to fetch older messages.",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...groupId,
                        count: { type: "number", description: "Number of messages per page (default: 50)" },
                        last_action_id: { type: "string", description: "lastActionId from previous response to fetch older messages (pagination cursor)" },
                        last_action_id_other: { type: "string", description: "lastActionIdOther from previous response (pass together with last_action_id)" },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "leave_group",
                description: "Leave a group",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "disperse_group",
                description: "Disband/delete a group (owner only)",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "add_user_to_group",
                description: "Add one or more users to a group",
                inputSchema: {
                    type: "object",
                    properties: { ...memberId, ...groupId },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "remove_user_from_group",
                description: "Remove a member from a group",
                inputSchema: {
                    type: "object",
                    properties: { ...memberId, ...groupId },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "invite_user_to_groups",
                description: "Invite a user to one or more groups",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...userId,
                        group_id: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Group ID or array of group IDs",
                        },
                    },
                    required: ["user_id", "group_id"],
                },
            },
            {
                name: "enable_group_link",
                description: "Enable the invite link for a group",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "disable_group_link",
                description: "Disable the invite link for a group",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "get_group_link_detail",
                description: "Get details of a group's invite link (link URL and status)",
                inputSchema: {
                    type: "object",
                    properties: { ...groupId },
                    required: ["group_id"],
                },
            },
            {
                name: "get_group_link_info",
                description: "Get group information from a Zalo invite link URL",
                inputSchema: {
                    type: "object",
                    properties: {
                        link: { type: "string", description: "Zalo group invite link e.g. https://zalo.me/g/xxxxxx" },
                        member_page: { type: "number", description: "Member page number (default: 1)" },
                    },
                    required: ["link"],
                },
            },
            {
                name: "join_group_link",
                description: "Join a group via invite link",
                inputSchema: {
                    type: "object",
                    properties: { link: { type: "string", description: "Zalo group invite link" } },
                    required: ["link"],
                },
            },
            {
                name: "get_group_invite_box_list",
                description: "Get list of group invite boxes (pending group invitations)",
                inputSchema: {
                    type: "object",
                    properties: {
                        page: { type: "number", description: "Page number" },
                        count: { type: "number", description: "Items per page" },
                    },
                },
            },
            {
                name: "create_group",
                description: "Create a new Zalo group with specified members and optional name/avatar",
                inputSchema: {
                    type: "object",
                    properties: {
                        name: { type: "string", description: "Group name" },
                        members: {
                            type: "array",
                            items: { type: "string" },
                            description: "Array of Zalo user IDs to add as group members (excluding yourself)",
                        },
                    },
                    required: ["members"],
                },
            },
            // ── Messaging (4) ─────────────────────────────────────────────────
            {
                name: "send_message",
                description: "Send a text message to a user or group",
                inputSchema: {
                    type: "object",
                    properties: {
                        message: { type: "string", description: "Text content to send" },
                        ...threadId,
                        ...typeEnum,
                    },
                    required: ["message", "thread_id"],
                },
            },
            {
                name: "send_video",
                description: "Send a video (by URL) to a user or group",
                inputSchema: {
                    type: "object",
                    properties: {
                        video_url: { type: "string", description: "Video URL" },
                        thumbnail_url: { type: "string", description: "Thumbnail image URL" },
                        duration: { type: "number", description: "Video duration in milliseconds (e.g. 5500 for 5.5s)" },
                        width: { type: "number", description: "Video width in pixels" },
                        height: { type: "number", description: "Video height in pixels" },
                        msg: { type: "string", description: "Optional text message to send with the video" },
                        ...threadId,
                        ...typeEnum,
                    },
                    required: ["video_url", "thumbnail_url", "duration", "width", "height", "thread_id"],
                },
            },
            {
                name: "upload_attachment",
                description: "Upload and send a file attachment to a user or group. Provide local file path(s).",
                inputSchema: {
                    type: "object",
                    properties: {
                        file_paths: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Local file path or array of file paths to upload",
                        },
                        ...threadId,
                        ...typeEnum,
                    },
                    required: ["file_paths", "thread_id"],
                },
            },
            {
                name: "send_typing_event",
                description: "Send a typing indicator to a user or group",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...threadId,
                        ...typeEnum,
                    },
                    required: ["thread_id"],
                },
            },
            // ── Sticker (4) ───────────────────────────────────────────────────
            {
                name: "get_stickers",
                description: "Search for sticker IDs by keyword. Returns sticker IDs to use with get_stickers_detail.",
                inputSchema: {
                    type: "object",
                    properties: { keyword: { type: "string", description: "Search keyword" } },
                    required: ["keyword"],
                },
            },
            {
                name: "get_stickers_detail",
                description: "Get details (id, cateId, type) for specific sticker IDs",
                inputSchema: {
                    type: "object",
                    properties: {
                        sticker_ids: {
                            oneOf: [{ type: "number" }, { type: "array", items: { type: "number" } }],
                            description: "Sticker ID or array of sticker IDs",
                        },
                    },
                    required: ["sticker_ids"],
                },
            },
            {
                name: "get_sticker_category_detail",
                description: "Get all stickers in a specific sticker category",
                inputSchema: {
                    type: "object",
                    properties: { cate_id: { type: "number", description: "Sticker category ID" } },
                    required: ["cate_id"],
                },
            },
            {
                name: "search_sticker",
                description: "Search stickers by keyword with an optional result limit",
                inputSchema: {
                    type: "object",
                    properties: {
                        keyword: { type: "string", description: "Search keyword" },
                        limit: { type: "number", description: "Max results (default: 50)" },
                    },
                    required: ["keyword"],
                },
            },
            // ── Conversation (11) ─────────────────────────────────────────────
            {
                name: "get_mute",
                description: "Get list of muted conversations",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_pin_conversations",
                description: "Get list of pinned conversations",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_hidden_conversations",
                description: "Get list of hidden conversations",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "reset_hidden_convers_pin",
                description: "Reset the PIN for hidden conversations",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_archived_chat_list",
                description: "Get list of archived conversations",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_auto_delete_chat",
                description: "Get current auto-delete message settings for all threads",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_unread_mark",
                description: "Get list of conversations marked as unread",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "add_unread_mark",
                description: "Mark a conversation as unread",
                inputSchema: {
                    type: "object",
                    properties: { ...threadId, ...typeEnum },
                    required: ["thread_id"],
                },
            },
            {
                name: "remove_unread_mark",
                description: "Remove the unread mark from a conversation",
                inputSchema: {
                    type: "object",
                    properties: { ...threadId, ...typeEnum },
                    required: ["thread_id"],
                },
            },
            {
                name: "get_labels",
                description: "Get all conversation labels/tags",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "parse_link",
                description: "Parse/preview metadata of a URL (title, description, thumbnail)",
                inputSchema: {
                    type: "object",
                    properties: { link: { type: "string", description: "URL to parse" } },
                    required: ["link"],
                },
            },
            // ── Auto Reply & Quick Message (2) ────────────────────────────────
            {
                name: "get_auto_reply_list",
                description: "Get all configured auto-reply rules",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_quick_message_list",
                description: "Get list of saved quick message templates",
                inputSchema: { type: "object", properties: {} },
            },
        ],
    }));

    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args = {} } = request.params;

        try {
            let result: unknown;

            switch (name) {
                // ── Account ───────────────────────────────────────────────────
                case "get_own_id":
                    result = api.getOwnId();
                    break;
                case "fetch_account_info":
                    result = await api.fetchAccountInfo();
                    break;
                case "get_settings":
                    result = await api.getSettings();
                    break;
                case "update_profile_bio":
                    result = await api.updateProfileBio(args.bio as string);
                    break;
                case "update_active_status":
                    result = await api.updateActiveStatus(args.active as boolean);
                    break;
                case "update_lang":
                    result = await api.updateLang(args.language as UpdateLangAvailableLanguages);
                    break;
                case "get_avatar_list":
                    result = await api.getAvatarList(args.count as number | undefined, args.page as number | undefined);
                    break;
                case "get_avatar_url_profile":
                    result = await api.getAvatarUrlProfile(args.user_ids as string | string[]);
                    break;
                case "get_qr":
                    result = await api.getQR(args.user_ids as string | string[]);
                    break;
                case "keep_alive":
                    result = await api.keepAlive();
                    break;

                // ── User / Friend ─────────────────────────────────────────────
                case "find_user":
                    result = await api.findUser(args.phone_number as string);
                    break;
                case "get_user_info":
                    result = await api.getUserInfo(args.user_id as string);
                    break;
                case "get_multi_users_by_phones":
                    result = await api.getMultiUsersByPhones(args.phone_numbers as string | string[]);
                    break;
                case "get_all_friends":
                    result = await api.getAllFriends();
                    break;
                case "get_close_friends":
                    result = await api.getCloseFriends();
                    break;
                case "get_friend_recommendations":
                    result = await api.getFriendRecommendations();
                    break;
                case "get_friend_request_status":
                    result = await api.getFriendRequestStatus(args.user_id as string);
                    break;
                case "get_sent_friend_request":
                    result = await api.getSentFriendRequest();
                    break;
                case "send_friend_request":
                    result = await api.sendFriendRequest(args.message as string, args.user_id as string);
                    break;
                case "accept_friend_request":
                    result = await api.acceptFriendRequest(args.user_id as string);
                    break;
                case "reject_friend_request":
                    result = await api.rejectFriendRequest(args.user_id as string);
                    break;
                case "undo_friend_request":
                    result = await api.undoFriendRequest(args.user_id as string);
                    break;
                case "remove_friend":
                    result = await api.removeFriend(args.user_id as string);
                    break;
                case "block_user":
                    result = await api.blockUser(args.user_id as string);
                    break;
                case "unblock_user":
                    result = await api.unblockUser(args.user_id as string);
                    break;
                case "last_online":
                    result = await api.lastOnline(args.user_id as string);
                    break;
                case "get_alias_list":
                    result = await api.getAliasList(args.count as number | undefined, args.page as number | undefined);
                    break;
                case "remove_friend_alias":
                    result = await api.removeFriendAlias(args.user_id as string);
                    break;
                case "get_friend_board_list":
                    result = await api.getFriendBoardList(args.conversation_id as string);
                    break;
                case "get_related_friend_group":
                    result = await api.getRelatedFriendGroup(args.friend_id as string | string[]);
                    break;

                // ── Group ─────────────────────────────────────────────────────
                case "get_all_groups":
                    result = await api.getAllGroups();
                    break;
                case "get_group_info":
                    result = await api.getGroupInfo(args.group_id as string | string[]);
                    break;
                case "get_group_members_info":
                    result = await api.getGroupMembersInfo(args.member_id as string | string[]);
                    break;
                case "get_group_chat_history":
                    result = await api.getGroupChatHistory(
                        args.group_id as string,
                        args.count as number | undefined,
                        args.last_action_id ? { lastActionId: args.last_action_id as string, lastActionIdOther: args.last_action_id_other as string | undefined } : undefined,
                    );
                    break;
                case "leave_group":
                    result = await api.leaveGroup(args.group_id as string, false);
                    break;
                case "disperse_group":
                    result = await api.disperseGroup(args.group_id as string);
                    break;
                case "add_user_to_group":
                    result = await api.addUserToGroup(args.member_id as string | string[], args.group_id as string);
                    break;
                case "remove_user_from_group":
                    result = await api.removeUserFromGroup(args.member_id as string | string[], args.group_id as string);
                    break;
                case "invite_user_to_groups":
                    result = await api.inviteUserToGroups(args.user_id as string, args.group_id as string | string[]);
                    break;
                case "enable_group_link":
                    result = await api.enableGroupLink(args.group_id as string);
                    break;
                case "disable_group_link":
                    result = await api.disableGroupLink(args.group_id as string);
                    break;
                case "get_group_link_detail":
                    result = await api.getGroupLinkDetail(args.group_id as string);
                    break;
                case "get_group_link_info":
                    result = await api.getGroupLinkInfo({ link: args.link as string, memberPage: args.member_page as number | undefined });
                    break;
                case "join_group_link":
                    result = await api.joinGroupLink(args.link as string);
                    break;
                case "get_group_invite_box_list":
                    result = await api.getGroupInviteBoxList({
                        page: args.page as number | undefined,
                        mcount: args.count as number | undefined,
                    });
                    break;
                case "create_group":
                    result = await api.createGroup({
                        members: args.members as string[],
                        name: args.name as string | undefined,
                    });
                    break;

                // ── Messaging ─────────────────────────────────────────────────
                case "send_message":
                    result = await api.sendMessage(args.message as string, args.thread_id as string, tt(args.type));
                    break;
                case "send_video":
                    result = await api.sendVideo(
                        {
                            videoUrl: args.video_url as string,
                            thumbnailUrl: args.thumbnail_url as string,
                            duration: args.duration as number,
                            width: args.width as number,
                            height: args.height as number,
                            msg: args.msg as string | undefined,
                        },
                        args.thread_id as string,
                        tt(args.type)
                    );
                    break;
                case "upload_attachment":
                    result = await api.uploadAttachment(
                        args.file_paths as string | string[],
                        args.thread_id as string,
                        tt(args.type)
                    );
                    break;
                case "send_typing_event":
                    result = await api.sendTypingEvent(args.thread_id as string, tt(args.type));
                    break;

                // ── Sticker ───────────────────────────────────────────────────
                case "get_stickers":
                    result = await api.getStickers(args.keyword as string);
                    break;
                case "get_stickers_detail":
                    result = await api.getStickersDetail(args.sticker_ids as number | number[]);
                    break;
                case "get_sticker_category_detail":
                    result = await api.getStickerCategoryDetail(args.cate_id as number);
                    break;
                case "search_sticker":
                    result = await api.searchSticker(args.keyword as string, args.limit as number | undefined);
                    break;

                // ── Conversation ──────────────────────────────────────────────
                case "get_mute":
                    result = await api.getMute();
                    break;
                case "get_pin_conversations":
                    result = await api.getPinConversations();
                    break;
                case "get_hidden_conversations":
                    result = await api.getHiddenConversations();
                    break;
                case "reset_hidden_convers_pin":
                    result = await api.resetHiddenConversPin();
                    break;
                case "get_archived_chat_list":
                    result = await api.getArchivedChatList();
                    break;
                case "get_auto_delete_chat":
                    result = await api.getAutoDeleteChat();
                    break;
                case "get_unread_mark":
                    result = await api.getUnreadMark();
                    break;
                case "add_unread_mark":
                    result = await api.addUnreadMark(args.thread_id as string, tt(args.type));
                    break;
                case "remove_unread_mark":
                    result = await api.removeUnreadMark(args.thread_id as string, tt(args.type));
                    break;
                case "get_labels":
                    result = await api.getLabels();
                    break;
                case "parse_link":
                    result = await api.parseLink(args.link as string);
                    break;

                // ── Auto Reply & Quick Message ─────────────────────────────────
                case "get_auto_reply_list":
                    result = await api.getAutoReplyList();
                    break;
                case "get_quick_message_list":
                    result = await api.getQuickMessageList();
                    break;

                default:
                    return {
                        content: [{ type: "text" as const, text: `Unknown tool: ${name}` }],
                        isError: true,
                    };
            }

            return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
        } catch (error) {
            return {
                content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }],
                isError: true,
            };
        }
    });

    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch((err) => {
    process.stderr.write(`Failed to start MCP server: ${err}\n`);
    process.exit(1);
});
