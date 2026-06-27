import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatComposer } from "./ChatComposer";

describe("ChatComposer", () => {
    it("renders the required composer controls and file size formatting", async () => {
        const user = userEvent.setup();
        const file = new File(["hello"], "bao-gia.pdf", { type: "application/pdf" });
        render(<ChatComposer targetLabel="Lan Anh qua Bot 1" onSend={vi.fn()} />);

        expect(screen.getByRole("form", { name: "Gửi tin nhắn đến Lan Anh qua Bot 1" })).toHaveClass(
            "chat-composer",
        );
        expect(screen.getByText("Lan Anh qua Bot 1")).toHaveClass("chat-composer-target");
        expect(screen.getByLabelText("Đính kèm file").closest("label")).toHaveClass("message-file-picker");
        expect(screen.getByText("Đính kèm")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Gửi" })).toBeDisabled();

        await user.upload(screen.getByLabelText("Đính kèm file"), file);

        expect(screen.getByLabelText("File chuẩn bị gửi")).toHaveClass("chat-composer-attachments");
        expect(screen.getByText("bao-gia.pdf")).toBeInTheDocument();
        expect(screen.getByText("5 B")).toBeInTheDocument();
    });

    it("sends with Enter and clears content after success", async () => {
        const onSend = vi.fn(async () => undefined);
        render(<ChatComposer targetLabel="Khach A" onSend={onSend} />);

        fireEvent.change(screen.getByLabelText("Nhập tin nhắn"), {
            target: { value: "  Xin chào  " },
        });
        fireEvent.keyDown(screen.getByLabelText("Nhập tin nhắn"), {
            key: "Enter",
            code: "Enter",
            shiftKey: false,
        });

        await waitFor(() => expect(onSend).toHaveBeenCalledWith("Xin chào", []));
        expect(screen.getByLabelText("Nhập tin nhắn")).toHaveValue("");
    });

    it("sends attachments without text and clears them after success", async () => {
        const user = userEvent.setup();
        const onSend = vi.fn(async () => undefined);
        const file = new File(["pdf"], "bao-gia.pdf", { type: "application/pdf" });
        render(<ChatComposer targetLabel="Khach A" onSend={onSend} />);

        const fileInput = screen.getByLabelText("Đính kèm file") as HTMLInputElement;
        await user.upload(fileInput, file);
        await user.click(screen.getByRole("button", { name: "Gửi" }));

        await waitFor(() => expect(onSend).toHaveBeenCalledWith("", [file]));
        expect(screen.queryByLabelText("File chuẩn bị gửi")).not.toBeInTheDocument();
        expect(fileInput.files).toHaveLength(0);
    });

    it("removes a queued attachment", async () => {
        const user = userEvent.setup();
        const file = new File(["pdf"], "bao-gia.pdf", { type: "application/pdf" });
        render(<ChatComposer targetLabel="Khach A" onSend={vi.fn()} />);

        await user.upload(screen.getByLabelText("Đính kèm file"), file);
        await user.click(screen.getByRole("button", { name: "Xóa file bao-gia.pdf" }));

        expect(screen.queryByLabelText("File chuẩn bị gửi")).not.toBeInTheDocument();
    });

    it("does not send with Shift+Enter", () => {
        const onSend = vi.fn();
        render(<ChatComposer targetLabel="Khach A" onSend={onSend} />);

        fireEvent.change(screen.getByLabelText("Nhập tin nhắn"), {
            target: { value: "Xin chào" },
        });
        fireEvent.keyDown(screen.getByLabelText("Nhập tin nhắn"), {
            key: "Enter",
            code: "Enter",
            shiftKey: true,
        });

        expect(onSend).not.toHaveBeenCalled();
        expect(screen.getByLabelText("Nhập tin nhắn")).toHaveValue("Xin chào");
    });

    it("does not send while IME composition is active and preserves content", () => {
        const onSend = vi.fn();
        render(<ChatComposer targetLabel="Khach A" onSend={onSend} />);

        const editor = screen.getByLabelText("Nhập tin nhắn");
        fireEvent.change(editor, { target: { value: "Xin chào" } });
        fireEvent.compositionStart(editor);
        fireEvent.keyDown(editor, {
            key: "Enter",
            code: "Enter",
            shiftKey: false,
        });

        expect(onSend).not.toHaveBeenCalled();
        expect(editor).toHaveValue("Xin chào");
    });

    it("preserves content and attachment after a failed send and displays the error", async () => {
        const user = userEvent.setup();
        const onSend = vi.fn(async () => {
            throw new Error("Zalo send failed");
        });
        const file = new File(["bao gia"], "bao-gia.pdf", { type: "application/pdf" });
        render(<ChatComposer targetLabel="Khach A" onSend={onSend} />);

        fireEvent.change(screen.getByLabelText("Nhập tin nhắn"), {
            target: { value: "Em gửi báo giá" },
        });
        await user.upload(screen.getByLabelText("Đính kèm file"), file);
        await user.click(screen.getByRole("button", { name: "Gửi" }));

        await waitFor(() => expect(onSend).toHaveBeenCalledWith("Em gửi báo giá", [file]));
        expect(screen.getByRole("alert")).toHaveTextContent("Zalo send failed");
        expect(screen.getByLabelText("Nhập tin nhắn")).toHaveValue("Em gửi báo giá");
        expect(within(screen.getByLabelText("File chuẩn bị gửi")).getByText("bao-gia.pdf")).toBeInTheDocument();
    });

    it("fills the editor from suggestedText without sending and clears a previous error", async () => {
        const user = userEvent.setup();
        const onSend = vi
            .fn()
            .mockRejectedValueOnce(new Error("Zalo send failed"))
            .mockResolvedValueOnce(undefined);
        const { rerender } = render(<ChatComposer targetLabel="Khach A" onSend={onSend} />);

        fireEvent.change(screen.getByLabelText("Nhập tin nhắn"), {
            target: { value: "Tin lỗi" },
        });
        await user.click(screen.getByRole("button", { name: "Gửi" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Zalo send failed");

        rerender(<ChatComposer targetLabel="Khach A" suggestedText="Tin nhắn gợi ý" onSend={onSend} />);

        expect(screen.getByLabelText("Nhập tin nhắn")).toHaveValue("Tin nhắn gợi ý");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        expect(onSend).toHaveBeenCalledTimes(1);
    });

    it("does not send while disabled", async () => {
        const user = userEvent.setup();
        const onSend = vi.fn();
        render(<ChatComposer targetLabel="Khach A" disabled onSend={onSend} />);

        expect(screen.getByRole("button", { name: "Gửi" })).toBeDisabled();
        await user.click(screen.getByRole("button", { name: "Gửi" }));

        expect(onSend).not.toHaveBeenCalled();
    });

    it("does not send again while a send is pending", async () => {
        const user = userEvent.setup();
        let resolveSend: (() => void) | undefined;
        const onSend = vi.fn(
            () =>
                new Promise<void>((resolve) => {
                    resolveSend = resolve;
                }),
        );
        render(<ChatComposer targetLabel="Khach A" onSend={onSend} />);

        fireEvent.change(screen.getByLabelText("Nhập tin nhắn"), {
            target: { value: "Xin chào" },
        });
        await user.click(screen.getByRole("button", { name: "Gửi" }));

        expect(screen.getByRole("button", { name: "Đang gửi" })).toBeDisabled();
        await user.click(screen.getByRole("button", { name: "Đang gửi" }));
        expect(onSend).toHaveBeenCalledTimes(1);

        resolveSend?.();
        await waitFor(() => expect(screen.getByRole("button", { name: "Gửi" })).toBeDisabled());
    });
});
