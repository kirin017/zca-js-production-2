export type AppRouteId = "accounts" | "ai" | "messages" | "campaigns" | "events" | "tools";

export type AppRoute = {
    id: AppRouteId;
    label: string;
    description: string;
};

export const APP_ROUTES: AppRoute[] = [
    { id: "accounts", label: "Tài khoản", description: "Health, QR relogin, proxy, bot, exports" },
    { id: "ai", label: "AI", description: "Provider config, chat, tool calls" },
    { id: "messages", label: "Tin nhắn", description: "Inbox, sync, SLA, reply suggestions" },
    { id: "campaigns", label: "Chiến dịch", description: "Nguồn nhóm, kéo thành viên, đăng bài, hàng đợi" },
    { id: "events", label: "Sự kiện", description: "Listener, filters, raw payloads" },
    { id: "tools", label: "API/Công cụ", description: "API tester, MCP, history, datasets" },
];
