import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConversationList } from "./ConversationList";
import type { MessageConversationSummary } from "./messageTypes";

function conversation(overrides: Partial<MessageConversationSummary> = {}): MessageConversationSummary {
    return {
        account_id: "bot1",
        thread_id: "u1",
        thread_type: "user",
        thread_key: "bot1:user:u1",
        handled: false,
        message_count: 3,
        inbound_count: 2,
        outbound_count: 1,
        unhandled_count: 2,
        latest_message_at: "2026-06-22T09:00:00.000Z",
        thread_label: "Lan Anh",
        latest_message: {
            message_id: "msg_1",
            account_id: "bot1",
            thread_id: "u1",
            thread_type: "user",
            direction: "inbound",
            sender_name: "Lan Anh",
            message_text: "  Em muốn hỏi báo giá  ",
            sent_at: "2026-06-22T09:00:00.000Z",
            synced_at: "2026-06-22T09:00:01.000Z",
            updated_at: "2026-06-22T09:00:01.000Z",
        },
        ...overrides,
    };
}

describe("ConversationList", () => {
    it("renders conversations with listener status and active state", () => {
        const conversations = [
            conversation(),
            conversation({
                account_id: "bot2",
                thread_id: "g1",
                thread_type: "group",
                thread_key: "bot2:group:g1",
                handled: true,
                latest_message_at: "2026-06-21T09:00:00.000Z",
                thread_label: "Nhóm sỉ CDT",
                latest_message: {
                    message_id: "msg_2",
                    account_id: "bot2",
                    thread_id: "g1",
                    thread_type: "group",
                    direction: "inbound",
                    sender_name: "Minh",
                    message_text: "Có hàng mới không?",
                    sent_at: "2026-06-21T09:00:00.000Z",
                    synced_at: "2026-06-21T09:00:01.000Z",
                    updated_at: "2026-06-21T09:00:01.000Z",
                },
            }),
        ];

        render(
            <ConversationList
                activeKey="bot1:user:u1"
                conversations={conversations}
                error={undefined}
                listenerStatuses={{ bot1: "connected" }}
                searchText=""
                status="success"
                total={2}
                onReload={vi.fn()}
                onSearchTextChange={vi.fn()}
                onSelect={vi.fn()}
            />,
        );

        expect(screen.getByRole("complementary", { name: "Danh sách hội thoại" })).toHaveClass(
            "zalo-conversation-list",
        );
        expect(screen.getByText("Tin nhắn")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Hộp thoại" })).toBeInTheDocument();
        expect(screen.getByText("2 hội thoại")).toBeInTheDocument();

        const realtime = screen.getByLabelText("Trạng thái realtime");
        expect(within(realtime).getByText(/bot1/i)).toBeInTheDocument();
        expect(within(realtime).getByText(/connected/i)).toBeInTheDocument();

        const activeRow = screen.getByRole("button", { name: "Lan Anh bot1" });
        expect(activeRow).toHaveClass("zalo-conversation-row", "active");
        expect(activeRow).toHaveAttribute("aria-current", "true");
        expect(screen.getByRole("list", { name: "Hội thoại" })).toContainElement(activeRow.closest("li"));
        expect(within(activeRow).getByText("Em muốn hỏi báo giá")).toBeInTheDocument();
        expect(activeRow).toHaveTextContent("Cá nhân");
        expect(within(activeRow).getByText("Chưa xử lý")).toBeInTheDocument();
    });

    it("calls search and select callbacks", async () => {
        const user = userEvent.setup();
        const selected = conversation();
        const onSearchTextChange = vi.fn();
        const onSelect = vi.fn();

        render(
            <ConversationList
                conversations={[selected]}
                listenerStatuses={{}}
                searchText=""
                status="success"
                total={1}
                onReload={vi.fn()}
                onSearchTextChange={onSearchTextChange}
                onSelect={onSelect}
            />,
        );

        await user.type(screen.getByRole("searchbox", { name: "Tìm hội thoại" }), "Lan");
        expect(onSearchTextChange).toHaveBeenCalledWith("L");

        await user.click(screen.getByRole("button", { name: "Lan Anh bot1" }));
        expect(onSelect).toHaveBeenCalledWith(selected);
    });

    it("renders empty state with reload action", async () => {
        const user = userEvent.setup();
        const onReload = vi.fn();

        render(
            <ConversationList
                conversations={[]}
                listenerStatuses={{}}
                searchText=""
                status="success"
                total={0}
                onReload={onReload}
                onSearchTextChange={vi.fn()}
                onSelect={vi.fn()}
            />,
        );

        expect(screen.getByText("Không có realtime")).toBeInTheDocument();
        expect(screen.getByText("Chưa có hội thoại đã lưu.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Tải lại" }));
        expect(onReload).toHaveBeenCalledOnce();
    });
});
