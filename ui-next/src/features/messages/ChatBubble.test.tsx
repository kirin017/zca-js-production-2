import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChatBubble } from "./ChatBubble";
import type { SyncedMessage } from "./messageTypes";

function message(overrides: Partial<SyncedMessage> = {}): SyncedMessage {
    return {
        message_id: "msg_1",
        account_id: "bot1",
        thread_id: "u1",
        thread_type: "user",
        direction: "inbound",
        sender_name: "Khach A",
        message_text: "  Xin chao anh  ",
        sent_at: "2026-06-22T09:00:00.000Z",
        synced_at: "2026-06-22T09:00:01.000Z",
        updated_at: "2026-06-22T09:00:01.000Z",
        ...overrides,
    };
}

describe("ChatBubble", () => {
    it("renders inbound labels, classes, sender, and trimmed text", () => {
        render(<ChatBubble message={message()} />);

        const bubble = screen.getByRole("article", { name: /Tin đến từ Khach A/i });
        expect(bubble).toHaveClass("chat-bubble", "chat-bubble-inbound");
        expect(bubble).not.toHaveClass("chat-bubble-outbound");
        expect(within(bubble).getByText("Khach A")).toHaveClass("chat-bubble-sender");
        expect(within(bubble).getByText("Xin chao anh")).toBeInTheDocument();
    });

    it("renders outbound labels, classes, and trimmed text", () => {
        render(
            <ChatBubble
                message={message({
                    direction: "outbound",
                    sender_name: undefined,
                    message_text: "  Da gui bao gia  ",
                })}
            />,
        );

        const bubble = screen.getByRole("article", { name: /Tin đã gửi/i });
        expect(bubble).toHaveClass("chat-bubble", "chat-bubble-outbound");
        expect(bubble).not.toHaveClass("chat-bubble-inbound");
        expect(within(bubble).queryByText("Khach A")).not.toBeInTheDocument();
        expect(within(bubble).getByText("Da gui bao gia")).toBeInTheDocument();
    });

    it("renders image and file attachments inside the bubble", () => {
        render(
            <ChatBubble
                message={message({
                    message_text: "",
                    attachments: [
                        {
                            url: "https://cdn.example.test/photo.png",
                            thumbUrl: "https://cdn.example.test/photo-thumb.png",
                            title: "photo.png",
                            type: "image/png",
                        },
                        {
                            fileUrl: "/files/bao-gia.pdf",
                            fileName: "bao-gia.pdf",
                            type: "application/pdf",
                            size: 24576,
                        },
                    ],
                })}
            />,
        );

        const bubble = screen.getByRole("article", { name: /Tin đến từ Khach A/i });
        const imageLink = within(bubble).getByRole("link", { name: /photo.png/i });
        expect(imageLink).toHaveClass("chat-image-attachment");
        expect(imageLink).toHaveAttribute("href", "https://cdn.example.test/photo.png");
        expect(within(imageLink).getByRole("img", { name: "photo.png" })).toHaveAttribute(
            "src",
            "https://cdn.example.test/photo-thumb.png",
        );

        const fileLink = within(bubble).getByRole("link", { name: /bao-gia.pdf/i });
        expect(fileLink).toHaveClass("chat-file-attachment");
        expect(fileLink).toHaveAttribute("href", "/files/bao-gia.pdf");
        expect(within(fileLink).getByText("FILE")).toBeInTheDocument();
        expect(within(fileLink).getByText("application/pdf · 24 KB")).toBeInTheDocument();
    });

    it("shows hidden audit state and still renders message text", () => {
        render(<ChatBubble message={message({ hidden: true, message_text: "  Noi dung da an  " })} />);

        const bubble = screen.getByRole("article", { name: /Tin đến từ Khach A/i });
        expect(bubble).toHaveClass("chat-bubble-hidden");
        expect(within(bubble).getByText("Đã ẩn")).toBeInTheDocument();
        expect(within(bubble).getByText("Noi dung da an")).toBeInTheDocument();
    });

    it("does not link unsafe attachment URLs but keeps attachment metadata visible", () => {
        render(
            <ChatBubble
                message={message({
                    sender_name: undefined,
                    message_text: "   ",
                    attachments: [{ href: "javascript:alert(1)", title: "unsafe.pdf" }, "raw"],
                })}
            />,
        );

        const bubble = screen.getByRole("article", { name: /Tin đến từ khách/i });
        expect(within(bubble).queryByText("Không có nội dung văn bản")).not.toBeInTheDocument();
        expect(within(bubble).getByText("unsafe.pdf")).toBeInTheDocument();
        expect(within(bubble).queryByRole("link", { name: /unsafe.pdf/i })).not.toBeInTheDocument();
    });

    it("renders metadata-only file attachments without marking the message empty", () => {
        render(
            <ChatBubble
                message={message({
                    message_text: "",
                    attachments: [{ fileName: "bao-gia.pdf", type: "application/pdf", size: 2048 }],
                })}
            />,
        );

        const bubble = screen.getByRole("article", { name: /Tin đến từ Khach A/i });
        expect(within(bubble).queryByText("Không có nội dung văn bản")).not.toBeInTheDocument();
        expect(within(bubble).getByText("bao-gia.pdf")).toBeInTheDocument();
        expect(within(bubble).getByText("application/pdf · 2 KB")).toBeInTheDocument();
        expect(within(bubble).getByText("FILE")).toBeInTheDocument();
    });
});
