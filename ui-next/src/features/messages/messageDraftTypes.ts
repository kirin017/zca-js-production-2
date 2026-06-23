import type { MessageThreadType } from "./messageTypes";

export type MessageDraftWarningCode = "placeholder" | "mojibake" | "generic_salutation" | "length";

export type MessageDraftWarning = {
    code: MessageDraftWarningCode;
    severity: "warning";
    message: string;
};

export type MessageDraft = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
    content: string;
    templateId?: string;
    warnings: MessageDraftWarning[];
    updatedAt: string;
};

export type SaveMessageDraftBody = {
    content: string;
    templateId?: string;
    warnings: MessageDraftWarning[];
};

export type MessageDraftParams = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
};

export type MessageDraftTemplate = {
    id: string;
    name: string;
    content: string;
};

export const MOCK_MESSAGE_DRAFT_TEMPLATES: MessageDraftTemplate[] = [
    {
        id: "new-customer",
        name: "Chào hỏi khách mới",
        content: [
            "Em chào {{ten_khach}}, em thấy mình đang quan tâm sản phẩm bên em.",
            "Em có thể hỗ trợ thêm thông tin nào trước ạ?",
        ].join(" "),
    },
    {
        id: "consult-follow-up",
        name: "Follow-up sau tư vấn",
        content: [
            "Em chào anh/chị, em gửi lại thông tin mình vừa trao đổi.",
            "Nếu tiện, mình cho em biết nhu cầu chính để em tư vấn sát hơn ạ.",
        ].join(" "),
    },
    {
        id: "schedule-reminder",
        name: "Nhắc lịch trao đổi",
        content: [
            "Em nhắc lại lịch trao đổi của mình hôm nay.",
            "Khi nào tiện, anh Long phản hồi giúp em để em chuẩn bị nội dung phù hợp ạ.",
        ].join(" "),
    },
    {
        id: "thank-next-step",
        name: "Cảm ơn và hẹn bước tiếp theo",
        content: [
            "Em cảm ơn anh Long đã trao đổi.",
            "Bước tiếp theo em sẽ gửi phương án ngắn gọn để mình dễ quyết định hơn ạ.",
        ].join(" "),
    },
];
