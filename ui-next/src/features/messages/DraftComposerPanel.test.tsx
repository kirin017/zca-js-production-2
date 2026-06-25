import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DraftComposerPanel } from "./DraftComposerPanel";

const conversation = {
    accountId: "bot1",
    threadType: "user" as const,
    threadId: "u1",
    title: "Khach A",
};

describe("DraftComposerPanel", () => {
    it("shows an empty state without a selected conversation", () => {
        render(
            <DraftComposerPanel
                conversation={undefined}
                draft={null}
                loadStatus="idle"
                actionStatus="idle"
                onSave={vi.fn()}
                onDelete={vi.fn()}
            />,
        );

        expect(screen.getByText("Chọn hội thoại để tạo draft.")).toBeInTheDocument();
    });

    it("fills the editor from a mock template and shows preview warnings", async () => {
        const user = userEvent.setup();
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={null}
                loadStatus="success"
                actionStatus="idle"
                onSave={vi.fn()}
                onDelete={vi.fn()}
            />,
        );

        await user.selectOptions(screen.getByLabelText("Chọn mẫu"), "new-customer");

        expect((screen.getByLabelText("Nội dung draft") as HTMLTextAreaElement).value).toContain("{{ten_khach}}");
        expect(screen.getByText("Còn placeholder chưa điền.")).toBeInTheDocument();
        expect(screen.getByText(/Bản xem trước/i)).toBeInTheDocument();
    });

    it("saves drafts even when warnings exist", async () => {
        const user = userEvent.setup();
        const onSave = vi.fn(async () => undefined);
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={null}
                loadStatus="success"
                actionStatus="idle"
                onSave={onSave}
                onDelete={vi.fn()}
            />,
        );

        fireEvent.change(screen.getByLabelText("Nội dung draft"), {
            target: { value: "Xin chao {{ten_khach}}" },
        });
        await user.click(screen.getByRole("button", { name: "Lưu draft" }));

        await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
        expect(onSave).toHaveBeenCalledWith({
            content: "Xin chao {{ten_khach}}",
            templateId: undefined,
            warnings: [
                {
                    code: "placeholder",
                    severity: "warning",
                    message: "Còn placeholder chưa điền.",
                },
            ],
        });
    });

    it("requires an explicit confirmation before sending the draft", async () => {
        const user = userEvent.setup();
        const onSend = vi.fn(async () => undefined);
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={null}
                loadStatus="success"
                actionStatus="idle"
                onSave={vi.fn()}
                onDelete={vi.fn()}
                onSend={onSend}
            />,
        );

        fireEvent.change(screen.getByLabelText("Nội dung draft"), {
            target: { value: "  Em gui lai thong tin minh can.  " },
        });
        await user.click(screen.getByRole("button", { name: "Gửi thật" }));

        expect(onSend).not.toHaveBeenCalled();
        expect(screen.getByText("Chuẩn bị gửi thật đến Khach A.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Xác nhận gửi" }));

        await waitFor(() => expect(onSend).toHaveBeenCalledWith("Em gui lai thong tin minh can."));
    });

    it("keeps attachments queued until the operator confirms sending", async () => {
        const user = userEvent.setup();
        const onSend = vi.fn(async () => undefined);
        const file = new File(["pdf"], "bao-gia.pdf", { type: "application/pdf" });
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={null}
                loadStatus="success"
                actionStatus="idle"
                onSave={vi.fn()}
                onDelete={vi.fn()}
                onSend={onSend}
            />,
        );

        fireEvent.change(screen.getByLabelText("Nội dung draft"), {
            target: { value: "  Em gui kem bao gia.  " },
        });
        await user.upload(screen.getByLabelText("Đính kèm file"), file);

        expect(screen.getByText("bao-gia.pdf")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Gửi thật" }));

        expect(onSend).not.toHaveBeenCalled();
        expect(screen.getByText("1 file đính kèm: bao-gia.pdf")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Xác nhận gửi" }));

        await waitFor(() => expect(onSend).toHaveBeenCalledWith("Em gui kem bao gia.", [file]));
    });

    it("uses editable AI instructions to generate draft content without saving it", async () => {
        const user = userEvent.setup();
        const onSave = vi.fn(async () => undefined);
        const onSuggestAi = vi.fn(async (instruction: string) => `Goi y theo: ${instruction}`);
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={null}
                loadStatus="success"
                actionStatus="idle"
                aiInstructionDefault="Trả lời ngắn, lịch sự, không chốt đơn."
                onSave={onSave}
                onDelete={vi.fn()}
                onSuggestAi={onSuggestAi}
            />,
        );

        fireEvent.change(screen.getByLabelText("Hướng dẫn AI"), {
            target: { value: "Nhấn mạnh lịch đăng 15:00, không chốt đơn" },
        });
        await user.click(screen.getByRole("button", { name: "Gợi ý AI" }));

        await waitFor(() => expect(onSuggestAi).toHaveBeenCalledWith("Nhấn mạnh lịch đăng 15:00, không chốt đơn"));
        expect(screen.getByLabelText("Nội dung draft")).toHaveValue(
            "Goi y theo: Nhấn mạnh lịch đăng 15:00, không chốt đơn",
        );
        expect(onSave).not.toHaveBeenCalled();
    });

    it("loads an existing draft and deletes it", async () => {
        const user = userEvent.setup();
        const onDelete = vi.fn(async () => undefined);
        render(
            <DraftComposerPanel
                conversation={conversation}
                draft={{
                    accountId: "bot1",
                    threadType: "user",
                    threadId: "u1",
                    content: "Draft da luu",
                    warnings: [],
                    updatedAt: "2026-06-23T03:00:00.000Z",
                }}
                loadStatus="success"
                actionStatus="idle"
                onSave={vi.fn()}
                onDelete={onDelete}
            />,
        );

        expect(screen.getByLabelText("Nội dung draft")).toHaveValue("Draft da luu");

        await user.click(screen.getByRole("button", { name: "Xóa draft" }));

        await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
    });
});
