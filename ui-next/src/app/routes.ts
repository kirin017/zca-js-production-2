export type AppRouteId = "accounts" | "ai" | "messages" | "campaigns" | "events" | "tools";

export type AppRoute = {
    id: AppRouteId;
    label: string;
    description: string;
    group: "sales" | "advanced";
};

export const APP_ROUTES: AppRoute[] = [
    { id: "campaigns", label: "Chiến dịch", description: "Tạo, duyệt và theo dõi chiến dịch gửi tin", group: "sales" },
    { id: "messages", label: "Tin nhắn", description: "Hộp thư khách hàng và đồng bộ hội thoại", group: "sales" },
    { id: "accounts", label: "Tài khoản", description: "Tình trạng tài khoản, QR đăng nhập, bot và xuất dữ liệu", group: "sales" },
    { id: "ai", label: "Thiết lập AI", description: "Model, key, chi phí token và bot AI", group: "advanced" },
    { id: "events", label: "Theo dõi hệ thống", description: "Listener, sự kiện thô và đồng bộ CRM", group: "advanced" },
    { id: "tools", label: "Công cụ kỹ thuật", description: "API tester, MCP, lịch sử và datasets", group: "advanced" },
];
