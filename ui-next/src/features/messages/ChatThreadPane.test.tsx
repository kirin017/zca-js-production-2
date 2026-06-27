import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatThreadPane } from "./ChatThreadPane";
import type { MessageConversationSummary, MessageThreadResponse, SyncedMessage } from "./messageTypes";

function conversation(overrides: Partial<MessageConversationSummary> = {}): MessageConversationSummary {
    return {
        account_id: "bot1",
        thread_id: "u1",
        thread_type: "user",
        thread_key: "bot1:user:u1",
        handled: false,
        message_count: 1,
        inbound_count: 1,
        outbound_count: 0,
        unhandled_count: 1,
        latest_message_at: "2026-06-22T09:00:00.000Z",
        thread_label: "Lan Anh",
        ...overrides,
    };
}

function message(overrides: Partial<SyncedMessage> = {}): SyncedMessage {
    return {
        message_id: "msg_1",
        account_id: "bot1",
        thread_id: "u1",
        thread_type: "user",
        direction: "inbound",
        sender_name: "Lan Anh",
        message_text: "Em muốn hỏi báo giá",
        sent_at: "2026-06-22T09:00:00.000Z",
        synced_at: "2026-06-22T09:00:01.000Z",
        updated_at: "2026-06-22T09:00:01.000Z",
        ...overrides,
    };
}

function thread(overrides: Partial<MessageThreadResponse> = {}): MessageThreadResponse {
    return {
        items: [message()],
        total: 1,
        limit: 50,
        offset: 0,
        ...overrides,
    };
}

describe("ChatThreadPane", () => {
    it("renders the empty state without a conversation", () => {
        render(
            <ChatThreadPane
                status="idle"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        const pane = screen.getByRole("region", { name: "Hội thoại" });
        expect(pane).toHaveClass("zalo-thread-pane", "is-empty");
        expect(within(pane).getByText("Chọn một hội thoại để bắt đầu.")).toHaveClass("account-state");
    });

    it("renders the selected thread and forwards composer sends", async () => {
        const user = userEvent.setup();
        const onSend = vi.fn(async () => undefined);
        render(
            <ChatThreadPane
                conversation={conversation()}
                thread={thread()}
                status="success"
                suggestedText="Dạ em hỗ trợ"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={onSend}
            />,
        );

        const pane = screen.getByRole("region", { name: "Hội thoại Lan Anh" });
        expect(pane).toHaveClass("zalo-thread-pane");
        expect(screen.getByRole("heading", { name: "Lan Anh" })).toBeInTheDocument();
        expect(screen.getByText("bot1 · Cá nhân")).toBeInTheDocument();
        expect(screen.getByText("Chưa xử lý")).toBeInTheDocument();

        const timeline = screen.getByLabelText("Dòng tin nhắn");
        expect(within(timeline).getByText("Em muốn hỏi báo giá")).toBeInTheDocument();
        expect(screen.getByRole("form", { name: "Gửi tin nhắn đến Lan Anh qua bot1" })).toBeInTheDocument();
        expect(screen.getByLabelText("Nhập tin nhắn")).toHaveValue("Dạ em hỗ trợ");

        await user.click(screen.getByRole("button", { name: "Gửi" }));

        await waitFor(() => expect(onSend).toHaveBeenCalledWith("Dạ em hỗ trợ", []));
    });

    it("disables composer controls while a parent send is loading", () => {
        render(
            <ChatThreadPane
                conversation={conversation()}
                thread={thread()}
                status="success"
                sendStatus="loading"
                suggestedText="Dạ em hỗ trợ"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).toBeDisabled();
        expect(screen.getByLabelText("Đính kèm file")).toBeDisabled();
        expect(screen.getByRole("button", { name: "Gửi" })).toBeDisabled();
    });

    it("calls back and tools actions from the header buttons", async () => {
        const user = userEvent.setup();
        const onBack = vi.fn();
        const onOpenTools = vi.fn();
        render(
            <ChatThreadPane
                conversation={conversation({ handled: true, thread_type: "group", thread_label: "Nhóm sỉ CDT" })}
                thread={thread({ items: [] })}
                status="success"
                onBack={onBack}
                onOpenTools={onOpenTools}
                onSend={vi.fn()}
            />,
        );

        expect(screen.getByText("bot1 · Nhóm")).toBeInTheDocument();
        expect(screen.getByText("Đã xử lý")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Quay lại danh sách" }));
        await user.click(screen.getByRole("button", { name: "Mở công cụ hội thoại" }));

        expect(onBack).toHaveBeenCalledOnce();
        expect(onOpenTools).toHaveBeenCalledOnce();
    });

    it("announces loading and error states in the message log", () => {
        const { rerender } = render(
            <ChatThreadPane
                conversation={conversation()}
                thread={undefined}
                status="loading"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        const log = screen.getByRole("log", { name: "Dòng tin nhắn" });
        expect(log).toHaveAttribute("aria-live", "polite");
        expect(log).toHaveAttribute("aria-busy", "true");
        expect(within(log).getByText("Đang tải tin nhắn...")).toBeInTheDocument();

        rerender(
            <ChatThreadPane
                conversation={conversation()}
                thread={undefined}
                status="error"
                error="mất kết nối"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        expect(screen.getByRole("log", { name: "Dòng tin nhắn" })).toHaveAttribute("aria-busy", "false");
        expect(screen.getByRole("alert")).toHaveTextContent("Không tải được tin nhắn: mất kết nối");
    });

    it("renders messages in chronological order for the live log", () => {
        render(
            <ChatThreadPane
                conversation={conversation()}
                thread={thread({
                    items: [
                        message({
                            message_id: "msg_new",
                            message_text: "Tin mới",
                            sent_at: "2026-06-22T09:05:00.000Z",
                            synced_at: "2026-06-22T09:05:01.000Z",
                        }),
                        message({
                            message_id: "msg_old",
                            message_text: "Tin cũ",
                            sent_at: "2026-06-22T08:55:00.000Z",
                            synced_at: "2026-06-22T08:55:01.000Z",
                        }),
                    ],
                    total: 2,
                })}
                status="success"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        const articles = within(screen.getByRole("log", { name: "Dòng tin nhắn" })).getAllByRole("article");
        expect(articles[0]).toHaveTextContent("Tin cũ");
        expect(articles[1]).toHaveTextContent("Tin mới");
    });

    it("resets composer draft state when switching conversations", async () => {
        const user = userEvent.setup();
        const { rerender } = render(
            <ChatThreadPane
                conversation={conversation()}
                thread={thread()}
                status="success"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        await user.type(screen.getByRole("textbox", { name: "Nhập tin nhắn" }), "Tin chưa gửi");
        expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).toHaveValue("Tin chưa gửi");

        rerender(
            <ChatThreadPane
                conversation={conversation({
                    thread_id: "u2",
                    thread_key: "bot1:user:u2",
                    thread_label: "Minh Anh",
                })}
                thread={thread({ items: [] })}
                status="success"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        expect(screen.getByRole("form", { name: "Gửi tin nhắn đến Minh Anh qua bot1" })).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).toHaveValue("");
        expect(screen.getByRole("button", { name: "Gửi" })).toBeDisabled();
    });

    it("does not carry a stale AI suggestion into a different conversation", () => {
        const { rerender } = render(
            <ChatThreadPane
                conversation={conversation()}
                thread={thread()}
                status="success"
                suggestedText="Dạ em phản hồi theo gợi ý"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).toHaveValue("Dạ em phản hồi theo gợi ý");

        rerender(
            <ChatThreadPane
                conversation={conversation({
                    thread_id: "u2",
                    thread_key: "bot1:user:u2",
                    thread_label: "Minh Anh",
                })}
                thread={thread({ items: [] })}
                status="success"
                suggestedText="Dạ em phản hồi theo gợi ý"
                onBack={vi.fn()}
                onOpenTools={vi.fn()}
                onSend={vi.fn()}
            />,
        );

        expect(screen.getByRole("form", { name: "Gửi tin nhắn đến Minh Anh qua bot1" })).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Nhập tin nhắn" })).toHaveValue("");
    });
});
