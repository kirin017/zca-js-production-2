#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Zalo, ThreadType, Reactions, MuteAction, ChatTTL } from "zca-js";

function threadType(type?: unknown): ThreadType {
    return type === "group" ? ThreadType.Group : ThreadType.User;
}

const memberIdProp = {
    member_id: {
        oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
        description: "Member ID or array of member IDs",
    },
};
const groupIdProp = { group_id: { type: "string", description: "Group ID" } };
const threadIdProp = { thread_id: { type: "string", description: "User ID or Group ID" } };
const typeProp = { type: { type: "string", enum: ["user", "group"], description: "Thread type (default: user)" } };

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

    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: [
            // ── Account ───────────────────────────────────────────────────────────
            {
                name: "get_own_id",
                description: "Get the authenticated Zalo account's own user ID",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "fetch_account_info",
                description: "Fetch detailed profile of the authenticated account",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_settings",
                description: "Get current account settings",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "update_profile_bio",
                description: "Update the account's status/bio text",
                inputSchema: {
                    type: "object",
                    properties: { status: { type: "string", description: "New bio/status text" } },
                    required: ["status"],
                },
            },
            {
                name: "update_active_status",
                description: "Set account active/online status (true = active, false = hidden)",
                inputSchema: {
                    type: "object",
                    properties: { active: { type: "boolean", description: "true to appear online, false to hide" } },
                    required: ["active"],
                },
            },
            // ── User / Friend ─────────────────────────────────────────────────────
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
                name: "find_user_by_username",
                description: "Find a Zalo user by their username/handle",
                inputSchema: {
                    type: "object",
                    properties: { username: { type: "string", description: "Zalo username" } },
                    required: ["username"],
                },
            },
            {
                name: "get_user_info",
                description: "Get profile information of a user by ID",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "Zalo user ID" } },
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
                description: "Get the list of close friends (best friends)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_friend_onlines",
                description: "Get the list of friends who are currently online",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_friend_recommendations",
                description: "Get friend recommendations (people you may know)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_friend_request_status",
                description: "Check the friend request status with a specific user",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "User ID to check" } },
                    required: ["user_id"],
                },
            },
            {
                name: "get_sent_friend_request",
                description: "Get the list of pending friend requests you have sent",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "send_friend_request",
                description: "Send a friend request to a user",
                inputSchema: {
                    type: "object",
                    properties: {
                        user_id: { type: "string", description: "Target user ID" },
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
                    properties: { user_id: { type: "string", description: "User ID whose request to accept" } },
                    required: ["user_id"],
                },
            },
            {
                name: "reject_friend_request",
                description: "Reject a pending friend request",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "User ID whose request to reject" } },
                    required: ["user_id"],
                },
            },
            {
                name: "undo_friend_request",
                description: "Cancel/withdraw a friend request you sent",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "User ID to cancel request for" } },
                    required: ["user_id"],
                },
            },
            {
                name: "remove_friend",
                description: "Remove a user from your friends list",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "User ID to remove" } },
                    required: ["user_id"],
                },
            },
            {
                name: "block_user",
                description: "Block a user",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "User ID to block" } },
                    required: ["user_id"],
                },
            },
            {
                name: "unblock_user",
                description: "Unblock a previously blocked user",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "User ID to unblock" } },
                    required: ["user_id"],
                },
            },
            {
                name: "last_online",
                description: "Get when a user was last online",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "User ID" } },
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
                name: "change_friend_alias",
                description: "Set a custom nickname/alias for a friend",
                inputSchema: {
                    type: "object",
                    properties: {
                        alias: { type: "string", description: "New alias/nickname" },
                        user_id: { type: "string", description: "Friend's user ID" },
                    },
                    required: ["alias", "user_id"],
                },
            },
            {
                name: "remove_friend_alias",
                description: "Remove the custom nickname/alias for a friend",
                inputSchema: {
                    type: "object",
                    properties: { user_id: { type: "string", description: "Friend's user ID" } },
                    required: ["user_id"],
                },
            },
            // ── Group ─────────────────────────────────────────────────────────────
            {
                name: "get_all_groups",
                description: "Get list of all groups (returns groupIds and their versions)",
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
                    properties: { ...memberIdProp },
                    required: ["member_id"],
                },
            },
            {
                name: "get_group_chat_history",
                description: "Get message history of a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...groupIdProp,
                        count: { type: "number", description: "Number of messages to fetch (default: 50)" },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "create_group",
                description: "Create a new Zalo group chat",
                inputSchema: {
                    type: "object",
                    properties: {
                        members: { type: "array", items: { type: "string" }, description: "Array of member user IDs (excluding yourself)" },
                        name: { type: "string", description: "Group name (optional)" },
                    },
                    required: ["members"],
                },
            },
            {
                name: "add_user_to_group",
                description: "Add one or more users to a group",
                inputSchema: {
                    type: "object",
                    properties: { ...memberIdProp, ...groupIdProp },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "remove_user_from_group",
                description: "Remove a member from a group",
                inputSchema: {
                    type: "object",
                    properties: { ...memberIdProp, ...groupIdProp },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "leave_group",
                description: "Leave a group",
                inputSchema: {
                    type: "object",
                    properties: { ...groupIdProp },
                    required: ["group_id"],
                },
            },
            {
                name: "disperse_group",
                description: "Disband/delete a group (owner only)",
                inputSchema: {
                    type: "object",
                    properties: { ...groupIdProp },
                    required: ["group_id"],
                },
            },
            {
                name: "change_group_name",
                description: "Change the name of a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        name: { type: "string", description: "New group name" },
                        ...groupIdProp,
                    },
                    required: ["name", "group_id"],
                },
            },
            {
                name: "change_group_owner",
                description: "Transfer group ownership to another member",
                inputSchema: {
                    type: "object",
                    properties: {
                        member_id: { type: "string", description: "User ID of the new owner" },
                        ...groupIdProp,
                    },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "update_group_settings",
                description: "Update group settings (lock name/avatar, admin highlight, topic-only pin, etc.)",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...groupIdProp,
                        block_name: { type: "boolean", description: "Prevent members from changing group name/avatar" },
                        sign_admin_msg: { type: "boolean", description: "Highlight messages from owner/admins" },
                        set_topic_only: { type: "boolean", description: "Don't pin messages to top (topic-only)" },
                        enable_msg_history: { type: "boolean", description: "Allow new members to read recent messages" },
                        join_appr: { type: "boolean", description: "Require approval for new members" },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "add_group_deputy",
                description: "Add one or more deputy admins to a group",
                inputSchema: {
                    type: "object",
                    properties: { ...memberIdProp, ...groupIdProp },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "remove_group_deputy",
                description: "Remove deputy admin role from one or more members",
                inputSchema: {
                    type: "object",
                    properties: { ...memberIdProp, ...groupIdProp },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "add_group_blocked_member",
                description: "Block one or more members from a group (prevent rejoining)",
                inputSchema: {
                    type: "object",
                    properties: { ...memberIdProp, ...groupIdProp },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "remove_group_blocked_member",
                description: "Unblock a previously blocked group member",
                inputSchema: {
                    type: "object",
                    properties: { ...memberIdProp, ...groupIdProp },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "get_group_blocked_member",
                description: "Get the list of blocked members in a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...groupIdProp,
                        page: { type: "number", description: "Page number (default: 1)" },
                        count: { type: "number", description: "Items per page (default: 50)" },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "get_pending_group_members",
                description: "Get members waiting for approval to join a group",
                inputSchema: {
                    type: "object",
                    properties: { ...groupIdProp },
                    required: ["group_id"],
                },
            },
            {
                name: "review_pending_member_request",
                description: "Approve or reject pending member join requests",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...groupIdProp,
                        members: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Member ID(s) to approve or reject",
                        },
                        is_approve: { type: "boolean", description: "true to approve, false to reject" },
                    },
                    required: ["group_id", "members", "is_approve"],
                },
            },
            {
                name: "invite_user_to_groups",
                description: "Invite a user to one or more groups",
                inputSchema: {
                    type: "object",
                    properties: {
                        user_id: { type: "string", description: "User ID to invite" },
                        group_id: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Group ID or array of group IDs",
                        },
                    },
                    required: ["user_id", "group_id"],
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
                name: "join_group_invite_box",
                description: "Join a group using a group ID from an invite box",
                inputSchema: {
                    type: "object",
                    properties: { ...groupIdProp },
                    required: ["group_id"],
                },
            },
            {
                name: "get_group_link_detail",
                description: "Get details about a group's invite link",
                inputSchema: {
                    type: "object",
                    properties: { ...groupIdProp },
                    required: ["group_id"],
                },
            },
            {
                name: "enable_group_link",
                description: "Enable the invite link for a group",
                inputSchema: {
                    type: "object",
                    properties: { ...groupIdProp },
                    required: ["group_id"],
                },
            },
            {
                name: "disable_group_link",
                description: "Disable the invite link for a group",
                inputSchema: {
                    type: "object",
                    properties: { ...groupIdProp },
                    required: ["group_id"],
                },
            },
            // ── Board / Note / Poll / Reminder ────────────────────────────────────
            {
                name: "get_list_board",
                description: "Get list of notes/boards in a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...groupIdProp,
                        page: { type: "number", description: "Page number (default: 1)" },
                        count: { type: "number", description: "Items per page (default: 20)" },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "create_note",
                description: "Create a note/topic in a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        title: { type: "string", description: "Note title/content" },
                        ...groupIdProp,
                        pin: { type: "boolean", description: "Pin the note (default: false)" },
                    },
                    required: ["title", "group_id"],
                },
            },
            {
                name: "create_poll",
                description: "Create a poll in a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        question: { type: "string", description: "Poll question" },
                        options: { type: "array", items: { type: "string" }, description: "List of poll options" },
                        ...groupIdProp,
                        expired_time: { type: "number", description: "Expiration timestamp in ms (0 = no expiry)" },
                        allow_multi_choices: { type: "boolean", description: "Allow multiple selections" },
                    },
                    required: ["question", "options", "group_id"],
                },
            },
            {
                name: "vote_poll",
                description: "Vote on a poll option",
                inputSchema: {
                    type: "object",
                    properties: {
                        poll_id: { type: "number", description: "Poll ID" },
                        option_id: {
                            oneOf: [{ type: "number" }, { type: "array", items: { type: "number" } }],
                            description: "Option ID or array of option IDs to vote for",
                        },
                    },
                    required: ["poll_id", "option_id"],
                },
            },
            {
                name: "lock_poll",
                description: "Lock a poll to prevent further voting",
                inputSchema: {
                    type: "object",
                    properties: { poll_id: { type: "number", description: "Poll ID to lock" } },
                    required: ["poll_id"],
                },
            },
            {
                name: "get_poll_detail",
                description: "Get the details and current votes of a poll",
                inputSchema: {
                    type: "object",
                    properties: { poll_id: { type: "number", description: "Poll ID" } },
                    required: ["poll_id"],
                },
            },
            {
                name: "create_reminder",
                description: "Create a reminder in a user chat or group",
                inputSchema: {
                    type: "object",
                    properties: {
                        title: { type: "string", description: "Reminder title" },
                        ...threadIdProp,
                        ...typeProp,
                        emoji: { type: "string", description: "Emoji for the reminder (optional)" },
                        start_time: { type: "number", description: "Start time as Unix timestamp in ms (optional)" },
                    },
                    required: ["title", "thread_id"],
                },
            },
            {
                name: "remove_reminder",
                description: "Delete a reminder",
                inputSchema: {
                    type: "object",
                    properties: {
                        reminder_id: { type: "string", description: "Reminder ID" },
                        ...threadIdProp,
                        ...typeProp,
                    },
                    required: ["reminder_id", "thread_id"],
                },
            },
            {
                name: "get_reminder",
                description: "Get details of a specific reminder",
                inputSchema: {
                    type: "object",
                    properties: { reminder_id: { type: "string", description: "Reminder ID" } },
                    required: ["reminder_id"],
                },
            },
            {
                name: "get_list_reminder",
                description: "Get all reminders in a thread (user chat or group)",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...threadIdProp,
                        ...typeProp,
                        page: { type: "number", description: "Page number (default: 1)" },
                        count: { type: "number", description: "Items per page (default: 20)" },
                    },
                    required: ["thread_id"],
                },
            },
            // ── Messaging ─────────────────────────────────────────────────────────
            {
                name: "send_message",
                description: "Send a text message to a user or group",
                inputSchema: {
                    type: "object",
                    properties: {
                        message: { type: "string", description: "Text content to send" },
                        ...threadIdProp,
                        ...typeProp,
                    },
                    required: ["message", "thread_id"],
                },
            },
            {
                name: "send_link",
                description: "Send a URL link with optional text to a user or group",
                inputSchema: {
                    type: "object",
                    properties: {
                        link: { type: "string", description: "URL to share" },
                        msg: { type: "string", description: "Optional text to accompany the link" },
                        ...threadIdProp,
                        ...typeProp,
                    },
                    required: ["link", "thread_id"],
                },
            },
            {
                name: "send_sticker",
                description: "Send a sticker. Use get_stickers or search_sticker to find sticker IDs first.",
                inputSchema: {
                    type: "object",
                    properties: {
                        sticker_id: { type: "number", description: "Sticker ID" },
                        cate_id: { type: "number", description: "Sticker category ID" },
                        sticker_type: { type: "number", description: "Sticker type (usually 2)" },
                        ...threadIdProp,
                        ...typeProp,
                    },
                    required: ["sticker_id", "cate_id", "sticker_type", "thread_id"],
                },
            },
            {
                name: "forward_message",
                description: "Forward a message to one or more threads",
                inputSchema: {
                    type: "object",
                    properties: {
                        message: { type: "string", description: "Message content to forward" },
                        thread_ids: { type: "array", items: { type: "string" }, description: "List of thread IDs to forward to" },
                        ...typeProp,
                    },
                    required: ["message", "thread_ids"],
                },
            },
            {
                name: "undo_message",
                description: "Retract/unsend a sent message",
                inputSchema: {
                    type: "object",
                    properties: {
                        msg_id: { type: "string", description: "Message ID" },
                        cli_msg_id: { type: "string", description: "Client message ID" },
                        ...threadIdProp,
                        ...typeProp,
                    },
                    required: ["msg_id", "cli_msg_id", "thread_id"],
                },
            },
            {
                name: "delete_message",
                description: "Delete a message (by default only on your side)",
                inputSchema: {
                    type: "object",
                    properties: {
                        msg_id: { type: "string", description: "Message ID" },
                        cli_msg_id: { type: "string", description: "Client message ID" },
                        uid_from: { type: "string", description: "Sender's user ID" },
                        ...threadIdProp,
                        ...typeProp,
                        only_me: { type: "boolean", description: "Delete only for yourself (default: true)" },
                    },
                    required: ["msg_id", "cli_msg_id", "uid_from", "thread_id"],
                },
            },
            {
                name: "add_reaction",
                description: "React to a message. reaction values: HEART, LIKE, HAHA, WOW, CRY, ANGRY, KISS, TEARS_OF_JOY, SAD, LOVE, OK, PEACE, THANKS, PUNCH, PRAY, NO, LOVE_YOU, COOL, DISLIKE, ROSE, NONE",
                inputSchema: {
                    type: "object",
                    properties: {
                        reaction: { type: "string", description: "Reaction name e.g. LIKE, HEART, HAHA, WOW, CRY, ANGRY" },
                        msg_id: { type: "string", description: "Message ID" },
                        cli_msg_id: { type: "string", description: "Client message ID" },
                        ...threadIdProp,
                        ...typeProp,
                    },
                    required: ["reaction", "msg_id", "cli_msg_id", "thread_id"],
                },
            },
            // ── Conversations ─────────────────────────────────────────────────────
            {
                name: "delete_chat",
                description: "Delete a chat conversation",
                inputSchema: {
                    type: "object",
                    properties: {
                        owner_id: { type: "string", description: "Last message owner ID" },
                        cli_msg_id: { type: "string", description: "Last message client ID" },
                        ...threadIdProp,
                        ...typeProp,
                    },
                    required: ["owner_id", "cli_msg_id", "thread_id"],
                },
            },
            {
                name: "set_mute",
                description: "Mute or unmute a conversation",
                inputSchema: {
                    type: "object",
                    properties: {
                        ...threadIdProp,
                        ...typeProp,
                        unmute: { type: "boolean", description: "true to unmute (default: false = mute)" },
                        duration_seconds: {
                            type: "number",
                            description: "Mute duration in seconds. Omit or use -1 for forever. Special: -2 = until 8am.",
                        },
                    },
                    required: ["thread_id"],
                },
            },
            {
                name: "get_mute",
                description: "Get list of muted conversations",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_labels",
                description: "Get all conversation labels/tags",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "set_pinned_conversations",
                description: "Pin or unpin one or more conversations",
                inputSchema: {
                    type: "object",
                    properties: {
                        pinned: { type: "boolean", description: "true to pin, false to unpin" },
                        thread_id: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Thread ID or array of thread IDs",
                        },
                        ...typeProp,
                    },
                    required: ["pinned", "thread_id"],
                },
            },
            {
                name: "get_pin_conversations",
                description: "Get list of pinned conversations",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "add_unread_mark",
                description: "Mark a conversation as unread",
                inputSchema: {
                    type: "object",
                    properties: { ...threadIdProp, ...typeProp },
                    required: ["thread_id"],
                },
            },
            {
                name: "remove_unread_mark",
                description: "Remove the unread mark from a conversation",
                inputSchema: {
                    type: "object",
                    properties: { ...threadIdProp, ...typeProp },
                    required: ["thread_id"],
                },
            },
            {
                name: "get_unread_mark",
                description: "Get list of conversations marked as unread",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "get_archived_chat_list",
                description: "Get list of archived conversations",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "update_archived_chat_list",
                description: "Archive or unarchive conversations",
                inputSchema: {
                    type: "object",
                    properties: {
                        is_archived: { type: "boolean", description: "true to archive, false to unarchive" },
                        conversations: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    id: { type: "string" },
                                    type: { type: "string", enum: ["user", "group"] },
                                },
                                required: ["id", "type"],
                            },
                            description: "List of conversations to archive/unarchive",
                        },
                    },
                    required: ["is_archived", "conversations"],
                },
            },
            {
                name: "get_auto_delete_chat",
                description: "Get current auto-delete message settings",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "update_auto_delete_chat",
                description: "Set auto-delete timer for messages in a thread",
                inputSchema: {
                    type: "object",
                    properties: {
                        ttl: {
                            type: "string",
                            enum: ["off", "1day", "7days", "14days"],
                            description: "Auto-delete timer: off | 1day | 7days | 14days",
                        },
                        ...threadIdProp,
                        ...typeProp,
                    },
                    required: ["ttl", "thread_id"],
                },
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
            // ── Stickers ──────────────────────────────────────────────────────────
            {
                name: "get_stickers",
                description: "Search for stickers by keyword (returns sticker id, cateId, type for send_sticker)",
                inputSchema: {
                    type: "object",
                    properties: { keyword: { type: "string", description: "Search keyword" } },
                    required: ["keyword"],
                },
            },
            {
                name: "search_sticker",
                description: "Search stickers with a limit",
                inputSchema: {
                    type: "object",
                    properties: {
                        keyword: { type: "string", description: "Search keyword" },
                        limit: { type: "number", description: "Max results (default: 50)" },
                    },
                    required: ["keyword"],
                },
            },
            {
                name: "get_stickers_detail",
                description: "Get details of specific stickers by IDs",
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
            // ── Auto Reply ────────────────────────────────────────────────────────
            {
                name: "get_auto_reply_list",
                description: "Get all configured auto-reply rules",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "create_auto_reply",
                description: "Create an auto-reply rule. scope: 0=all, 1=friends, 2=strangers",
                inputSchema: {
                    type: "object",
                    properties: {
                        content: { type: "string", description: "Reply message content" },
                        is_enable: { type: "boolean", description: "Enable this rule immediately" },
                        start_time: { type: "number", description: "Start time (Unix ms)" },
                        end_time: { type: "number", description: "End time (Unix ms)" },
                        scope: { type: "number", description: "0=all, 1=friends only, 2=strangers only" },
                        user_ids: {
                            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
                            description: "Specific user IDs to apply to (optional)",
                        },
                    },
                    required: ["content", "is_enable", "start_time", "end_time", "scope"],
                },
            },
            {
                name: "delete_auto_reply",
                description: "Delete an auto-reply rule by ID",
                inputSchema: {
                    type: "object",
                    properties: { id: { type: "number", description: "Auto-reply rule ID" } },
                    required: ["id"],
                },
            },
            // ── Quick Message ─────────────────────────────────────────────────────
            {
                name: "get_quick_message_list",
                description: "Get list of saved quick messages (message templates)",
                inputSchema: { type: "object", properties: {} },
            },
            {
                name: "add_quick_message",
                description: "Add a new quick message template",
                inputSchema: {
                    type: "object",
                    properties: {
                        keyword: { type: "string", description: "Shortcut keyword to trigger the message" },
                        title: { type: "string", description: "Message content" },
                    },
                    required: ["keyword", "title"],
                },
            },
            {
                name: "remove_quick_message",
                description: "Remove one or more quick message templates",
                inputSchema: {
                    type: "object",
                    properties: {
                        item_ids: {
                            oneOf: [{ type: "number" }, { type: "array", items: { type: "number" } }],
                            description: "Quick message item ID or array of IDs",
                        },
                    },
                    required: ["item_ids"],
                },
            },
        ],
    }));

    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args = {} } = request.params;

        try {
            let result: unknown;

            switch (name) {
                // ── Account ───────────────────────────────────────────────────────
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
                    result = await api.updateProfileBio(args.status as string);
                    break;
                case "update_active_status":
                    result = await api.updateActiveStatus(args.active as boolean);
                    break;

                // ── User / Friend ─────────────────────────────────────────────────
                case "find_user":
                    result = await api.findUser(args.phone_number as string);
                    break;
                case "find_user_by_username":
                    result = await api.findUserByUsername(args.username as string);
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
                case "get_friend_onlines":
                    result = await api.getFriendOnlines();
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
                case "change_friend_alias":
                    result = await api.changeFriendAlias(args.alias as string, args.user_id as string);
                    break;
                case "remove_friend_alias":
                    result = await api.removeFriendAlias(args.user_id as string);
                    break;

                // ── Group ─────────────────────────────────────────────────────────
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
                    result = await api.getGroupChatHistory(args.group_id as string, args.count as number | undefined);
                    break;
                case "create_group":
                    result = await api.createGroup({
                        members: args.members as string[],
                        name: args.name as string | undefined,
                    });
                    break;
                case "add_user_to_group":
                    result = await api.addUserToGroup(args.member_id as string | string[], args.group_id as string);
                    break;
                case "remove_user_from_group":
                    result = await api.removeUserFromGroup(args.member_id as string | string[], args.group_id as string);
                    break;
                case "leave_group":
                    result = await api.leaveGroup(args.group_id as string, false);
                    break;
                case "disperse_group":
                    result = await api.disperseGroup(args.group_id as string);
                    break;
                case "change_group_name":
                    result = await api.changeGroupName(args.name as string, args.group_id as string);
                    break;
                case "change_group_owner":
                    result = await api.changeGroupOwner(args.member_id as string, args.group_id as string);
                    break;
                case "update_group_settings":
                    result = await api.updateGroupSettings(
                        {
                            blockName: args.block_name as boolean | undefined,
                            signAdminMsg: args.sign_admin_msg as boolean | undefined,
                            setTopicOnly: args.set_topic_only as boolean | undefined,
                            enableMsgHistory: args.enable_msg_history as boolean | undefined,
                            joinAppr: args.join_appr as boolean | undefined,
                        },
                        args.group_id as string
                    );
                    break;
                case "add_group_deputy":
                    result = await api.addGroupDeputy(args.member_id as string | string[], args.group_id as string);
                    break;
                case "remove_group_deputy":
                    result = await api.removeGroupDeputy(args.member_id as string | string[], args.group_id as string);
                    break;
                case "add_group_blocked_member":
                    result = await api.addGroupBlockedMember(args.member_id as string | string[], args.group_id as string);
                    break;
                case "remove_group_blocked_member":
                    result = await api.removeGroupBlockedMember(args.member_id as string | string[], args.group_id as string);
                    break;
                case "get_group_blocked_member":
                    result = await api.getGroupBlockedMember(
                        { page: args.page as number | undefined, count: args.count as number | undefined },
                        args.group_id as string
                    );
                    break;
                case "get_pending_group_members":
                    result = await api.getPendingGroupMembers(args.group_id as string);
                    break;
                case "review_pending_member_request":
                    result = await api.reviewPendingMemberRequest(
                        { members: args.members as string | string[], isApprove: args.is_approve as boolean },
                        args.group_id as string
                    );
                    break;
                case "invite_user_to_groups":
                    result = await api.inviteUserToGroups(args.user_id as string, args.group_id as string | string[]);
                    break;
                case "join_group_link":
                    result = await api.joinGroupLink(args.link as string);
                    break;
                case "join_group_invite_box":
                    result = await api.joinGroupInviteBox(args.group_id as string);
                    break;
                case "get_group_link_detail":
                    result = await api.getGroupLinkDetail(args.group_id as string);
                    break;
                case "enable_group_link":
                    result = await api.enableGroupLink(args.group_id as string);
                    break;
                case "disable_group_link":
                    result = await api.disableGroupLink(args.group_id as string);
                    break;

                // ── Board / Note / Poll / Reminder ────────────────────────────────
                case "get_list_board":
                    result = await api.getListBoard(
                        { page: args.page as number | undefined, count: args.count as number | undefined },
                        args.group_id as string
                    );
                    break;
                case "create_note":
                    result = await api.createNote(
                        { title: args.title as string, pinAct: args.pin as boolean | undefined },
                        args.group_id as string
                    );
                    break;
                case "create_poll":
                    result = await api.createPoll(
                        {
                            question: args.question as string,
                            options: args.options as string[],
                            expiredTime: args.expired_time as number | undefined,
                            allowMultiChoices: args.allow_multi_choices as boolean | undefined,
                        },
                        args.group_id as string
                    );
                    break;
                case "vote_poll":
                    result = await api.votePoll(args.poll_id as number, args.option_id as number | number[]);
                    break;
                case "lock_poll":
                    result = await api.lockPoll(args.poll_id as number);
                    break;
                case "get_poll_detail":
                    result = await api.getPollDetail(args.poll_id as number);
                    break;
                case "create_reminder":
                    result = await api.createReminder(
                        {
                            title: args.title as string,
                            emoji: args.emoji as string | undefined,
                            startTime: args.start_time as number | undefined,
                        },
                        args.thread_id as string,
                        threadType(args.type)
                    );
                    break;
                case "remove_reminder":
                    result = await api.removeReminder(args.reminder_id as string, args.thread_id as string, threadType(args.type));
                    break;
                case "get_reminder":
                    result = await api.getReminder(args.reminder_id as string);
                    break;
                case "get_list_reminder":
                    result = await api.getListReminder(
                        { page: args.page as number | undefined, count: args.count as number | undefined },
                        args.thread_id as string,
                        threadType(args.type)
                    );
                    break;

                // ── Messaging ─────────────────────────────────────────────────────
                case "send_message":
                    result = await api.sendMessage(args.message as string, args.thread_id as string, threadType(args.type));
                    break;
                case "send_link":
                    result = await api.sendLink(
                        { link: args.link as string, msg: args.msg as string | undefined },
                        args.thread_id as string,
                        threadType(args.type)
                    );
                    break;
                case "send_sticker":
                    result = await api.sendSticker(
                        { id: args.sticker_id as number, cateId: args.cate_id as number, type: args.sticker_type as number },
                        args.thread_id as string,
                        threadType(args.type)
                    );
                    break;
                case "forward_message":
                    result = await api.forwardMessage(
                        { message: args.message as string },
                        args.thread_ids as string[],
                        threadType(args.type)
                    );
                    break;
                case "undo_message":
                    result = await api.undo(
                        { msgId: args.msg_id as string, cliMsgId: args.cli_msg_id as string },
                        args.thread_id as string,
                        threadType(args.type)
                    );
                    break;
                case "delete_message":
                    result = await api.deleteMessage(
                        {
                            data: {
                                msgId: args.msg_id as string,
                                cliMsgId: args.cli_msg_id as string,
                                uidFrom: args.uid_from as string,
                            },
                            threadId: args.thread_id as string,
                            type: threadType(args.type),
                        },
                        (args.only_me as boolean | undefined) !== false
                    );
                    break;
                case "add_reaction": {
                    const key = (args.reaction as string).toUpperCase() as keyof typeof Reactions;
                    const icon = Object.prototype.hasOwnProperty.call(Reactions, key) ? Reactions[key] : Reactions.LIKE;
                    result = await api.addReaction(icon, {
                        data: { msgId: args.msg_id as string, cliMsgId: args.cli_msg_id as string },
                        threadId: args.thread_id as string,
                        type: threadType(args.type),
                    });
                    break;
                }

                // ── Conversations ─────────────────────────────────────────────────
                case "delete_chat":
                    result = await api.deleteChat(
                        { ownerId: args.owner_id as string, cliMsgId: args.cli_msg_id as string, globalMsgId: args.global_msg_id as string ?? "" },
                        args.thread_id as string,
                        threadType(args.type)
                    );
                    break;
                case "set_mute": {
                    const isUnmute = args.unmute === true;
                    result = await api.setMute(
                        {
                            action: isUnmute ? MuteAction.UNMUTE : MuteAction.MUTE,
                            duration: args.duration_seconds as number | undefined,
                        },
                        args.thread_id as string,
                        threadType(args.type)
                    );
                    break;
                }
                case "get_mute":
                    result = await api.getMute();
                    break;
                case "get_labels":
                    result = await api.getLabels();
                    break;
                case "set_pinned_conversations":
                    result = await api.setPinnedConversations(
                        args.pinned as boolean,
                        args.thread_id as string | string[],
                        threadType(args.type)
                    );
                    break;
                case "get_pin_conversations":
                    result = await api.getPinConversations();
                    break;
                case "add_unread_mark":
                    result = await api.addUnreadMark(args.thread_id as string, threadType(args.type));
                    break;
                case "remove_unread_mark":
                    result = await api.removeUnreadMark(args.thread_id as string, threadType(args.type));
                    break;
                case "get_unread_mark":
                    result = await api.getUnreadMark();
                    break;
                case "get_archived_chat_list":
                    result = await api.getArchivedChatList();
                    break;
                case "update_archived_chat_list": {
                    const convs = (args.conversations as { id: string; type: string }[]).map((c) => ({
                        id: c.id,
                        type: threadType(c.type),
                    }));
                    result = await api.updateArchivedChatList(args.is_archived as boolean, convs);
                    break;
                }
                case "get_auto_delete_chat":
                    result = await api.getAutoDeleteChat();
                    break;
                case "update_auto_delete_chat": {
                    const ttlMap: Record<string, ChatTTL> = {
                        off: ChatTTL.NO_DELETE,
                        "1day": ChatTTL.ONE_DAY,
                        "7days": ChatTTL.SEVEN_DAYS,
                        "14days": ChatTTL.FOURTEEN_DAYS,
                    };
                    const ttl = ttlMap[args.ttl as string] ?? ChatTTL.NO_DELETE;
                    result = await api.updateAutoDeleteChat(ttl, args.thread_id as string, threadType(args.type));
                    break;
                }
                case "parse_link":
                    result = await api.parseLink(args.link as string);
                    break;

                // ── Stickers ──────────────────────────────────────────────────────
                case "get_stickers":
                    result = await api.getStickers(args.keyword as string);
                    break;
                case "search_sticker":
                    result = await api.searchSticker(args.keyword as string, args.limit as number | undefined);
                    break;
                case "get_stickers_detail":
                    result = await api.getStickersDetail(args.sticker_ids as number | number[]);
                    break;

                // ── Auto Reply ────────────────────────────────────────────────────
                case "get_auto_reply_list":
                    result = await api.getAutoReplyList();
                    break;
                case "create_auto_reply":
                    result = await api.createAutoReply({
                        content: args.content as string,
                        isEnable: args.is_enable as boolean,
                        startTime: args.start_time as number,
                        endTime: args.end_time as number,
                        scope: args.scope as number,
                        uids: args.user_ids as string | string[] | undefined,
                    });
                    break;
                case "delete_auto_reply":
                    result = await api.deleteAutoReply(args.id as number);
                    break;

                // ── Quick Message ─────────────────────────────────────────────────
                case "get_quick_message_list":
                    result = await api.getQuickMessageList();
                    break;
                case "add_quick_message":
                    result = await api.addQuickMessage({ keyword: args.keyword as string, title: args.title as string });
                    break;
                case "remove_quick_message":
                    result = await api.removeQuickMessage(args.item_ids as number | number[]);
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
                content: [
                    {
                        type: "text" as const,
                        text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                    },
                ],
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
