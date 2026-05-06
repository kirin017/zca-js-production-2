#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { Zalo, ThreadType, Reactions } from "zca-js";
function resolveThreadType(type) {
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
    let cookie;
    try {
        cookie = JSON.parse(cookieStr);
    }
    catch {
        process.stderr.write("ZALO_COOKIE must be a valid JSON string\n");
        process.exit(1);
    }
    const zalo = new Zalo({ selfListen: false, checkUpdate: false, logging: false });
    const api = await zalo.login({ cookie, imei, userAgent });
    const server = new Server({ name: "zca-js-mcp", version: "1.0.0" }, { capabilities: { tools: {} } });
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: [
            // ── Account ──────────────────────────────────────────────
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
            // ── User / Friend ─────────────────────────────────────────
            {
                name: "find_user",
                description: "Find a Zalo user by phone number",
                inputSchema: {
                    type: "object",
                    properties: {
                        phone_number: { type: "string", description: "Phone number, e.g. 0909090909" },
                    },
                    required: ["phone_number"],
                },
            },
            {
                name: "get_user_info",
                description: "Get profile information of a user by ID",
                inputSchema: {
                    type: "object",
                    properties: {
                        user_id: { type: "string", description: "Zalo user ID" },
                    },
                    required: ["user_id"],
                },
            },
            {
                name: "get_all_friends",
                description: "Get the full list of friends",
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
                    properties: {
                        user_id: { type: "string", description: "User ID whose request to accept" },
                    },
                    required: ["user_id"],
                },
            },
            {
                name: "remove_friend",
                description: "Remove a user from your friends list",
                inputSchema: {
                    type: "object",
                    properties: {
                        user_id: { type: "string", description: "User ID to remove" },
                    },
                    required: ["user_id"],
                },
            },
            // ── Group ─────────────────────────────────────────────────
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
                            oneOf: [
                                { type: "string" },
                                { type: "array", items: { type: "string" } },
                            ],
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
                    properties: {
                        member_ids: {
                            oneOf: [
                                { type: "string" },
                                { type: "array", items: { type: "string" } },
                            ],
                            description: "Member ID or array of member IDs",
                        },
                    },
                    required: ["member_ids"],
                },
            },
            {
                name: "create_group",
                description: "Create a new Zalo group chat",
                inputSchema: {
                    type: "object",
                    properties: {
                        members: {
                            type: "array",
                            items: { type: "string" },
                            description: "Array of member user IDs to add (excluding yourself)",
                        },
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
                    properties: {
                        member_id: {
                            oneOf: [
                                { type: "string" },
                                { type: "array", items: { type: "string" } },
                            ],
                            description: "Member ID or array of member IDs to add",
                        },
                        group_id: { type: "string", description: "Target group ID" },
                    },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "remove_user_from_group",
                description: "Remove a member from a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        member_id: {
                            oneOf: [
                                { type: "string" },
                                { type: "array", items: { type: "string" } },
                            ],
                            description: "Member ID or array of member IDs to remove",
                        },
                        group_id: { type: "string", description: "Group ID" },
                    },
                    required: ["member_id", "group_id"],
                },
            },
            {
                name: "leave_group",
                description: "Leave a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        group_id: { type: "string", description: "Group ID to leave" },
                    },
                    required: ["group_id"],
                },
            },
            {
                name: "change_group_name",
                description: "Change the name of a group",
                inputSchema: {
                    type: "object",
                    properties: {
                        group_id: { type: "string", description: "Group ID" },
                        name: { type: "string", description: "New group name" },
                    },
                    required: ["group_id", "name"],
                },
            },
            // ── Messaging ─────────────────────────────────────────────
            {
                name: "send_message",
                description: "Send a text message to a user or group",
                inputSchema: {
                    type: "object",
                    properties: {
                        message: { type: "string", description: "Text content to send" },
                        thread_id: { type: "string", description: "User ID or Group ID" },
                        type: {
                            type: "string",
                            enum: ["user", "group"],
                            description: "Thread type (default: user)",
                        },
                    },
                    required: ["message", "thread_id"],
                },
            },
            {
                name: "send_link",
                description: "Send a URL link with optional message to a user or group",
                inputSchema: {
                    type: "object",
                    properties: {
                        link: { type: "string", description: "URL to share" },
                        msg: { type: "string", description: "Optional text message to accompany the link" },
                        thread_id: { type: "string", description: "User ID or Group ID" },
                        type: {
                            type: "string",
                            enum: ["user", "group"],
                            description: "Thread type (default: user)",
                        },
                    },
                    required: ["link", "thread_id"],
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
                    },
                    required: ["msg_id", "cli_msg_id"],
                },
            },
            {
                name: "delete_message",
                description: "Delete a message. By default deletes only on your side.",
                inputSchema: {
                    type: "object",
                    properties: {
                        msg_id: { type: "string", description: "Message ID" },
                        cli_msg_id: { type: "string", description: "Client message ID" },
                        uid_from: { type: "string", description: "Sender's user ID" },
                        thread_id: { type: "string", description: "Thread ID the message belongs to" },
                        type: {
                            type: "string",
                            enum: ["user", "group"],
                            description: "Thread type (default: user)",
                        },
                        only_me: {
                            type: "boolean",
                            description: "Delete only on your side (default: true)",
                        },
                    },
                    required: ["msg_id", "cli_msg_id", "uid_from", "thread_id"],
                },
            },
            {
                name: "add_reaction",
                description: "Add a reaction emoji to a message. Available: HEART, LIKE, HAHA, WOW, CRY, ANGRY, KISS, TEARS_OF_JOY, SAD, LOVE, OK, PEACE, THANKS, PUNCH, PRAY, NO, LOVE_YOU, COOL, DISLIKE, ROSE",
                inputSchema: {
                    type: "object",
                    properties: {
                        reaction: {
                            type: "string",
                            description: "Reaction name (case-insensitive): HEART, LIKE, HAHA, WOW, CRY, ANGRY, SAD, LOVE, OK, PEACE, THANKS, PRAY, etc.",
                        },
                        msg_id: { type: "string", description: "Message ID" },
                        cli_msg_id: { type: "string", description: "Client message ID" },
                        thread_id: { type: "string", description: "Thread ID" },
                        type: {
                            type: "string",
                            enum: ["user", "group"],
                            description: "Thread type (default: user)",
                        },
                    },
                    required: ["reaction", "msg_id", "cli_msg_id", "thread_id"],
                },
            },
        ],
    }));
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args = {} } = request.params;
        try {
            let result;
            switch (name) {
                case "get_own_id":
                    result = api.getOwnId();
                    break;
                case "fetch_account_info":
                    result = await api.fetchAccountInfo();
                    break;
                case "find_user":
                    result = await api.findUser(args.phone_number);
                    break;
                case "get_user_info":
                    result = await api.getUserInfo(args.user_id);
                    break;
                case "get_all_friends":
                    result = await api.getAllFriends();
                    break;
                case "send_friend_request":
                    result = await api.sendFriendRequest(args.message, args.user_id);
                    break;
                case "accept_friend_request":
                    result = await api.acceptFriendRequest(args.user_id);
                    break;
                case "remove_friend":
                    result = await api.removeFriend(args.user_id);
                    break;
                case "get_all_groups":
                    result = await api.getAllGroups();
                    break;
                case "get_group_info":
                    result = await api.getGroupInfo(args.group_id);
                    break;
                case "get_group_members_info":
                    result = await api.getGroupMembersInfo(args.member_ids);
                    break;
                case "create_group":
                    result = await api.createGroup({
                        members: args.members,
                        name: args.name,
                    });
                    break;
                case "add_user_to_group":
                    result = await api.addUserToGroup(args.member_id, args.group_id);
                    break;
                case "remove_user_from_group":
                    result = await api.removeUserFromGroup(args.member_id, args.group_id);
                    break;
                case "leave_group":
                    result = await api.leaveGroup(args.group_id);
                    break;
                case "change_group_name":
                    result = await api.changeGroupName(args.name, args.group_id);
                    break;
                case "send_message":
                    result = await api.sendMessage(args.message, args.thread_id, resolveThreadType(args.type));
                    break;
                case "send_link":
                    result = await api.sendLink({ link: args.link, msg: args.msg }, args.thread_id, resolveThreadType(args.type));
                    break;
                case "undo_message":
                    result = await api.undo({
                        msgId: args.msg_id,
                        cliMsgId: args.cli_msg_id,
                    });
                    break;
                case "delete_message":
                    result = await api.deleteMessage({
                        data: {
                            msgId: args.msg_id,
                            cliMsgId: args.cli_msg_id,
                            uidFrom: args.uid_from,
                        },
                        threadId: args.thread_id,
                        type: resolveThreadType(args.type),
                    }, args.only_me !== false);
                    break;
                case "add_reaction": {
                    const key = args.reaction.toUpperCase();
                    const icon = Object.prototype.hasOwnProperty.call(Reactions, key)
                        ? Reactions[key]
                        : Reactions.LIKE;
                    result = await api.addReaction(icon, {
                        data: {
                            msgId: args.msg_id,
                            cliMsgId: args.cli_msg_id,
                        },
                        threadId: args.thread_id,
                        type: resolveThreadType(args.type),
                    });
                    break;
                }
                default:
                    return {
                        content: [{ type: "text", text: `Unknown tool: ${name}` }],
                        isError: true,
                    };
            }
            return {
                content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
            };
        }
        catch (error) {
            return {
                content: [
                    {
                        type: "text",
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
