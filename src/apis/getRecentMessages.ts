import { ZaloApiError } from "../Errors/ZaloApiError.js";
import { GroupMessage, UserMessage, type TGroupMessage, type TMessage } from "../models/index.js";
import { apiFactory } from "../utils.js";

export type ThreadIdLocalMsgIdMap = Record<string, string | number>;

export type ClearUnreadConversation = {
    actionId: string;
    idTo: string;
    lastMsgId: string;
    isGroup: 0 | 1;
    type: number;
};

export type GetRecentMessagesResponse = {
    lastActionId: string;
    lastActionIdOther: string;
    more: number;
    msgs: UserMessage[];
    groupMsgs: GroupMessage[];
    pageMsgs: unknown[];
    clearUnreads: ClearUnreadConversation[];
};

export const getRecentMessagesFactory = apiFactory<GetRecentMessagesResponse>()((api, ctx, utils) => {
    const serviceURL = utils.makeURL(`${api.zpwServiceMap.conversation[0]}/api/preloadconvers/get-last-msgs`);

    /**
     * Get recently synced conversation messages.
     *
     * @param threadIdLocalMsgId map of thread IDs to local last message IDs, defaults to an empty map
     *
     * @throws {ZaloApiError}
     */
    return async function getRecentMessages(threadIdLocalMsgId: ThreadIdLocalMsgIdMap = {}) {
        const params = {
            threadIdLocalMsgId: JSON.stringify(threadIdLocalMsgId),
            imei: ctx.imei,
        };

        const encryptedParams = utils.encodeAES(JSON.stringify(params));
        if (!encryptedParams) throw new ZaloApiError("Failed to encrypt params");

        const response = await utils.request(utils.makeURL(serviceURL, { params: encryptedParams }), {
            method: "GET",
        });

        return utils.resolve(response, (result) => {
            let data = result.data as unknown as GetRecentMessagesResponse | string;

            if (typeof data === "string") {
                data = JSON.parse(data) as GetRecentMessagesResponse;
            }

            data.msgs = data.msgs.map((msg) => new UserMessage(ctx.uid, msg as unknown as TMessage));
            data.groupMsgs = data.groupMsgs.map((msg) => new GroupMessage(ctx.uid, msg as unknown as TGroupMessage));

            return data;
        });
    };
});
