import type { API } from "../apis.js";

export type HelpCategory = {
    [key: string]: string[];
};

export type HelpResponse = {
    api: HelpCategory;
    listener: {
        events: string[];
    };
};

function categorizeMethodName(name: string): string {
    if (name.startsWith("send") || name === "forwardMessage") return "message";
    if (name.startsWith("get") && !name.endsWith("Factory")) return "get_info";
    if (name.startsWith("add") || name === "createGroup" || name === "createNote" || name === "createPoll" || name === "createReminder" || name === "createCatalog" || name === "createProductCatalog" || name === "createAutoReply") return "create";
    if (name.startsWith("delete") || name.startsWith("remove")) return "delete";
    if (name.startsWith("update") || name.startsWith("change") || name.startsWith("edit")) return "update";
    if (name.startsWith("block") || name.startsWith("unblock")) return "block";
    if (name.startsWith("join") || name.startsWith("leave") || name.startsWith("disperse")) return "group_membership";
    if (name.startsWith("invite")) return "invite";
    if (name.startsWith("find") || name.startsWith("search")) return "search";
    if (name.startsWith("set") || name.startsWith("reset") || name.startsWith("enable") || name.startsWith("disable")) return "settings";
    if (name.startsWith("upload")) return "upload";
    if (name.startsWith("lock") || name.startsWith("share") || name.startsWith("vote")) return "poll";
    if (name === "undo" || name === "addReaction" || name === "keepAlive" || name === "custom") return "other";
    if (name === "acceptFriendRequest" || name === "rejectFriendRequest" || name === "sendFriendRequest" || name === "undoFriendRequest") return "friend";
    return "other";
}

export function helpFactory(_ctx: unknown, api: API) {
    const listenerEvents = [
        "connected",
        "disconnected",
        "closed",
        "error",
        "typing",
        "message",
        "old_messages",
        "seen_messages",
        "delivered_messages",
        "reaction",
        "old_reactions",
        "upload_attachment",
        "undo",
        "friend_event",
        "group_event",
        "cipher_key",
    ];

    return () => {
        const allMethods = Object.getOwnPropertyNames(Object.getPrototypeOf(api) === null ? api : Object.getPrototypeOf(api))
            .filter((name) => name !== "constructor" && name !== "listener" && name !== "zpwServiceMap" && name !== "help")
            .concat(
                Object.getOwnPropertyNames(api).filter(
                    (name) => name !== "listener" && name !== "zpwServiceMap" && name !== "help" && typeof (api as unknown as Record<string, unknown>)[name] === "function",
                ),
            );

        const uniqueMethods = [...new Set(allMethods)].sort();

        const categories: HelpCategory = {};
        for (const method of uniqueMethods) {
            const category = categorizeMethodName(method);
            if (!categories[category]) categories[category] = [];
            categories[category].push(method);
        }

        for (const key of Object.keys(categories)) {
            categories[key].sort();
        }

        return {
            api: categories,
            listener: {
                events: listenerEvents,
            },
        } satisfies HelpResponse;
    };
}